# if not Rails.env.development?
#   Sentry.init do |config|
#     config.dsn = ENV['SENTRY_RAILS_DSN']
#     config.breadcrumbs_logger = [:active_support_logger]

#     # Set tracesSampleRate to 1.0 to capture 100%
#     # of transactions for performance monitoring.
#     # We recommend adjusting this value in production
#     config.traces_sample_rate = Rails.env.production? ? 0 : 0
#     # or
#     config.traces_sampler = lambda do |context|
#       true
#     end
#     config.environment = 'production'
#   end
# end
