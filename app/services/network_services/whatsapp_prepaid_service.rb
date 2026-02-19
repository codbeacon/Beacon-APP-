require "razorpay"
module NetworkServices
  class WhatsappPrepaidService < ApplicationService
    attr_reader :shop
    attr_reader :order_confirmation

    #resp = NetworkServices::WhatsappPrepaidService.call(Shop.last,OrderConfirmation.last)

    #resp = NetworkServices::WhatsappPrepaidService.call(@shop,@order_confirmation)

    def initialize(shop, order_confirmation)
      @shop = shop
      @order_confirmation = order_confirmation
    end

    def call
      if !@shop.setting.whatsapp_operator_config.blank?
        branded_templates = BrandedWhatsappTemplate.where(shop_id:@shop.id,template_type:'COD_Prepaid')
        if branded_templates.size>0
          return  NetworkServices::BrandedWhatsappService.call(@shop, @order_confirmation ,nil,branded_templates.first,'')
        else
          SlackNotifier::CLIENT.ping(
              text: "Error sending Branded whatsapp template for COD_Prepaid - Template not configured - #{@shop.shopify_domain}",
            )
          return "Template not found forCOD_Prepaid for Branded whatsapp config"
        end
      end

      if !@order_confirmation.blank? && @order_confirmation.country_code=='IN'
        discount = @order_confirmation.shop.setting.prepaid_discount
        if @order_confirmation.shop.setting.prepaid_discount_type=='PERCENTAGE'
          discount = discount.to_s + "%" 
        else
          discount = discount.to_s + "₹" 
        end
        
        # order_amount = ((@order_confirmation.order_amount.to_f - @shop.setting.prepaid_discount)) 
        # if @shop.setting.prepaid_discount_type=='PERCENTAGE'
        #   order_amount = ((@order_confirmation.order_amount.to_f - (@shop.setting.prepaid_discount * 0.01 * @order_confirmation.order_amount.to_f)))
        # end

        order_amount = ((ShopifyServices::PrepaidOrderService.new(nil,@order_confirmation.shop, @order_confirmation.id).get_total_amount)).to_i

        payment_link = "https://#{ENV['APP_HOST']}/order_confirmations/redirect_payment_link?domain=#{@shop.shopify_domain}&id=#{@order_confirmation.id}"
        payment_link = NetworkServices::CutlyLinkService.call(payment_link) 
        
        payment_link= payment_link.gsub('https://rzp.io/','').gsub('https://cutt.ly/','')
        headers = {
          'Content-Type' => 'application/json',
          'authkey' => ENV['MSG91_AUTHKEY'],
        }
        integrated_whatsapp_number = @shop.setting.branded_whatsapp_number 
        if integrated_whatsapp_number.blank?
          integrated_whatsapp_number = ENV['WHATSAPP_NUMBER_DEFAULT']
        end

        order_number = @order_confirmation.final_order_number
        body = {
          "integrated_number": integrated_whatsapp_number,
          "content_type": "template",
          "payload": {
            "to": @order_confirmation.customer_number,
            "type": "template",
            "template": {
              "name": "order_tracking_new",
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
                      "text": @shop.owner_name
                    },
                    {
                      "type": "text",
                      "text": order_number
                    },
                    {
                      "type": "text",
                      "text": @order_confirmation.order_amount + "₹"
                    },
                    {
                      "type": "text",
                      "text": order_amount.to_s + "₹"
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
                      "text": payment_link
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
            ver_type: 'WHATSAPP',
            country_code: @order_confirmation.country_code,
            customer_number: @order_confirmation.customer_number,
            status: (resp_hash['status']=='success') ? 'SUCCESS' : resp_hash.to_s,
            order_confirmation: @order_confirmation,
            shop: @shop
          )
        end
        resp
      end
    end
  end
end