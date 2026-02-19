# frozen_string_literal: true

class Shop < ActiveRecord::Base
  include ShopifyApp::ShopSessionStorage

  has_one :setting, dependent: :destroy
  has_many :integrations, dependent: :destroy
  has_many :headers, dependent: :destroy
  belongs_to :plan, optional: true
  # has_many :sidekiq_jobs,
  #   primary_key: 'shopify_domain',
  #   foreign_key: 'name',
  #   :dependent => :destroy
  has_many :order_confirmations, dependent: :destroy
  has_many :redirects, dependent: :destroy
  
  has_many :abandon_cart_schedules, dependent: :destroy

  has_many :abandoned_carts, dependent: :destroy
  has_many :pre_order_otps, dependent: :destroy

  # Only enable active_model_cachers when DB is available (skip during Railway build phase)
  unless ENV['SKIP_ACTIVE_RECORD_EAGER_LOAD'].present?
    cache_self by: :shopify_domain
    cache_at :setting
  end

  def api_version
    ShopifyApp.configuration.api_version
  end

  def init_session
    session = ShopifyAPI::Session.new(
      domain: shopify_domain,
      token: shopify_token,
      api_version: api_version
    )
    ShopifyAPI::Base.activate_session(session)
  end

  def get_ver_type
    if setting.sms
      'SMS'
    else
      'IVR'
    end
  end

  def crisp_url
    token = Digest::MD5.hexdigest(shopify_domain)
    begin
      url = "https://go.crisp.chat/chat/embed/?website_id=#{ENV['CRISP_WEBSITE_ID']}&user_email=#{owner_email}&user_nickname=#{shop_owner}&token_id=#{token}"
      uri = URI.parse(url)
    rescue URI::InvalidURIError
      uri = URI.parse(URI.escape(url))
    end
    uri.to_s
  end
end
