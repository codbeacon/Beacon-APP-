require "razorpay"
module NetworkServices
  class PreWhatsappService < ApplicationService
    attr_reader :shop
    attr_reader :customer_number
    attr_reader :otp

    #resp = NetworkServices::PreWhatsappService.call(Shop.first,'919130751989','1234')

    def initialize(shop, customer_number, otp)
      @shop = shop
      @customer_number = customer_number
      @otp = otp
    end

    def call
      if !@customer_number.blank? 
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
              "to": @customer_number,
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
                        "text": @otp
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
          return JSON.parse(response.to_json).to_h
      end
    end
  end
end