# frozen_string_literal: true
class ScriptController < ApplicationController
  after_action :allow_iframe, only: [:settings]

  protect_from_forgery except: :index

  layout "script", only: [:show]

  def index
    if Rails.env.development?
    script_js_file = JSON.parse(
      File.read(Rails.root.join('public', 'packs', 'manifest.json'))
    )["script_react.js"]

    redirect_to "https://#{request.host}#{script_js_file}?v=#{params['version']}&shop=#{params['shop']}"
    else
      redirect_to "https://#{ENV['CLOUDFRONT_ENDPOINT']}/script.js"
    end 
    
  end

  def show
    
  end

  def translations
    render json:  I18n::JS.filtered_translations[params[:lang].to_sym][:script]
  end

  def settings
    @shop = Shop.cacher.find_by(shopify_domain: params[:domain])
    if @shop
      @setting = @shop.cacher.setting
      render :json => @setting.to_json(
        :except => [
          :provider, :provider_api_key, :provider_sender_id,
          :ivr_introduction, :ivr_confirm_message, :ivr_cancel_message,
        ]
      )
    else
      render :json => Setting.new.to_json(
        :except => [
          :provider, :provider_api_key, :provider_sender_id,
          :ivr_introduction, :ivr_confirm_message, :ivr_cancel_message,
          :prepaid_template
        ]
      )
    end
  end

  def delete_data
    render json: {
       ok: true
    }
  end

  private
    def allow_iframe
      response.headers.delete "X-Frame-Options"
    end

end
