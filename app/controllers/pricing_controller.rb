# frozen_string_literal: true

class PricingController < ApplicationController
  layout "pricing", :only => [ :index ] 
  http_basic_authenticate_with name: ENV['ADMIN_USER'], password: ENV['ADMIN_PASS'], only: :shopify_order_data

  def index
    priority_countries = ['IN', 'US','IT']
    @pricing = TwilioPricing.where(country_code: priority_countries) +
      TwilioPricing.where.not(country_code: priority_countries)
    @last_updated = @pricing.first.updated_at.strftime("%B %d, %Y")
  end

  def shopify_order_data
    begin
      if params[:email]
        shop = Shop.find_by(owner_email: params[:email])
      elsif params[:domain]
        shop = Shop.find_by(shopify_domain: params[:domain])
      end
      shop.init_session
      if params[:order_id]
        order_id = params[:order_id]
      elsif params[:order_number]
        order_id = OrderConfirmation.find_by(
          order_number: params[:order_number],
          shop_id: shop.id
        ).order_id
      end
      if order_id
        order = ShopifyAPI::Order.find(order_id)
      else
        throw 'error occured'
      end
      render json: order
    rescue StandardError => e
      return render json: {
        option_1: '?order_id=3947340529817&email=abc@gmail.com',
        option_2: '?order_id=3947340529817&domain=atindev.myshopify.com',
        option_3: '?order_number=1234&email=abc@gmail.com',
        option_4: '?order_number=1234&domain=atindev.myshopify.com'
      }
    end
  end
end
