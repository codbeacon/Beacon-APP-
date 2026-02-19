require "razorpay"
module NetworkServices
  class WhatsappConfirmationService < ApplicationService
    attr_reader :shop
    attr_reader :order_confirmation

    #resp = NetworkServices::WhatsappConfirmationService.call(Shop.last,OrderConfirmation.last)

    def initialize(shop, order_confirmation)
      @shop = shop
      @order_confirmation = order_confirmation
    end

    def fetch_and_save_order_status_url(order_confirmation)
      order_confirmation.shop.init_session
      shopify_order = ShopifyAPI::Order.find(order_confirmation.order_id)
      if !shopify_order.blank?
        order_confirmation.update(order_status_url:shopify_order.order_status_url)
      end
      return order_confirmation
    end

    def call
      if !@shop.setting.whatsapp_operator_config.blank?
        branded_templates = BrandedWhatsappTemplate.where(shop_id:@shop.id,template_type:'Order_Confirmation')
        if branded_templates.size>0
          return  NetworkServices::BrandedWhatsappService.call(@shop, @order_confirmation ,nil,branded_templates.first,'')
        else
          SlackNotifier::CLIENT.ping(
              text: "Error sending Branded whatsapp template for Order_Confirmation - Template not configured - #{@shop.shopify_domain}",
            )
          return "Template not found for Order_Confirmation for Branded whatsapp config"
        end
      end

      if  ENV['BLACKLISTED_PHONE_NUMBERS'].split(',').include?@order_confirmation.customer_number
        SlackNotifyJob.perform_async(
          ":rage:  (#{Rails.env})\n Blacklisted number found - Whatsapp - order ID #{@order_confirmation.order_id} shop #{@order_confirmation.shop.shopify_domain}"
        )
        return
      end

      if @order_confirmation.twilio_logs.where(ver_type:'WHATSAPP-CONFIRMATION').count > 0
        return
      end

      if @order_confirmation.order_status_url.blank?
        @order_confirmation = fetch_and_save_order_status_url(@order_confirmation)
      end

      cutly_url = NetworkServices::CutlyLinkService.call(@order_confirmation.order_status_url)
      #TODO Improve logic here...
      name = @order_confirmation.customer_name.presence || 'Dear'

      order_number = @order_confirmation.final_order_number

      if !@order_confirmation.blank? 
        integrated_whatsapp_number = @shop.setting.branded_whatsapp_number 
        if integrated_whatsapp_number.blank?
          integrated_whatsapp_number = ENV['WHATSAPP_NUMBER_DEFAULT']
        end
        headers = {
          'Content-Type' => 'application/json',
          'authkey' => ENV['MSG91_AUTHKEY'],
        }
        body = {
          "integrated_number": integrated_whatsapp_number,
          "content_type": "template",
          "payload": {
            "to": @order_confirmation.customer_number,
            "type": "template",
            "template": {
              "name": "order_confirmation",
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
                      "text": name
                    },
                    {
                      "type": "text",
                      "text":@shop.owner_name
                    },
                    {
                      "type": "text",
                      "text": order_number
                    },
                    {
                      "type": "text",
                      "text": @order_confirmation.order_amount
                    }
                  ]
                },
                {
                  "type": "button",
                  "index": "0",
                  "sub_type": "url",
                  "parameters": [
                    {
                      "type": "text",
                      "text": cutly_url.gsub('https://cutt.ly/','')
                    }
                  ]
                }
              ]
            },
            "messaging_product": "whatsapp"
          }
        }
        
        resp = HTTParty.post('https://api.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/',
                                  body: body.to_json,
                                  headers: headers)
        resp_hash = resp.to_h
        if !resp_hash.blank?
          TwilioLog.create(
            sid: resp_hash.dig('data','message_uuid'),
            ver_type: 'WHATSAPP-CONFIRMATION',
            country_code: @order_confirmation.country_code,
            customer_number: @order_confirmation.customer_number,
            status: (resp_hash['status']=='success') ? 'SUCCESS' : resp_hash.to_s,
            order_confirmation: @order_confirmation,
            shop: shop
          )
        end
        resp
      end
    end
  end
end