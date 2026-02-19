class UninstallNewJob < ApplicationJob

def perform(shop_domain, params)
    shop = Shop.find_by(shopify_domain: shop_domain)

    if shop.nil?
      logger.error("#{self.class} failed: cannot find shop with domain '#{shop_domain}'")
      return
    end

    client = Slack::Notifier.new ENV['SLACK_WEBHOOK']
    
    uninstalled_shop = UninstalledShop.new(
    shop_id:shop.id,
    shop_domain: shop.shopify_domain,
    email: shop.owner_email, 
    phone: shop.owner_phone,
    shopify_created_date: shop.created_at,
    owner_name: shop.owner_name,
    country: shop.country_code,
    order_count: shop.order_confirmations.count
    )
    
    if !uninstalled_shop.save
      client.ping(
        text: ":rage: App *Uninstalled* (#{Rails.env}) \n*Store*: #{shop.primary_domain.presence || shop.shopify_domain}\nUnable to save Shop in uninstalled table",
        channel: ENV['SLACK_INSTALLS_CHANNEL']
      )  
    end
    # send mail
    WelcomeMailer.uninstall_feedback(shop.owner_email, {
      name: shop.shop_owner,
      shopify_domain: shop.shopify_domain,
      owner_name: shop.owner_name}).deliver_later
    # shop.sidekiq_jobs.destroy_all # dependent destroy not working
    # Add new table - leads to call
    shop.destroy
    # ShopifyJobs::ShopDestroyJob.set(wait:24.hours).perform_later( shop.id)
    
    client.ping(
      text: ":rage: App *Uninstalled* (#{Rails.env}) \n*Store*: #{shop.primary_domain.presence || shop.shopify_domain}\n*Plan*: #{shop.plan.name}\n*Installed Date*: #{shop.created_at}",
      channel: ENV['SLACK_INSTALLS_CHANNEL']
    )
  end
end