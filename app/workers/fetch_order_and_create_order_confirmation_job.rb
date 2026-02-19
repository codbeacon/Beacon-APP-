class FetchOrderAndCreateOrderConfirmationJob < ApplicationJob
  include TwilioHelper
  sidekiq_options queue: 'critical'

  # params = ShopifyServices::OrderGetService.call(
  #   Shop.first,
  #   '5234376540458',
  #   'ahc.com'
  # )
  def perform(order_id,params, shop_id,sync=false)
    shop = Shop.find(shop_id)
    params = ShopifyServices::OrderGetService.call(
      shop,
      order_id || params['order_id'],
      params['full_url']
    )
    if !params.blank?
      if (!params['createdAt'].blank? && Date.parse(params['createdAt'])>=Date.current-1)
        if sync
          OrderConfirmationCreateJob.new.perform(params, shop.id)
        else
          OrderConfirmationCreateJob.perform_async(params, shop.id)
        end
      else
        puts "Old order received for #{shop_id}"
      end
    end
  end
end





