module ShopifyJobs
  class OrderPostJob < ApplicationJob
    TAGS_MAP = {
      'Pending': '⚠ COD-Pending',
      'COD-Verified': '✅ COD-Verified',
      'COD-Prepaid': '✅ COD-Prepaid',
      'COD-Cancelled': '❌ COD-Cancelled',
      'COD-Manual-Verified': '✅ COD-Manual-Verified',
      'COD-SKIP-VERIFICATION': '⛔ COD-Skip-Verification'
    }
    def perform(shop_id, order_confirmation_id,inputTag='')
      
      
      @order_confirmation = OrderConfirmation.find(order_confirmation_id)
      @shop = @order_confirmation.shop

      if @order_confirmation.status.blank?
        retrun
      end
      if @shop.setting.sms || @shop.setting.ivr || @shop.setting.enable_pre_order_otp
        tag = '⚠ COD-Pending'
        tag = TAGS_MAP[@order_confirmation.status.to_sym]
        if !inputTag.blank?
          tag = inputTag
        end
        ShopifyServices::OrderPostService.call(
          @shop, @order_confirmation.order_id,
          tag, @order_confirmation.customer_number
        )
      end
    end
  end
end