module ShopifyJobs
  class PrepaidFallbackConversionJob < ApplicationJob

    # ShopifyJobs::PrepaidFallbackConversionJob.perform_async
    
    LOOK_BACK_DAYS = 1
    
    def perform
      # DISABLED: Uncomment to re-enable prepaid.
      # puts 'PrepaidFallbackConversionJob job started'
      # scanned_orders = 0
      # failed_orders = 0
      # success_orders = 0
      # order_confirmations =  OrderConfirmation.where.not(digest:nil).where('created_at>?',LOOK_BACK_DAYS.days.ago)
      #
      # order_confirmations.each  do |order_confirmation|
      #   begin
      #     scanned_orders = scanned_orders + 1
      #     if order_confirmation.status=='COD-Prepaid' || (!order_confirmation.draft_order_id.blank?)
      #       puts "Already converted order PrepaidFallbackConversionJob:#{order_confirmation.id}"
      #       next
      #     end
      #     if !order_confirmation.payment_link_id.blank?
      #       Razorpay.setup(order_confirmation.shop.setting.payment_provider_api_key, order_confirmation.shop.setting.payment_provider_api_secret)
      #       Razorpay.headers = {"Content-type" => "application/json"}
      #       resp = Razorpay::PaymentLink.fetch(order_confirmation.payment_link_id)
      #
      #       if !resp.blank? && resp.status=='paid'
      #         prepaid_resp = ShopifyServices::PrepaidOrderService.call(order_confirmation.shop, order_confirmation.id)
      #         if !prepaid_resp.blank?
      #           success_orders = success_orders+1
      #         end
      #       elsif !resp.blank? && resp.status!='paid'
      #         order_confirmation.update(prepaid_status:"RazorPayResponse-#{resp.status}")
      #       end
      #     else
      #       #PhonePe
      #       if NetworkServices::PhonepeStatusService.call(order_confirmation.shop,order_confirmation)==true
      #          prepaid_resp = ShopifyServices::PrepaidOrderService.call(order_confirmation.shop, order_confirmation.id)
      #          if !prepaid_resp.blank?
      #           success_orders = success_orders+1
      #         end
      #       else
      #         # SlackNotifier::CLIENT.ping(
      #         #   text: "Phonepe false callback received (#{Rails.env}) - #{order_confirmation.id} - #{order_confirmation.shop.shopify_domain}",
      #         # )
      #         order_confirmation.update(prepaid_status:'Phonepe false callback received')
      #       end
      #     end
      #
      #   rescue Exception => e
      #     if (!resp.blank?) && (!resp.include?'The id provided does not exist')
      #       SlackNotifier::CLIENT.ping(
      #         text: "Error processing PrepaidFallbackConversionJob (#{Rails.env}) - #{order_confirmation.id} - #{order_confirmation.shop.shopify_domain} #{e} Resp from Razorpay #{resp} #payment Link#{order_confirmation.prepaid_link}",
      #       )
      #     end
      #     failed_orders = failed_orders+1
      #   end
      # end
      #
      # SlackNotifier::CLIENT.ping(
      #   text: "Report for PrepaidFallbackConversionJob (#{Rails.env}) - Scanned Orders #{scanned_orders} - Success Orders #{success_orders} Failed Orders #{failed_orders} ",
      # )
      #
      # puts 'CodPrepaidlJob job completed'
    end
  end
end
