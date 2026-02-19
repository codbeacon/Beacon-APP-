module PricingJobs
  class EasysellUsageJob < ApplicationJob
    sidekiq_options queue: "administration"
    # If charge not available in hash
    def perform(*_args)
      # DISABLED: EasySell cross-app usage reporting. Uncomment to re-enable.
      # usage_count = TwilioLog.where(shop_id:5076).size
      # usage_count = (ENV['EASYSELL_MULTIPLIER'].to_f * usage_count).to_i
      # SlackNotifier::CLIENT.ping(
      #   text: ":heart: EasySell Usage Count (#{Rails.env}) -  #{usage_count}",
      # )
      # WelcomeMailer.easy_sell_usage_count(ENV.fetch('SUPPORT_EMAIL', 'codbeacon@gmail.com'),usage_count).deliver_later
    end
  end
end