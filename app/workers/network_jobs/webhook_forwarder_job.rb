module NetworkJobs
  class WebhookForwarderJob < ApplicationJob
    
    def perform(params,shopify_domain,event)
      begin
        @shop = Shop.find_by(shopify_domain: shopify_domain)
        if !@shop.blank?
          if event=='fulfiled' && (@shop.setting.enable_fulfilment_message || @shop.setting.fulfilment_whatsapp)
            NetworkJobs::SendFulfilmentSmsJob.perform_async(JSON.parse(params.to_json).to_h, @shop.id)
          end
          if event=='create'
            OrderConfirmationCreateJob.new.perform(JSON.parse(params.to_json).to_h, @shop.id)
            if !@shop.blank? && @shop.setting.abandoned_cart_enabled
              AbandonedCartStatusUpdateJob.perform_async(@shop.id,JSON.parse(params.to_json).to_h)
            end
          end
          if event=='uninstalled'
            UninstallNewJob.perform_async(@shop.shopify_domain,JSON.parse(params.to_json).to_h)
          end
          if event=='customer_create'
            # SlackNotifyJob.perform_async(
            #   ":heart:  (#{Rails.env})\n  *Customer Create received #{params}"
            # )
            customer = JSON.parse(params.to_json).to_h
            camelized_hash = customer.transform_keys { |key| key.to_s.camelize(:lower) }
            # SlackNotifyJob.perform_async(
            #   ":heart:  (#{Rails.env})\n  *Customer Create received #{camelized_hash}"
            # )   
            ShopifyServices::CustomerSingleDataSaveService.call(@shop,camelized_hash)
          end
          
        else
          SlackNotifyJob.perform_async(
            ":rage:  (#{Rails.env})\n  *Error in WebhookForwarderJob #{shopify_domain} - #{params} #{e} #{e.backtrace}"
          )  
        end
      rescue Exception => e
        SlackNotifyJob.perform_async(
          ":rage:  (#{Rails.env})\n  *Error in webhook processign WebhookForwarderJob #{params} #{e} #{e.backtrace}"
        )
      end
    end
  end
end 
