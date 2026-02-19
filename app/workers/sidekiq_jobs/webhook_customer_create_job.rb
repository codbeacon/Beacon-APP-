module SidekiqJobs
    #SidekiqJobs::WebhookFulfilmentUpdateJob.perform_async
  class WebhookCustomerCreateJob < ApplicationJob
    def perform(*args)
      
      count = 0
      success_count = 0
      failed_count = 0
      
      webhook3 = {
        topic: 'customers/create',
        address: ENV['AWS_EVENT_BRIDGE_ARN'],
        format: 'json'
        }

        Shop.where(country_code:'IN').order(id: :desc).all.each do |shop|
          begin
            shop.init_session
            count = count +1  
            is_success = ShopifyAPI::Webhook.new(webhook3).save 
            if is_success 
              success_count = success_count +1 
              puts "Webhook saved #{shop.shopify_domain}"
            end
          rescue Exception => e
            puts "#{shop.shopify_domain} Exception #{e.message}"
            failed_count = failed_count +1
            # SlackNotifyJob.perform_async(
            #   ":rage:  (#{Rails.env})\n  Webhookrefresh job -Exception - #{shop.shopify_domain} #{e.message}"
            # )
          end  
        end
      SlackNotifyJob.perform_async(
        ":heart:  (#{Rails.env})\n  WebhookCustomerCreateJob job - Shops scanned - #{count} \nWebhooks updated #{success_count} \nFailed Count #{failed_count}"
      )
    end
  end
end