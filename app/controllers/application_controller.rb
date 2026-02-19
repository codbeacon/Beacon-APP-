class ApplicationController < ActionController::Base
  protect_from_forgery with: :null_session
  include Pagy::Backend
  # before_action :set_sentry_context
  before_action :set_locale

  def check_scope_and_reauth
    shop_remote_scope = ShopifyAPI::AccessScope.find(:all).map(&:handle).sort
    app_scope = ShopifyApp.configuration.scope.split(', ').sort
    if shop_remote_scope != app_scope
      set_esdk_headers
      session['omniauth.state'] = "12345"
      url = "https://#{@shop.shopify_domain}/admin/oauth/authorize"
      request_params = []
      request_params << "client_id=#{ENV['SHOPIFY_API_KEY']}"
      request_params << "scope=#{app_scope.join(', ')}"
      request_params << "redirect_uri=https://#{ENV['APP_HOST']}/auth/shopify/callback"
      request_params << "state=12345"
      @scope_refresh_url = "#{url}?#{request_params.join('&')}"
    end
  end

  private

    def set_locale
      locales = request.env['HTTP_ACCEPT_LANGUAGE'] || ""
      locale = locales.scan(/[a-z]{2}(?=\;)/).find do |locale|
        I18n.available_locales.include?(locale.to_sym)
      end
      I18n.locale = locale&.to_sym || I18n.default_locale
    end

    def set_shop
      @shop = Shop.cacher.find_by(shopify_domain: current_shopify_domain)
    end

    def get_domain
      # current_shopify_domain in admin dashboard
      if defined?(current_shopify_domain) &&
         !current_shopify_domain.blank? &&
         !current_shopify_domain.nil?
            current_shopify_domain
      else
        # shop in redirect && domain in first script tag call.
        params[:shop] || params[:domain]
      end
    end

    # def set_sentry_context
    #   if not Rails.env.development?
    #     Sentry.configure_scope do |scope|
    #       scope.set_extras('shop.domain' => get_domain)
    #       scope.set_extras('request.url' => request.url)
    #       scope.set_extras('request.params' => params.to_unsafe_h)
    #     end
    #     Sentry.set_user(
    #       id: get_domain,
    #     )
    #   end
    # end
end
