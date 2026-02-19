require "razorpay"
module NetworkServices
  class RazorpayLinkService < ApplicationService
    attr_reader :shop
    attr_reader :order_confirmation

    #NetworkServices::RazorpayLinkService.call(Shop.last,OrderConfirmation.last)

    def initialize(shop, order_confirmation)
      @shop = shop
      @order_confirmation = order_confirmation
    end

    def call
      # DISABLED: Uncomment to re-enable Razorpay.
      # if !order_confirmation.blank? && (order_confirmation.prepaid_link.blank?) && (!@shop.setting.payment_provider_api_key.blank?) && (!@shop.setting.payment_provider_api_secret.blank?)
      #   digest = Digest::MD5.hexdigest(@order_confirmation.id.to_s)
      #   order_confirmation.update(digest: digest)
      #
      #   Razorpay.setup(@shop.setting.payment_provider_api_key, @shop.setting.payment_provider_api_secret)
      #   Razorpay.headers = {"Content-type" => "application/json"}
      #
      #   order_amount = ((ShopifyServices::PrepaidOrderService.new(nil,order_confirmation.shop, order_confirmation.id).get_total_amount)*100).to_i
      #
      #   # order_amount = ((@order_confirmation.order_amount.to_f - @shop.setting.prepaid_discount) * 100).to_i
      #   # if @shop.setting.prepaid_discount_type=='PERCENTAGE'
      #   #   order_amount = ((@order_confirmation.order_amount.to_f - (@shop.setting.prepaid_discount * 0.01 * @order_confirmation.order_amount.to_f)) * 100).to_i
      #   # end
      #
      #   para_attr = {
      #     "amount": order_amount,
      #     "currency": "INR",
      #     "expire_by": (@order_confirmation.created_at.to_i + @shop.setting.prepaid_expiry*60),
      #     "accept_partial": false,
      #     "description": "For payment of #{order_confirmation.order_id} in #{@shop.owner_name}",
      #     "customer": {
      #       "name": @order_confirmation.customer_name,
      #       "email": @order_confirmation.customer_email,
      #       "contact": @order_confirmation.customer_number
      #     },
      #     "notify": {
      #       "sms": false,
      #       "email": false
      #     },
      #     "reminder_enable": @shop.setting.prepaid_notif,
      #     "notes": {
      #       "policy_name": "Order payment"
      #     },
      #     "callback_url": "https://#{ENV['APP_HOST']}/order/prepaid?digest=#{digest}",
      #     "callback_method": "get"
      #   }
      #   resp = Razorpay::PaymentLink.create(para_attr.to_json)
      #   cutly_url = NetworkServices::CutlyLinkService.call(resp.short_url)
      #   order_confirmation.update(prepaid_link: cutly_url,payment_link_id: resp.id)
      # end
      # order_confirmation.prepaid_link
    end
  end
end