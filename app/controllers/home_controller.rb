# frozen_string_literal: true

class HomeController < ApplicationController
  include ShopifyApp::EmbeddedApp
  include ShopifyApp::RequireKnownShop
  before_action :set_shop

  def index
    # required for redirect to dashboard.
    @shop_origin = request.params['host']
    if !@shop_origin.present?
      @shop_origin = session[:shopify_host]
      # base64 encode "shop/admin" if query.host is absent
      if !@shop_origin.present?
        @shop_origin = Base64.encode64("#{@shop.shopify_domain}/admin");
      end
    end
    if @shop_origin.present?
      session[:shopify_host] = @shop_origin
    end
    # initiate session
    response.set_header('content-security-policy', "frame-ancestors https://#{@shop.shopify_domain} https://admin.shopify.com;")
    @shop.init_session()

    check_scope_and_reauth

    # Fetch store data using shopify api.
    if @shop.primary_locale.nil?
      api_shop_data = ShopifyAPI::Shop.current
      owner_name = api_shop_data.name + (api_shop_data.country_code == 'IN' ? ' -' : '')
      @shop.update(
        customer_email: api_shop_data.customer_email,
        owner_email: api_shop_data.email ,
        owner_name: owner_name,
        primary_locale: api_shop_data.primary_locale ,
        owner_phone: api_shop_data.phone,
        country_code: api_shop_data.country_code,
        money_format: api_shop_data.money_format,
        currency: api_shop_data.currency,
        country_name: api_shop_data.country_name ,
        owner_timezone: api_shop_data.timezone,
        shop_owner: api_shop_data.shop_owner,
        plan: Plan.find_by(name: 'Free'),
        cod_include_tags: GlobalSetting.first.cod_include_tags,
        cod_exclude_tags: GlobalSetting.first.cod_exclude_tags,
        primary_domain: api_shop_data.domain,
        shopify_plan: api_shop_data.plan_name,
        shop_created_date: api_shop_data.created_at
      )
    end

    if I18n.available_locales.excluding(:bg, :ar, :hi, :hr, :sl).include?(@shop.primary_locale[0..1]&.to_sym)
      I18n.locale = @shop.primary_locale[0..1]&.to_sym
    else
      I18n.locale = :en
    end
    @setting = Setting.find_or_initialize_by(shop_id: @shop.id)
    @plan = @shop.plan || Plan.find_by(name: 'Free')

    # create default setting and welcome email
    if not @shop.setting
      @setting.status = false
      @setting.sms = false
      @setting.whatsapp = false
      @setting.ivr = false
      @setting.template = I18n.t('admin.sms_template_default', {
        store: @shop.owner_name
      })
      @setting.retry_template = I18n.t('admin.retry_template_default', {
        store: @shop.owner_name
      })
      @setting.prepaid_template = I18n.t('admin.prepaid_template_default')
      @setting.ivr_introduction = I18n.t('admin.ivr_introduction', {
        domain: @shop.shopify_domain
      })
      @setting.ivr_confirm_message = I18n.t('admin.ivr_confirm_message')
      @setting.ivr_cancel_message = I18n.t('admin.ivr_cancel_message')
      @setting.order_confirmation_template = I18n.t('admin.order_confirm_template_default', {
        store: @shop.owner_name
      })
      @setting.pre_skip_btn_text='Skip and place Non-COD Order'
      @setting.pre_redirect_text='Verified - You will be redirected to checkout page in a few seconds.'
      @setting.prepaid_discount = 0.0
      @setting.payment_provider='RAZORPAY'
      @setting.fulfilment_template = I18n.t('admin.fulfilment_template_default', {
        store: @shop.owner_name
      })

      @setting.cod_fee_shipping_keyword = 'cash'

      @setting.shop = @shop
      if @setting.save
        api_data = ShopifyAPI::Shop.current
        InstallJob.perform_now @shop.id
        WelcomeMailer.first_time(
          api_data.email, {
            name: api_data.shop_owner || api_data.name,
            shopify_domain: current_shopify_domain
          }).deliver_later
      end
    end

    # code for charge initiated.
    @upgrade_status = ''
    if @shop && params['charge_id']
      recurring_charge = ShopifyAPI::RecurringApplicationCharge.find(
        request.params['charge_id']
      )
      if recurring_charge.status == 'active' and
         request.params['charge_id'] != @shop.charge_id
        @shop.update(
          plan: Plan.find(params['plan_id']), charge_id: request.params['charge_id']
        )
        WelcomeMailer.plan_upgrade(
          @shop.owner_email, {
            name: @shop.shop_owner,
            shopify_domain: @shop.shopify_domain,
            owner_name: @shop.owner_name
          }).deliver_later
        ChargeActivatedJob.perform_now @shop.id
        @upgrade_status = 'success'
        if @shop.plan.name != 'Free' && (@shop.setting.lock_paid_feature==true)
          @shop.setting.update(lock_paid_feature:false)
          resp = ShopifyServices::PaymentCustomizationService.call(@shop , '')
          if resp.blank?
            SlackNotifier::CLIENT.ping(
              text: "Error refreshing meta fields while unlocking the shop - #{@shop.shopify_domain}",
            )
          end
        end
      else
        @upgrade_status = 'error'
      end
    end

    @crisp_url = @shop.crisp_url
    @twilio_pricing = TwilioPricing.find_by(country_code: @shop.country_code)
    if not @shop.visible_plans.blank?
      @visible_plans = Plan.find(@shop.visible_plans.split(','))
    else
      # @visible_plans = Plan.where(name: ['Light', 'Plus', 'Premium'])
    end
    # @products = ShopifyAPI::Product.find(:all, params: { limit: 10 })
    # @webhooks = ShopifyAPI::Webhook.find(:all)
  end

  private
    def set_shop
      @shop = Shop.find_by(shopify_domain: current_shopify_domain)
    end

end
