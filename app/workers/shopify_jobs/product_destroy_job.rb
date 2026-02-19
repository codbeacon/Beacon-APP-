module ShopifyJobs
  class ProductDestroyJob < ActiveJob::Base

    def perform(shop_id, product_id)
      shop = Shop.find(shop_id)
      shop.init_session
      ShopifyAPI::Product.delete(product_id)
        SlackNotifier::CLIENT.ping(
          text: ":heart: Product destroyed (#{Rails.env}) \n*Store*: #{shop.shopify_domain}",
          channel: ENV['SLACK_INSTALLS_CHANNEL']
        )
    end
  end
end
