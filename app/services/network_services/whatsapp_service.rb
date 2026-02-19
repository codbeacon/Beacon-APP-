require "razorpay"
module NetworkServices
  class WhatsappService < ApplicationService
    attr_reader :shop
    attr_reader :order_confirmation

    #resp = NetworkServices::WhatsappService.call(Shop.first,OrderConfirmation.last)

    def initialize(shop, order_confirmation)
      @shop = shop
      @order_confirmation = order_confirmation
    end

    def call
      
      if !@shop.setting.whatsapp_operator_config.blank?
        branded_templates = BrandedWhatsappTemplate.where(shop_id:@shop.id,template_type:'OTP')
        if branded_templates.size>0
          return  NetworkServices::BrandedWhatsappService.call(@shop, @order_confirmation ,nil,branded_templates.first,'')
        else
          SlackNotifier::CLIENT.ping(
              text: "Error sending Branded whatsapp template for OTP - Template not configured - #{@shop.shopify_domain}",
            )
          return "Template not found for Abandoned cart OTP for Branded whatsapp config"
        end
      end

      if  ENV['BLACKLISTED_PHONE_NUMBERS'].split(',').include?@order_confirmation.customer_number
        SlackNotifyJob.perform_async(
          ":rage:  (#{Rails.env})\n Blacklisted number found - Whatsapp - order ID #{@order_confirmation.order_id} shop #{@order_confirmation.shop.shopify_domain}"
        )
        return
      end

      if !@order_confirmation.blank? 
        headers = {
          'Content-Type' => 'application/json',
          'authkey' => ENV['MSG91_AUTHKEY'],
        }
        integrated_whatsapp_number = @shop.setting.branded_whatsapp_number 
        if integrated_whatsapp_number.blank?
          integrated_whatsapp_number = ENV['WHATSAPP_NUMBER_DEFAULT']
        end
        body = {
          "integrated_number": integrated_whatsapp_number,
          "content_type": "template",
          "payload": {
            "to": @order_confirmation.customer_number,
            "type": "template",
            "template": {
              "name": "codotpverify",
              "language": {
                "code": "en",
                "policy": "deterministic"
              },
              "components": [
                {
                  "type": "body",
                  "parameters": [
                    {
                      "type": "text",
                      "text": @order_confirmation.persisted_otp
                    },
                    {
                      "type": "text",
                      "text": @shop.owner_name
                    }
                  ]
                }
              ]
            },
            "messaging_product": "whatsapp"
          }
        }

        response = HTTParty.post('https://api.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/',
               body: body.to_json,
               headers: headers)
        resp_hash = response.to_h
        
        if !resp_hash.blank? 
          TwilioLog.create(
            sid: resp_hash.dig('data','message_uuid'),
            ver_type: 'WHATSAPP',
            country_code: @order_confirmation.country_code,
            customer_number: @order_confirmation.customer_number,
            status:  (resp_hash['status']=='success') ? 'SUCCESS' : resp_hash.to_s,
            order_confirmation: @order_confirmation,
            shop: shop
          )
        end
        response
      end
    end
  end
end