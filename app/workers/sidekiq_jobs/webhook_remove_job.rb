module SidekiqJobs
  class WebhookRemoveJob < ApplicationJob
    def perform(*args)
      
      count = 0
      success_count = 0
      failed_count = 0
      
      webhook1 =  {
            topic: 'app/uninstalled',
            address: ENV['AWS_EVENT_BRIDGE_ARN'],
            format: 'json'
          }
      webhook2 = {
            topic: 'orders/create',
            address: ENV['AWS_ORDER_CREATE_EVENT_BRIDGE_ARN'],
            format: 'json'
          }
      
          webhook3 = {
            topic: 'orders/fulfilled',
            address: ENV['AWS_EVENT_BRIDGE_ARN'],
            format: 'json'
            }

      Shop.where("updated_at>?",3.days.ago).each do |shop|
        begin
          shop.init_session
          setting = shop.setting
          webhooks = ShopifyAPI::Webhook.find(:all)
          count = count +1
          if (setting.sms==true || setting.enable_pre_order_otp==true || setting.prepaid_enabled==true  || setting.cod_fee_enabled==true || setting.enable_shipping_cod_fees== true || setting.confirmation_sms_enabled== true ||  setting.confirmation_whatsapp==true || setting.abandoned_cart_enabled==true ||  setting.ac_whatsapp==true || setting.enable_fulfilment_message==true || setting.fulfilment_whatsapp==true)
            ShopifyAPI::Webhook.new(webhook2).save 
          else
            webhooks.each do |webhook|
              puts "Webhook #{webhook.topic}"
              if webhook.topic == 'orders/create'
                webhook.destroy
                puts 'Order Create webhook destroyed.'
                success_count = success_count +1 
              end
            end
          end

          if (setting.enable_fulfilment_message && setting.enable_fulfilment_message==true) || (setting.fulfilment_whatsapp && setting.fulfilment_whatsapp==true)
            ShopifyAPI::Webhook.new(webhook3).save 
          else
            webhooks.each do |webhook|
              puts "Webhook #{webhook.topic}"
              if webhook.topic == 'orders/fulfilled'
                webhook.destroy
                puts 'Order fulfilled webhook destroyed.'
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
      end 
      SlackNotifyJob.perform_async(
        ":heart:  (#{Rails.env})\n  Webhookrefresh job - Shops scanned - #{count} \nWebhooks destroyed #{success_count} \nFailed Count #{failed_count}"
      )
    end
  end
end