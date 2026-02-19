class OrderConfirmationCreateJob < ApplicationJob
  include TwilioHelper
  sidekiq_options queue: 'critical'
  # OldOrderVerificationJob.perform_async( 13, '3864605753515','Hi {{link}} is verification link')
  MAX_TRIES = 5
  MAX_FREE_ORDERS = 5
  


  
  def perform(params, shop_id)
    shop = Shop.find(shop_id)
    puts "create order confirmation  #{params}"
    lock_if_billing_not_enabled(shop)

    if !acquire_lock(params)
      return
    end

    verified_phone = get_pre_order_otp_phone(params)
    if !verified_phone.blank?
      order_confirmation = save_pre_order_confirmation(params,shop,verified_phone)
      if !order_confirmation.blank? && (shop.setting.confirmation_sms_enabled || shop.setting.confirmation_whatsapp)
        NetworkJobs::SendConfirmationSmsJob.perform_async(shop.id,order_confirmation.id)
      end

      if !order_confirmation.blank? && (shop.setting.first_purchase_whatsapp_enabled)
        NetworkJobs::FirstPurchaseScheduleJob.perform_async(shop.id,order_confirmation.id)
      end

      if !order_confirmation.blank? && shop.setting.prepaid_enabled
        NetworkJobs::PrepaidScheduleJob.perform_async(shop.id,order_confirmation.id)
        # SlackNotifyJob.perform_async(
        #   ":rage:  (#{Rails.env})\n  *Prepaid reminder job triggered for pre order OTP"
        # )
      end
      ShopifyJobs::OrderPostJob.perform_async(shop.id, order_confirmation.id)
      return
    end
   
    if params['note'] && params['note'].present?
      @draft_order = OrderConfirmation.find_by(draft_order_uuid: params['note'])
      if @draft_order && !@draft_order.is_cod(params) # if its again placed as a COD order then treat it as normal COD order...
        process_draft_order(@draft_order)
      else
        create_order(params, shop)
      end
    else
      create_order(params, shop)
    end
    release_lock(params)
    OrderConfirmation.find_by(order_id: params['id'])
  rescue Exception => e
    SlackNotifyJob.perform_async(
      ":rage:  (#{Rails.env})\n  *Error* order/create webhook failure #{e.message} \n #{params}"
    )
    release_lock(params)
    true
  end

  def acquire_lock(params)
    Lock.new(value:params['id']).save
    true
  rescue Exception => e
    # SlackNotifyJob.perform_async(
    #   ":rage:  (#{Rails.env})\n  *Warning* OrderID locked #{params['id']}"
    # )
    false
  end


  def get_pre_order_otp_phone(params)
    if params['note_attributes'].present? && params['note_attributes'].size > 0
      params['note_attributes'].each do |note_attribute|
        if note_attribute['name'] == '_otpVerifiedPhoneNumber'
          return note_attribute['value']
        end
      end
    end
    return nil
  end 

  def release_lock(params)
    Lock.find_by(value:params['id']).destroy
    true
  rescue Exception => e
    SlackNotifyJob.perform_async(
      ":rage:  (#{Rails.env})\n Unable to release lock #{params['id']}"
    )
    false
  end

  def lock_if_billing_not_enabled(shop)
    if shop.charge_id.blank? && shop.setting.sms
      persisted_setting = PersistedSetting.find_by(shopify_domain: shop.shopify_domain)
      if persisted_setting.blank?
        persisted_setting = PersistedSetting.find_or_initialize_by(
          shopify_domain: shop.shopify_domain,
          test_order_count: 1
        )
        if persisted_setting.save
          return
        end
      end
      if persisted_setting.test_order_count >= MAX_FREE_ORDERS
        shop.setting.update({locked: true, sms: false, ivr: false, status: false})
        shop.update(reviewed:false)
        WelcomeMailer.lock_shop(shop.id).deliver_later
        SlackNotifier::CLIENT.ping(
          text: ":sunglasses: *Locked Shops* (#{Rails.env}) \n #{shop.shopify_domain}",
        )
      else
        persisted_setting.update(test_order_count: (persisted_setting.test_order_count+1))
      end
    end
  end

  def process_draft_order(draft_order)
    if draft_order.update(status: 'COD-Prepaid', confirmed_at: Time.new)
      ShopifyJobs::OrderPostJob.perform_async(
        draft_order.shop.id, draft_order.order_id
      )
    end
  end

  def create_order(params, shop)
    existing_order = OrderConfirmation.find_by(order_id: params['id'])
    if !existing_order && (params['source_name'] != 'pos')
      if shop.setting.sms || shop.setting.ivr || shop.setting.cod_fee_enabled || shop.setting.prepaid_enabled || shop.setting.confirmation_sms_enabled || shop.setting.enable_fulfilment_message || shop.setting.confirmation_whatsapp || shop.setting.fulfilment_whatsapp || shop.setting.first_purchase_whatsapp_enabled || (!shop.setting.thankyou_message.blank?)
        puts "OrderID #{params['id']} contains COD for #{params['payment_gateway_names']}"
        order_confirmation = save_order_confirmation(params, shop)
        if (!shop.setting.include_countries.blank?  && (!shop.setting.include_countries.split(',').include? order_confirmation.country_code)) || (shop.setting.skip_draft_order && order_confirmation.source_name=='shopify_draft_order')
          order_confirmation.update(status: 'COD-SKIP-VERIFICATION')
          return
        end
        if !order_confirmation.blank? && shop.setting.cod_fee_enabled && order_confirmation.is_cod(params) && order_confirmation.source_name!='shopify_draft_order'
          ShopifyServices::CodFeesService.call(
            shop,order_confirmation)
        end
        if !order_confirmation.blank? && (shop.setting.confirmation_sms_enabled || shop.setting.confirmation_whatsapp) && (!order_confirmation.is_cod(params) || (order_confirmation.is_cod(params) && (!shop.setting.sms)))
          NetworkJobs::SendConfirmationSmsJob.perform_async(shop.id,order_confirmation.id)
        end
        if !order_confirmation.blank? && (shop.setting.first_purchase_whatsapp_enabled)
          NetworkJobs::FirstPurchaseScheduleJob.perform_async(shop.id,order_confirmation.id)
        end  
        if !order_confirmation.blank? && shop.setting.prepaid_enabled && order_confirmation.is_cod(params)
          NetworkJobs::PrepaidScheduleJob.perform_async(shop.id,order_confirmation.id)
        end
        if !order_confirmation.blank? && shop.setting.sms
          ShopifyJobs::OrderPostJob.perform_async(shop.id, order_confirmation.id)
          if order_confirmation.is_cod(params)
            if shop.setting.sms
              call_sms_twillio(order_confirmation)
            else
              # call_ivr_twillio(order_confirmation, shop)
            end
          end
        else
          if order_confirmation.blank?
            puts "OrderConfirmation errors #{order_confirmation.errors}"
            SlackNotifyJob.perform_async(
                ":rage:  (#{Rails.env})\n  *Error* orders/create webhook \n Input order ID: #{params['id']}  \n Messages: #{order_confirmation.errors.messages}"
            )
          end
        end
      else
        puts "OrderID #{params['id']} does not contains COD or COD app is not enabled."
      end
    end
  end

  def get_phone_from_shipping(params)
    phone_number = clean_phone_number(
      params.dig('shipping_address', 'phone'),
      params.dig('shipping_address', 'country_code').downcase
    )
  rescue StandardError => e
    phone_number = ''
  end

  def call_sms_twillio(order_confirmation)
    NetworkJobs::SendSmsJob.perform_async(
      order_confirmation.shop.id,
      order_confirmation.id
    )
  end

  def call_ivr_twillio(order_confirmation, shop)
    if !order_confirmation.customer_number.blank? && order_confirmation.notif_count < MAX_TRIES
      request = build_twiml(
        shop.primary_locale&.to_sym,
        shop.setting.ivr_introduction,
        shop.setting.ivr_confirm_message,
        shop.setting.ivr_cancel_message,
        '/twillio/ivr_webhook'
      )
      resp = TwilioServices::IvrCallService.call({
                                                   from: ENV['TWILIO_PHONE_NUMBER'],
                                                   to: order_confirmation.customer_number,
                                                   twiml: request
                                                 })
      order_confirmation.update(ivr_sid: resp.sid)
      order_confirmation.increment!(:notif_count)
      TwilioLog.create(
        sid: resp.sid,
        ver_type: 'IVR',
        country_code: order_confirmation.country_code,
        customer_number: order_confirmation.customer_number,
        status: resp.sid ? 'SUCCESS' : resp.error,
        order_confirmation: order_confirmation,
        shop: shop
      )
    else
      SlackNotifyJob.perform_async(
        ":rage:  (#{Rails.env})\n  *Error* Order reached max tries order_id #{order_confirmation.order_id}"
      )
    end
  end

  def clean_phone_number(phone, country_code)
    if !phone.blank?
      phone = phone.tr('^0-9', '').sub!(/^0*/, '')
    end

    if (!country_code.blank?) && country_code.downcase==='hu' && (!phone.starts_with? '36')
      phone = '0'+phone
    end

    phone = Phonelib.parse(phone, country_code).to_s
    if !country_code.blank? && country_code.downcase=== 'ae'
      if phone.length<=9
        phone = '+971' + phone
      elsif (phone.length === 12) && (!phone.start_with? '+')
        phone= '+' + phone
      end
    end
    return phone
  rescue Exception => e
    SlackNotifyJob.perform_async(
      ":rage:  (#{Rails.env})\n *Error* Phonelib parse \n Phone: #{phone}  \n country_code: #{country_code} \n error: #{e.message}"
    )
    phone
  end

  def get_phone_from_billing(params)
    phone_number = clean_phone_number(
      params.dig('billing_address', 'phone'),
      params.dig('billing_address', 'country_code').downcase
    )
  rescue StandardError => e
    phone_number = ''
  end

  def get_phone_from_customer(params)
    phone_number = clean_phone_number(
      params.dig('customer', 'phone'),
      params.dig('customer', 'default_address', 'country_code').downcase
    )
  rescue StandardError => e
    phone_number = ''
  end

  def save_pre_order_confirmation(params, shop,verified_phone)
    order_confirmation = OrderConfirmation.find_or_initialize_by(order_id: params['id'], shop: shop)
    phone_number = verified_phone

    customer_name = if !params.dig('customer', 'first_name').blank? && !params.dig('customer', 'last_name').blank?
                      params.dig('customer', 'first_name') + ' ' + params.dig('customer', 'last_name')
                    else
                      params.dig('customer', 'first_name')
                    end
    order_cod_fee = 0
    if shop.setting.cod_fee_enabled && order_confirmation.is_cod(params)
      if shop.setting.is_percentage
        order_cod_fee = (((shop.setting.cod_fees.to_f * params['total_price'].to_f/100)*2).round ) / 2.0
      else
        order_cod_fee = shop.setting.cod_fees
      end
    end
                    
    order_status = 'COD-Verified'
    is_success = order_confirmation.update(
      order_amount: params['total_price'],
      customer_name: customer_name,
      # customer_number: params['customer']['phone'], #to check if this is right phone number...
      # this needs improvements gsub wont be suffiecient
      # user may or may not enter country code
      customer_number: phone_number,
      shop_id: shop.id,
      status: order_status,
      country_code: order_confirmation.get_country_code(params),
      ver_type: shop.get_ver_type,
      is_charged: false,
      order_number: params['order_number'],
      order_status_url: params['order_status_url'],
      customer_locale: params['customer_locale'],
      customer_id: params.dig('customer', 'id'),
      customer_email: params.dig('customer', 'email'),
      currency: params['currency'],
      shipping_address: params['shipping_address'],
      cod_fee: order_cod_fee,
      source_name: params['source_name'],
      persisted_otp: ENV['TEST_OTP'].present? ? ENV['TEST_OTP'].to_i : Random.rand(1111...9999),
      checkout_token: params['checkout_token'],
      is_cod_order: order_confirmation.is_cod(params)

    )
    #create_prepaid(params)
    if is_success
      if order_confirmation.checkout_token.blank?
        params = ShopifyServices::OrderCheckoutTokenService.call(
            shop,
            order_confirmation.order_id
          )
      end
      return order_confirmation 
    end
  end




  def save_order_confirmation(params, shop)
    order_confirmation = OrderConfirmation.find_or_initialize_by(order_id: params['id'], shop: shop)
    phone_number = ''
    if shop.phone_pick_order.present?
      # phone_pick_order e.g shipping,billing,customer
      shop.phone_pick_order.split(',').each do |pick_key|
        phone_number = send("get_phone_from_#{pick_key}(#{params})")
        break if phone_number.present?
      end
    else
      phone_number = get_phone_from_shipping(params)
      if !phone_number.present?
        phone_number = get_phone_from_billing(params)
      end
    end
    customer_name = if !params.dig('customer', 'first_name').blank? && !params.dig('customer', 'last_name').blank?
                      params.dig('customer', 'first_name') + ' ' + params.dig('customer', 'last_name')
                    else
                      params.dig('customer', 'first_name')
                    end
    order_cod_fee = 0
    if shop.setting.cod_fee_enabled && order_confirmation.is_cod(params)
      if shop.setting.is_percentage
        order_cod_fee = (((shop.setting.cod_fees.to_f * params['total_price'].to_f/100)*2).round ) / 2.0
      else
        order_cod_fee = shop.setting.cod_fees
      end
    end
                    
    order_status = order_confirmation.status
    if order_status != 'COD-Verified'
      if order_confirmation.is_cod(params) && shop.setting.sms 
        order_status = (params['source_name']=='shopify_draft_order' && shop.setting.skip_draft_order )? 'COD-SKIP-VERIFICATION' : 'Pending'
      else
        if !shop.setting.sms && shop.setting.cod_fee_enabled && order_confirmation.is_cod(params) && params['source_name']!='shopify_draft_order'
          order_status = 'COD-Fee-Applied'
        elsif shop.setting.prepaid_enabled && (!shop.setting.sms) && (!shop.setting.cod_fee_enabled)  && order_confirmation.is_cod(params)
          order_status = 'COD-Potential-Prepaid'
        elsif order_confirmation.is_cod(params)
          order_status = 'COD'
        else
          order_status = 'Non-COD'
        end 
      end
    end

    is_success = order_confirmation.update(
      order_amount: params['total_price'],
      customer_name: customer_name,
      # customer_number: params['customer']['phone'], #to check if this is right phone number...
      # this needs improvements gsub wont be suffiecient
      # user may or may not enter country code
      customer_number: phone_number,
      shop_id: shop.id,
      status: order_status,
      country_code: order_confirmation.get_country_code(params),
      ver_type: shop.get_ver_type,
      is_charged: false,
      order_number: params['order_number'],
      order_status_url: params['order_status_url'],
      customer_locale: params['customer_locale'],
      customer_id: params.dig('customer', 'id'),
      customer_email: params.dig('customer', 'email'),
      currency: params['currency'],
      shipping_address: params['shipping_address'],
      cod_fee: order_cod_fee,
      source_name: params['source_name'],
      persisted_otp: ENV['TEST_OTP'].present? ? ENV['TEST_OTP'].to_i : Random.rand(1111...9999),
      checkout_token: params['checkout_token'],
      is_cod_order: order_confirmation.is_cod(params)
    )
    #create_prepaid(params)
    if is_success
      if order_confirmation.checkout_token.blank?
        params = ShopifyServices::OrderCheckoutTokenService.call(
            shop,
            order_confirmation.order_id
          )
      end
      return order_confirmation 
    end
  end

  def create_prepaid(params)
    order_confirmation = OrderConfirmation.find(params['id'])
    if order_confirmation
      order_confirmation = ShopifyServices::DraftOrderCreateService.call(order_confirmation.shop, order_confirmation.id)
      if order_confirmation && order_confirmation.prepaid_link
        NetworkJobs::SendSmsJob.perform_async(
          order_confirmation.shop.id,
          order_confirmation.id
        )
        render json: order_confirmation
      else
        render json: { message: "Unable to crerate draft order for #{params[:order_id]}", error: "error" },
               status: :unprocessable_entity
      end
    else
      render json: { message: "Invalid OrderID passed #{params[:order_id]}", error: "error" },
             status: :unprocessable_entity
    end
  end


end
