module NetworkJobs
  class SendConfirmationSmsJob < ApplicationJob
    
    # NetworkJobs::SendConfirmationSmsJob.perform_async(Shop.last.id,OrderConfirmation.last.id)

    def fetch_and_save_order_status_url(order_confirmation)
      order_confirmation.shop.init_session
      shopify_order = ShopifyAPI::Order.find(order_confirmation.order_id)
      if !shopify_order.blank?
        order_confirmation.update(order_status_url:shopify_order.order_status_url)
      end
      return order_confirmation
    end


    def perform(shop_id, order_id)
      shop = Shop.find(shop_id)
      resp = ''
      order_confirmation = OrderConfirmation.find(order_id)
      if shop.setting.only_send_confirmation_to_cod==true && order_confirmation.status=='Non-COD'
        return
      end
      if order_confirmation.order_status_url.blank?
        order_confirmation = fetch_and_save_order_status_url(order_confirmation)
      end

      flow_id = shop.setting.confirmation_flow_id
      country_code = order_confirmation.country_code
      if country_code.blank?
        return
      end
      country_code = order_confirmation.country_code.upcase
      #handle exception above...
      if shop.setting.confirmation_whatsapp
        resp = NetworkServices::WhatsappConfirmationService.call(shop,order_confirmation)
        if !shop.setting.confirmation_sms_enabled
          return
        end
        #Error handling...
      end

      if order_confirmation.twilio_logs.where(ver_type:'Confirmation-SMS').count > 0
        return
      end

      order_number=order_confirmation.final_order_number


      if shop.setting.confirmation_flow_id.blank?
        flow_id = country_code=='IN'? ENV['MSG_91_CONFIRMATION_SMS_FLOW_ID']:ENV['MSG_91_CONFIRMATION_SMS_NON_INDIA_FLOW_ID']           
      end

      if !shop.setting.provider.blank? && !shop.setting.provider_api_key.blank?
        resp = shop.setting.provider.constantize.call(
          shop.setting.provider_api_key,
          shop.setting.provider_sender_id,
          {
            to: order_confirmation.customer_number,
            body: get_sms_body(order_confirmation,order_number),
            dlt_id: ''
          }
        )
        elsif (ENV['MOVIDER_COUNTRIES'].include?country_code) 
        resp = SmsServices::MoviderSmsService.call(
          "#{ENV['MOVIDER_API_KEY']}:#{ENV['MOVIDER_API_SECRET']}",
          ENV['MOVIDER_SENDER_ID'],
        {
          to: order_confirmation.customer_number,
          body: get_sms_body(order_confirmation,order_number),
          dlt_id: ''
        }
        )
        elsif (ENV['MSG_91_SPECIAL_COUNTRIES'].include?country_code) 
          sender_id = shop.setting.sender
          if sender_id.blank?
            case 
            when ENV['WALKER_COUNTRIES'].present? && ENV['WALKER_COUNTRIES'].split(',').include?(country_code)
              sender_id = 'WALKER'
            when country_code == 'AE'
              sender_id = ENV['MSG_91_UAE_SENDER']
            when country_code == 'SA' || country_code == 'PH'
              sender_id = ENV['MSG91_SA_SENDER_ID']
            when country_code == 'IN' 
              sender_id = ENV['MSG_91_IN_SENDER']
            else
              sender_id = ENV['MSG91_SENDER_ID']
            end
          end
          

          customer_name = 'Customer'
          if !order_confirmation.customer_name.blank?
            customer_name = order_confirmation.customer_name
          end

          resp = SmsServices::Msg91SmsConfirmationService.call(
            { auth_key: ENV['MSG91_AUTHKEY'] },
            {
              flow_id: flow_id,
              sender: sender_id,
              to: order_confirmation.customer_number,
              number: order_number,
              store: shop.owner_name,
              ur: order_confirmation.order_status_url,
              name: customer_name
            }
          )
        elsif (ENV['WAVECELL_COUNTRIES'].include?country_code) 
          resp = SmsServices::WavecellSmsService.call(
            ENV['WAVECELL_API_KEY'],
            ENV['WAVECELL_SENDER_ID'],
          {
            to: order_confirmation.customer_number,
            body: get_sms_body(order_confirmation,order_number),
            dlt_id: ''
          }
          )
        elsif (ENV['VEEVOTECH_COUNTRIES'].include?country_code) 
          resp = SmsServices::VeevotechSmsService.call(
          ENV['VEEVOTECH_API_KEY'],
          ENV['VEEVOTECH_SENDER_ID'],
        {
          to: order_confirmation.customer_number,
          body: get_sms_body(order_confirmation,order_number)
        }
        ) 

        else
        resp = TwilioServices::SendOtpService.call({
              from: ENV["TWILIO_PHONE_NUMBER"],
              to: order_confirmation.customer_number,
              body: get_sms_body(order_confirmation,order_number),
            })
      end
      
      TwilioLog.create(
        sid: resp.sid,
        ver_type: 'Confirmation-SMS',
        country_code: country_code,
        customer_number: order_confirmation.customer_number,
        status: resp.sid ? 'SUCCESS' : resp.error,
        order_confirmation: order_confirmation,
        shop: shop
      )
      # TODO determine locking mechanism with order verification job...
    end

    def get_sms_body(order_confirmation,order_number)      
      body = order_confirmation.shop.setting.order_confirmation_template
    
      customer_name=''
      if !order_confirmation.customer_name.blank?
        customer_name = order_confirmation.customer_name&.partition(" ")&.first
      end

      if !order_number.blank?
        order_number = order_number.to_s
      else
        order_number = ""
      end

      body.gsub("{{name}}", customer_name)
      .gsub("{{amount}}", order_confirmation.order_amount)
      .gsub("{{store}}", order_confirmation.shop.owner_name)
      .gsub("{{store_url}}", order_confirmation.shop.shopify_domain)
      .gsub("{{number}}", order_number)
    end
  end
end
