module NetworkJobs
  class SendPrepaidSmsJob < ApplicationJob
    def perform(shop_id, order_confirmation_id)
      # DISABLED: Uncomment to re-enable prepaid SMS.
      # shop = Shop.find(shop_id)
      # order_confirmation = OrderConfirmation.find(order_confirmation_id)
      # if order_confirmation.status=='COD-Prepaid' || (!order_confirmation.is_cod_order) || is_order_already_paid(order_confirmation)
      #   return
      # end
      #
      # resp = NetworkServices::SendPrepaidMessageService.call(shop,order_confirmation)
      # puts resp
    end

    def is_order_already_paid(order_confirmation)
      if !order_confirmation.payment_link_id.blank?
        Razorpay.setup(order_confirmation.shop.setting.payment_provider_api_key, order_confirmation.shop.setting.payment_provider_api_secret)
        Razorpay.headers = {"Content-type" => "application/json"}
        resp = Razorpay::PaymentLink.fetch(order_confirmation.payment_link_id)
        if !resp.blank? && resp.status=='paid'
          return true
        end
      else
        #PhonePe
        if NetworkServices::PhonepeStatusService.call(order_confirmation.shop,order_confirmation)==true
          return true
        end
      end
      return false
    end
  end
end

