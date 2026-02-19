module ShopifyJobs
    class SqsConsumerJob < ApplicationJob
    sidekiq_options queue: 'default'
  
      def perform(cron_triggered = true)
        sqs = Aws::SQS::Client.new(region: ENV['AWS_SQS_Q_REGION'],
        access_key_id: ENV['AWS_SQS_ACCESS_KEY'],
        secret_access_key: ENV['AWS_SQS_ACCESS_SECRET']
        )
  
        result = sqs.receive_message({
          queue_url: ENV['AWS_SQS_Q_URL'],
          max_number_of_messages: 10
        })
  
        # schedule 5 SQS jobs every 10 seconds
        # if cron_triggered
        #   [10, 20, 30, 40, 50].each do | num |
        #     ShopifyJobs::SqsConsumerJob.perform_in(num.seconds, false)
        #   end
        # end
        
        if result.messages.count < 1
          puts "========== No Messages Received from SQS ======"
          return
        end
  
        puts "========================== Received #{result.messages.count} message(s) ====================="
        result.messages.each do |message|
          process_message(message)
        end
        resp = sqs.delete_message_batch({
          queue_url: ENV['AWS_SQS_Q_URL'],
          entries: result.messages.map.with_index do |message, index|
            {
              id: index.to_s,
              receipt_handle: message.receipt_handle,
            }
          end
        })
        puts "========================== Deleted #{resp.successful.count} message(s) ======================="
        # SlackNotifyJob.perform_async(
        #   ":heart: SQS Consumer *Success* (#{Rails.env}) \n*messages*:\n #{resp.successful.count}",
        # )
  
        ShopifyJobs::SqsConsumerJob.perform_in(4.seconds, false)
      end
  
      def process_message (message)
        # handle messages with long payload error...... > 256KB
        # https://shopify.dev/apps/webhooks/configuration/eventbridge#large-payloads
        # handled for product jobs*
        begin
          data = JSON.parse(message.body)
          metadata = data['detail']['metadata']
          payload = data['detail']['payload']
        #   webhook_job_klass(metadata['X-Shopify-Topic']).perform_async(
        #     metadata['X-Shopify-Shop-Domain'], payload
        #   )
        if metadata['X-Shopify-Topic'] == 'orders/fulfilled'
            NetworkJobs::WebhookForwarderJob.perform_async(payload,metadata['X-Shopify-Shop-Domain'],'fulfiled')
        elsif metadata['X-Shopify-Topic'] == 'app/uninstalled'
          NetworkJobs::WebhookForwarderJob.perform_async(payload,metadata['X-Shopify-Shop-Domain'],'uninstalled')
        elsif metadata['X-Shopify-Topic'] == 'customers/create'
          NetworkJobs::WebhookForwarderJob.perform_async(payload,metadata['X-Shopify-Shop-Domain'],'customer_create')
        end            
        #Add similar for other webhooks like uninstall...

        rescue StandardError => e
          SlackNotifyJob.perform_async(
            ":rage: SQS Consumer *Error* (#{Rails.env}) \n*message*:\n #{message.inspect}",
          )
        end
      end
  
      def webhook_job_klass(topic)
        [webhook_namespace, "#{topic}_job"].compact.join('/').classify.constantize
      end
  
      def webhook_namespace
        'shopify_jobs'
      end
  
    end
  end