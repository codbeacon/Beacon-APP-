require_relative 'boot'
require_relative '../app/middleware/redirect_middleware'



require 'rails/all'

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)



module CodConfirm
  class Application < Rails::Application
    # Initialize configuration defaults for originally generated Rails version.
    config.middleware.use RedirectMiddleware
    config.load_defaults 6.0
    # config.middleware.use I18n::JS::Middleware
    config.middleware.insert_after ActionDispatch::Static, Rack::Deflater
    config.active_job.queue_adapter = :sidekiq

    # config.assets.configure do |env|
    #   env.export_concurrent = false
    # end
    
    # Settings in config/environments/* take precedence over those specified here.
    # Application configuration can go into files in config/initializers
    # -- all .rb files in that directory are automatically loaded after loading
    # the framework and any gems in your application.
  end
end
