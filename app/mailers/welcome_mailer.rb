# require 'sendgrid-ruby'
# include SendGrid

class WelcomeMailer < ApplicationMailer
  layout 'mailer'
  def first_time(sender_mail, params)
    @shopify_domain = params[:shopify_domain]
    @name = params[:name]
    @user_email = sender_mail
    crisp_url_init(sender_mail)
    mail(to: sender_mail, subject: "Welcome! You're one step away to streamline your COD verification")
  end

  def easy_sell_usage_count(emails,usage_count)
    @usage_count = usage_count
    mail(to: emails, subject: "OTP SMS count CODBeacon")
  end

  def plan_upgrade(sender_mail, params)
    @name = params[:name]
    @owner_name = params[:owner_name]
    @shopify_domain = params[:shopify_domain]
    crisp_url_init(sender_mail)
    mail(to: sender_mail, subject: 'Thank your for your Purchase - Any Feedback?')
  end

  def request_feedback(sender_mail)
    mail(to: sender_mail, subject: 'Wish Connect - Request For Feedback')
  end

  def uninstall_feedback(sender_mail, params)
    @shopify_domain = params[:shopify_domain]
    @checkout_settings_url = "https://#{@shopify_domain}/admin/settings/checkout"
    attachments.inline["checkout.png"] = File.read("#{Rails.root}/app/assets/images/seamless-checkout.png")
    @name = params[:name]
    @user_email = sender_mail
    crisp_url_init(sender_mail)
    mail(to: sender_mail, subject: "#{params[:owner_name]} - Offer just for you!")
  end

  def feature_update(shop_id)
    shop = Shop.find(shop_id)
    @shopify_domain = shop.shopify_domain
    @name = shop.shop_owner
    @shop_name = shop.owner_name
    sender_mail = shop.owner_email
    crisp_url_init(sender_mail)
    mail(to: sender_mail, subject: "Major Product Update - Wish Connect!")
  end

  def send_csv(shop_id)
    shop = Shop.find(shop_id)
    csv = shop.order_confirmations.last_2_months.to_csv
    @shopify_domain = shop.shopify_domain
    @name = shop.shop_owner
    @shop_name = shop.owner_name
    crisp_url_init(shop.owner_email)
    attachments["orders-#{Date.today}.csv"] = { mime_type: 'text/csv', content: csv }
    mail(to: shop.owner_email, subject: "CODBeacon Export | #{Date.today}")
  end

  def format_date(date)
    date.strftime('%b %d, %l:%M %p')
  end

  def send_message_logs_csv(shop_id)
    shop = Shop.find(shop_id)
  
    abandoned_carts = shop.abandoned_carts.select('status, phone as customer_number, country_code, shopify_created_at as created_at').distinct.to_a
    pre_order_otps = shop.pre_order_otps.select('status, phone as customer_number, country_code, created_at').distinct.to_a
    order_confirmations_with_twilio_logs = shop.order_confirmations.joins(:twilio_logs).select('order_confirmations.order_id, twilio_logs.ver_type, twilio_logs.country_code, twilio_logs.customer_number, twilio_logs.created_at, twilio_logs.status').distinct.to_a
  
    # Serialize data to avoid ActiveJob SerializationError
    abandoned_carts.map! { |cart| cart.attributes }
    pre_order_otps.map! { |otp| otp.attributes }
    order_confirmations_with_twilio_logs.map! { |log| log.attributes }
  
    message_logs = abandoned_carts + pre_order_otps + order_confirmations_with_twilio_logs
  
    csv_data = CSV.generate(headers: true) do |csv|
      csv << ["Shopify Order ID", "Sent Date & Time", "Phone Number", "Country", "Status"]
      message_logs.each do |log|
        status = if log['status'] == true
          "SUCCESS (PRE-ORDER-OTP)"
        elsif log['status'] == false
          "FAILED (PRE-ORDER-OTP)"
        else
          "#{log['status']} (ABANDONED-CHECKOUT)"
        end
  
        csv << [log['order_id'], format_date(log['created_at']), log['customer_number'], log['country_code'], status]
      end
    end
  
    @shopify_domain = shop.shopify_domain
    @name = shop.shop_owner
    @shop_name = shop.owner_name
    crisp_url_init(shop.owner_email)
    attachments["orders-#{Date.today}.csv"] = { mime_type: 'text/csv', content: csv_data }
    mail(to: shop.owner_email, subject: "CODBeacon Export | #{Date.today}")
  end

  def send_whatsapp_approval_request(shop_id)
    shop = Shop.find(shop_id)
    @shopify_domain = shop.shopify_domain
    @shop_id = shop.id
    @name = shop.shop_owner
    @shop_name = shop.owner_name
    crisp_url_init(shop.owner_email)
    mail(
      to: shop.owner_email,
      cc: ENV['WHATSAPP_APPROVERS_EMAIL_LIST'],
      subject: "WhatsApp Approval Request | #{Date.today}"
    )
  end


  def send_whatsapp_approval_confirmation(shop_id)
    shop = Shop.find(shop_id)
    @shopify_domain = shop.shopify_domain
    @shop_id = shop.id
    @name = shop.shop_owner
    @shop_name = shop.owner_name
    crisp_url_init(shop.owner_email)
    mail(
      to: shop.owner_email,
      cc: ENV['WHATSAPP_APPROVERS_EMAIL_LIST'],
      subject: "Congratulations - CODBeacon WhatsApp account Approved"
    )
  end

  def send_whatsapp_rejection(shop_id)
    shop = Shop.find(shop_id)
    @shopify_domain = shop.shopify_domain
    @shop_id = shop.id
    @name = shop.shop_owner
    @shop_name = shop.owner_name
    crisp_url_init(shop.owner_email)
    mail(
      to: shop.owner_email,
      bcc: ENV['WHATSAPP_APPROVERS_EMAIL_LIST'],
      subject: "Important - CODBeacon WhatsApp account could not be approved "
    )
  end


  def lock_shop(shop_id)
    shop = Shop.find(shop_id)
    @shopify_domain = shop.shopify_domain
    @name = shop.shop_owner
    crisp_url_init(shop.owner_email)
    mail(to: shop.owner_email, subject: "CODBeacon Deactivated")
  end

  def lock_cod_fee_feature(shop_id)
    shop = Shop.find(shop_id)
    @shopify_domain = shop.shopify_domain
    @name = shop.shop_owner
    crisp_url_init(shop.owner_email)
    mail(to: shop.owner_email, subject: "COD fee Deactivated")
  end

  def will_lock_cod_fee_feature(shop_id)
    shop = Shop.find(shop_id)
    @shopify_domain = shop.shopify_domain
    @name = shop.shop_owner
    crisp_url_init(shop.owner_email)
    mail(to: shop.owner_email, subject: "Action required - COD fee will be Deactivated Soon")
  end

  def lock_shop_capped_amount_exceeded(shop_id)
    shop = Shop.find(shop_id)
    @shopify_domain = shop.shopify_domain
    @name = shop.shop_owner
    crisp_url_init(shop.owner_email)
    mail(to: shop.owner_email, subject: "COD Order Verification Deactivated")
  end


  private
  def crisp_url_init(sender_mail)
    token = Digest::MD5.hexdigest(@shopify_domain)
    @crisp_url="https://go.crisp.chat/chat/embed/?website_id=#{ENV['CRISP_WEBSITE_ID']}&user_email=#{sender_mail}&user_nickname=#{@name}&token_id=#{token}"
  end
end

# WelcomeMailer.plan_upgrade(@shop.owner_email, {name: @shop.shop_owner, shopify_domain: @shop.shopify_domain, owner_name: @shop.owner_name}).deliver_now
