ShopifyApp.configure do |config|
  config.application_name = 'CODBeacon'
  config.old_secret = ''
  scopes = %w[
    read_checkouts
    read_orders
    read_order_edits
    read_products
    read_script_tags
    unauthenticated_read_checkouts
    unauthenticated_write_checkouts
    write_checkouts
    write_orders
    write_order_edits
    write_products
    write_script_tags
    read_draft_orders
    write_draft_orders
    read_customers
    read_content
    write_content
    read_payment_customizations
    write_payment_customizations
    read_translations
    read_delivery_customizations
    write_delivery_customizations
  ]
  if Rails.env.production?
    scopes = scopes.push('read_all_orders')
  end
  config.scope = scopes.join(', ')

  # Consult this page for more scope options:
  # https://help.shopify.com/en/api/getting-started/authentication/oauth/scopes
  config.embedded_app = true
  config.after_authenticate_job = false
  config.api_version = '2026-01'
  config.shop_session_repository = 'Shop'
  config.allow_jwt_authentication = true
  config.allow_cookie_authentication = false
  config.scripttags = [{
    event: 'onload',
    display_scope: 'order_status',
    cache: Rails.env.production?,
    src: ->(_domain) { "https://#{ENV['APP_HOST']}/script.js" }
  }]
  config.webhooks = [{
    topic: 'app/uninstalled',
    address: "https://#{ENV['APP_HOST']}/webhooks/app_uninstalled",
    format: 'json'
  },
  {
    topic: 'orders/create',
    address: "https://#{ENV['APP_HOST']}/webhooks/orders_create",
    format: 'json'
  },
  {
    topic: 'customers/create',
    address: "https://#{ENV['APP_HOST']}/webhooks/customers_create",
    format: 'json'
  }
]
  config.api_key = ENV['SHOPIFY_API_KEY']
  config.secret = ENV['SHOPIFY_API_SECRET']
  if defined? Rails::Server
    raise('Missing SHOPIFY_API_KEY. See https://github.com/Shopify/shopify_app#api-keys') unless config.api_key
    raise('Missing SHOPIFY_API_SECRET. See https://github.com/Shopify/shopify_app#api-keys') unless config.secret
  end
end
ShopifyAPI::Base.api_version = '2026-01'

# ShopifyApp::Utils.fetch_known_api_versions                        # Uncomment to fetch known api versions from shopify servers on boot
# ShopifyAPI::ApiVersion.version_lookup_mode = :raise_on_unknown    # Uncomment to raise an error if attempting to use an api version that was not previously known
