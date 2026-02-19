class OrderVerifyController < ApplicationController
  protect_from_forgery except: [:access_token]
  def index
    @order = OrderConfirmation.select(
      :order_number, :customer_email, :customer_name, :order_amount, :customer_number, :shop_id
    ).find_by(order_id: params[:order_id])
    @shop = Shop.select(:id, :owner_name, :currency, :shopify_domain).find(@order.shop_id)
    @setting = Setting.find_by(shop_id: @shop.id)
    @auto_verify = @setting.auto_verify
    @show_cancel_button = @setting.show_cancel_button
  end

end