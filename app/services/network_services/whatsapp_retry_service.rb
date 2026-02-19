require "razorpay"
module NetworkServices
  class WhatsappRetryService < ApplicationService
    attr_reader :shop
    attr_reader :order_confirmation

    #resp = NetworkServices::WhatsappRetryService.call(Shop.first,OrderConfirmation.last)

    def initialize(shop, order_confirmation)
      @shop = shop
      @order_confirmation = order_confirmation
    end

    def call
      confirmation_url = NetworkServices::CutlyLinkService.call("https://#{ENV["APP_HOST"]}/order/verify?order_id=#{@order_confirmation.order_id}&code=#{@order_confirmation.persisted_otp}&id=#{@order_confirmation.shop.id}")
      if !@order_confirmation.blank? 
        integrated_whatsapp_number = @shop.setting.branded_whatsapp_number 
        if integrated_whatsapp_number.blank?
          integrated_whatsapp_number = ENV['WHATSAPP_NUMBER_DEFAULT']
        end
        template = {
          "name": "cod_retry_verification",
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
          "text": "there"
          },
          {
          "type": "text",
          "text": @shop.owner_name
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
          "text": confirmation_url.gsub('https://cutt.ly/','')
          }
          ]
          }
          ]
          }
          payload = {
          "to": @order_confirmation.customer_number,
          "type": "template",
          "template": template,
          "messaging_product": "whatsapp"
          }
          
          response = HTTParty.post(
          "https://api.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/",
          headers: {
          "Content-Type": "application/json",
          "authkey": ENV['MSG91_AUTHKEY']
          },
          body: {
          "integrated_number": integrated_whatsapp_number,
          "content_type": "template",
          "payload": payload
          }.to_json
          )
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