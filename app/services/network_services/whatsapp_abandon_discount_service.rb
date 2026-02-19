require "razorpay"
module NetworkServices
  class WhatsappAbandonDiscountService < ApplicationService
    attr_reader :shop
    attr_reader :order_confirmation

    #resp = NetworkServices::WhatsappAbandonDiscountService.call(Shop.first,AbandonedCart.last)

    def initialize(shop, db_abandon_cart)
      @shop = shop
      @db_abandon_cart = db_abandon_cart
    end

    def call
      if !@shop.setting.whatsapp_operator_config.blank?
        branded_templates = BrandedWhatsappTemplate.where(shop_id:@shop.id,template_type:'Abandoned_Checkout_Discount')
        if branded_templates.size>0
          return  NetworkServices::BrandedWhatsappService.call(@shop,nil,@db_abandon_cart,branded_templates.first,'')
        else
          SlackNotifier::CLIENT.ping(
              text: "Error sending Branded whatsapp template for Abandoned CartDiscount - Template not configured - #{@shop.shopify_domain}",
            )
          return "Template not found for Abandoned cart CartDiscount for Branded whatsapp config"
        end
      end

      if @db_abandon_cart.blank? 
        puts 'Invalid db abandoned cart...'
        return
      end
      ac_schedule = AbandonCartSchedule.find_by(cart_id: @db_abandon_cart.checkout_id)
      product_info = 'Product'
      if !ac_schedule.blank?
        product_info = ac_schedule.product_info
      end
      abandoned_url = NetworkServices::CutlyLinkService.call(@db_abandon_cart.url)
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
          "to": @db_abandon_cart.phone, 
          "type": "template",
          "template": {
            "name": "ac_with_discount",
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
                    "text": @shop.setting.ac_whatsapp_discount
                  },
                  {
                    "type": "text",
                    "text": @shop.setting.ac_whatsapp_discount_code
                  },
                  {
                    "type": "text",
                    "text": product_info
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
                    "text": abandoned_url.gsub('https://cutt.ly/','')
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
        @db_abandon_cart.update(
          sid: resp_hash.dig('data','message_uuid'),
          status: (resp_hash['status']=='success') ? 'SUCCESS' : resp_hash.to_s,
        )
      end
      resp
    end
  end
end
