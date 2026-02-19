class InstallJob < ActiveJob::Base

  def perform(shop_id)
    shop = Shop.find(shop_id)
    is_bl = BlackListShop.find_by(domain: shop.shopify_domain)
    if is_bl
      shop.setting.update({ locked: true, sms: false, ivr: false, status: false})
    end
    shopify_shop = ShopifyAPI::Shop.current
    client = Slack::Notifier.new ENV['SLACK_WEBHOOK']
    client.ping(
      text: ":sunglasses: App *Installed* (#{Rails.env}) \n*Store*: #{shop.primary_domain.presence || shop.shopify_domain}\n*country code* #{shop.country_code}\n*Shopify plan* #{shopify_shop.plan_name}  \n*Shop created date* #{shopify_shop.created_at} \n*Password enabled* #{shopify_shop.password_enabled}",
      channel: ENV['SLACK_INSTALLS_CHANNEL']
    )
  end
end
