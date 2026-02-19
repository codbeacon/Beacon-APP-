require "razorpay"
module NetworkServices
  class WhatsappPrepaidZenithService < ApplicationService
    attr_reader :shop
    attr_reader :order_confirmation

    #resp = NetworkServices::WhatsappPrepaidZenithService.call(Shop.first,OrderConfirmation.last)

    def initialize(shop, order_confirmation)
      @shop = shop
      @order_confirmation = order_confirmation
    end

    def call
      # DISABLED: Uncomment to re-enable. Set FACEBOOK_WHATSAPP_PHONE_ID in ENV.
      # if !@order_confirmation.blank? && @order_confirmation.country_code=='IN'
      #
      #   resp = HTTParty.post("https://graph.facebook.com/v15.0/#{ENV['FACEBOOK_WHATSAPP_PHONE_ID']}/messages",
      #     body: {
      #       messaging_product: "whatsapp",
      #       to: @order_confirmation.customer_number,
      #       type: "template",
      #           template: {
      #             name: 'converttoprepaidtwo',
      #               language: {
      #                   code: "en_US"
      #               },
      #               components: [
      #                 {
      #                   type: "button",
      #                   sub_type: "url",
      #                   index: "0",
      #                   parameters: [
      #                       {
      #                           type: "text",
      #                           text: @order_confirmation.prepaid_link.gsub('https://rzp.io/i/','')
      #                       }
      #                   ]
      #               }
      #
      #               ]
      #           }
      #       },
      #     headers: {
      #       'Content-Type' => 'application/json',
      #       'Authorization' => ENV['WHATSAPP_BEARER_TOKEN']
      #     },
      #   )
      #   resp_hash = resp.to_h
      #   if !resp_hash.blank?
      #     TwilioLog.create(
      #       sid: resp_hash['messages'] && resp_hash['messages'].first['id'] ? resp_hash['messages'].first['id']:'' ,
      #       ver_type: 'WHATSAPP',
      #       country_code: @order_confirmation.country_code,
      #       customer_number: @order_confirmation.customer_number,
      #       status: resp_hash['messages'] && resp_hash['messages'].first['id'] ? 'SUCCESS' : resp_hash.to_s,
      #       order_confirmation: @order_confirmation,
      #       shop: shop
      #     )
      #   end
      #   resp
      # end
    end
  end
end