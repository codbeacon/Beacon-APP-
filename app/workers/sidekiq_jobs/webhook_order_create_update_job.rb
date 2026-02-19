module SidekiqJobs
  class WebhookOrderCreateUpdateJob < ApplicationJob
   #SidekiqJobs::WebhookOrderCreateUpdateJob.perform_async
    def perform(*args)
      
      count = 0
      success_count = 0
      failed_count = 0
      
      webhook3 = {
        topic: 'orders/create',
        address: ENV['AWS_ORDER_CREATE_EVENT_BRIDGE_ARN'],
        format: 'json'
        }

        Setting.where(sms:true).each do |setting|
        begin
          shop = setting.shop
          shop.init_session
          webhooks = ShopifyAPI::Webhook.find(:all)
          count = count +1
          puts "Count #{count} shop #{shop.shopify_domain}"  
          webhooks.each do |webhook|
            puts "Webhook #{webhook.topic}"
            if webhook.topic == 'orders/create'
              webhook.destroy
              puts 'Order create webhook destroyed.'
              ShopifyAPI::Webhook.new(webhook3).save 
              success_count = success_count +1 
            end
          end
          
          end
        rescue Exception => e
          puts "Exception #{e.message}"
          failed_count = failed_count +1
          # SlackNotifyJob.perform_async(
          #   ":rage:  (#{Rails.env})\n  Webhookrefresh job -Exception - #{shop.shopify_domain} #{e.message}"
          # )
        end  
      SlackNotifyJob.perform_async(
        ":heart:  (#{Rails.env})\n  WebhookUpdate job - Shops scanned - #{count} \nWebhooks updated #{success_count} \nFailed Count #{failed_count}"
      )
    end
  end
end