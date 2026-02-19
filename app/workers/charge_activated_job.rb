class ChargeActivatedJob < ActiveJob::Base

  def perform(shop_id)
    shop = Shop.find(shop_id)
    shop.setting.update(locked:false)
    client = Slack::Notifier.new ENV['SLACK_WEBHOOK']
    client.ping(
      text: ":heart_eyes: *Charge Activated* (#{Rails.env}) <!channel>\n*Store*: ##{shop.primary_domain.presence || shop.shopify_domain}\n*Plan*: #{shop.plan.name}",
      channel: ENV['SLACK_INSTALLS_CHANNEL']
    )
    # if shop.plan.name=='Free' && shop.shopify_plan!='partner_test' && shop.shopify_plan!='staff'
    #   usage_charge = ShopifyAPI::UsageCharge.new(
    #     recurring_application_charge_id: shop.charge_id,
    #     usage_charge: {
    #       description: "COD-King-app-Credits",
    #       price: 0.99,
    #     })
    #     if usage_charge.save
    #       SlackNotifier::CLIENT.ping(
    #       text: ":heart_eyes: *Initial charge applied* (#{Rails.env}) <!channel>\n*Store*: #{shop.shopify_domain}",
    #     channel: ENV['SLACK_INSTALLS_CHANNEL']
    #     )
    #     end
    # end
  end
end
