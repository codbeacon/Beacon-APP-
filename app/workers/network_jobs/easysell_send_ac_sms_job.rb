
#NetworkJobs::EasysellSendAcSmsJob.perform_async('919130751989','Test Store','IN','example.com')
module NetworkJobs
  class EasysellSendAcSmsJob < ApplicationJob
    def perform(phone, store, country_code,url)
      # DISABLED: EasySell cross-app integration. Uncomment to re-enable.
      # shop = Shop.find_by(shopify_domain:'easysell.myshopify.com')
      # NetworkServices::EasysellSendAcSmsService.call(shop.order_confirmations.last.id,store,url,phone,country_code)
    end
  end
end
