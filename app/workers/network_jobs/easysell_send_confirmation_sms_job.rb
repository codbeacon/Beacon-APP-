
#NetworkJobs::EasysellSendConfirmationSmsJob.perform_async('919130751989','Test Store','IN','D123','example.com')
module NetworkJobs
  class EasysellSendConfirmationSmsJob < ApplicationJob
    def perform(phone, store, country_code,order_number,order_url)
      # DISABLED: EasySell cross-app integration. Uncomment to re-enable.
      # shop = Shop.find_by(shopify_domain:'easysell.myshopify.com')
      # NetworkServices::EasysellSendConfirmationSmsService.call(shop.order_confirmations.last.id, phone,store,country_code,order_number,order_url)
    end
  end
end
