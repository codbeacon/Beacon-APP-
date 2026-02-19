require 'sidekiq/web'
require 'sidekiq/cron/web'

Sidekiq::Web.use Rack::Auth::Basic do |username, password|
  username == ENV['ADMIN_USER'] && password == ENV['ADMIN_PASS']
end

Rails.application.routes.draw do
  resources :locks
  resources :persisted_settings
  mount LetterOpenerWeb::Engine, at: '/letter_opener' if Rails.env.development?

  mount Sidekiq::Web => '/sidekiq'

  # Serve websocket cable requests in-process
  # mount ActionCable.server => '/cable'

  # view cache
  if ENV['MOUNT_RAILS_WEB_CACHE'] == 'true'
    mount RailsWebCache::Engine => '/rails_web_cache'
  end

  # Administrate routes.
  namespace :admin do
    resources :shops ,  except: [:destroy]
    resources :settings ,  except: [:destroy]
    resources :plans,  except: [:destroy]
    resources :order_confirmations,  except: [:destroy]
    resources :pre_order_otps,  except: [:destroy]
    resources :twilio_pricings,  except: [:destroy]
    resources :headers,  except: [:destroy]
    resources :uninstalled_shops,  except: [:destroy]
    resources :provinces
    resources :customers,  except: [:destroy]
    resources :customer_addresses,  except: [:destroy]
    resources :customer_shop_mappings,  except: [:destroy]
    resources :branded_whatsapp_templates,  except: [:destroy]
    resources :abandoned_carts,  except: [:destroy]
    resources :abandon_cart_schedules,  except: [:destroy]
    root to: 'shops#index'
  end

  # Shopify Authenticated routes
  resources :settings, only: [:create] do
    collection do
      post :test_otp
      post :test_ivr
      post :create_prepaid
      post :export
      post :export_message_logs_csv
      post :get_sms_share_token
      post :save_branded_whatsapp_template
      get :test_order
      get :provinces
      get :branded_whatsapp_templates
      get :payment_methods
      post :send_whatsapp_approval_request
      get :setting
      get :get_published_checkout_profile

    end
  end


  resources :headers, only: [:create] do
    collection do
    end
  end

  resources :plans do
    collection do
      post :upgrade
      post :cancel
      post :usage_charge
      post :update_capped_amount
      get :opted_plan
    end
  end
  resources :twilio_logs, only: [:index]
  resources :jobs, only: [] do
    collection do
      post :status
    end
  end

  # Message Logs route
  # Custom route for fetching Twilio logs by slug called '/message_logs'
  get '/twilio_logs/message_logs/', to: 'twilio_logs#message_logs'

  # Public routes
  
  resources :script, only: [:index, :show, :create_prepaid_link] do
    collection do
      get :settings
      post :delete_data
      get :translations
    end
  end
  resources :pricing, only: [:index] do
    collection do
      get :shopify_order_data
    end
  end
  get '/script_react-*.js.map', to: 'script#source_map'

  resources :order_confirmations do
    collection do
      post :confirm
      post :cancel
      post :update_ph_and_send_otp
      post :confirm_order_manually
      post :resend_message
      post :send_code_on_whatsapp
      post :pre_order_otp
      post :easysell_send_otp
      post :easysell_send_confirmation_sms
      post :easysell_send_ac_sms
      post :pre_order_otp_verify
      post :refresh_payment_customization
      post :restart_web_dynos
      post :order_fulfilled
      get :prepaid
      get :create_prepaid_link
      get :redirect_to_prepaid_link
      post :review_whatsapp
      post :pending_whatsapp
      get :render_otp_box
      get :redirect_payment_link
      post :initiate_s3_backup
      post :post_shipping_address
      # post :skip_button
    end
  end

  get '/order/verify', to: 'order_verify#index'
  get '/order/prepaid', to: 'order_prepaid#index'
  post '/orders/bulk-verify', to: 'settings#bulk_verify'


  resources :twillio do
    collection do
      post :ivr_webhook
      post :test_ivr_webhook
    end
  end

  # Default shopify required routes
  root to: 'home#index'
  get '/orders/bulk-verify', to: 'home#index'
  mount ShopifyApp::Engine, at: '/'
  # For details on the DSL available within this file, see https://guides.rubyonrails.org/routing.html
end
