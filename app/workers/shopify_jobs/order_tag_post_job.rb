module ShopifyJobs
  class OrderTagPostJob < ApplicationJob
 
    def perform(shop_id, shopify_order_id,tag)
      shop = Shop.find(shop_id)
      ShopifyServices::OrderTagPostService.call(shop, shopify_order_id,tag)
    end
  end
end