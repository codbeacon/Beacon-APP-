class PlansController < AuthenticatedController
  before_action :set_shop

  def upgrade
    plan = Plan.find_by(name: params['name'])

    unless plan
      render json: { error: "Plan '#{params['name']}' not found" }, status: :not_found
      return
    end

    # Initialize Shopify session before making API calls
    @shop.init_session

    app_slug = ENV.fetch('SHOPIFY_APP_SLUG', 'codbeacon')
    return_url = "https://#{@shop.shopify_domain}/admin/apps/#{app_slug}?plan_id=#{plan.id}&qTab=onboarding"

    recurring_charge = ShopifyAPI::RecurringApplicationCharge.new(
      name: plan.name,
      price: plan.price,
      return_url: return_url,
      test: Rails.env.development?,
      trial_days: 0,
    )
    
    usa_pricing = TwilioPricing.find_by(country_code: 'US')
    usa_price = usa_pricing&.sms_price.to_f || 0.01
    capped_amt = 300
    recurring_charge.capped_amount = capped_amt
    recurring_charge.terms = "Dont worry - We wont charge anything for test SMS and charge for the number of SMS sent. For e.g if you are sending 100 SMS in United states, we will only charge $#{usa_price * 100} . SMS charges vary country to country. Please check latest SMS pricing on https://#{ENV['APP_HOST']}/pricing. You can also reach out to us for custom SMS provider integration or bulk pricing."
    
    if recurring_charge.save
      begin
        client = Slack::Notifier.new ENV['SLACK_WEBHOOK']
        client.ping(
          text: "*Charge Initiated* \n Store: #{@shop.primary_domain.presence || @shop.shopify_domain} \n Plan: #{plan.name} \n Amount: #{plan.price} \n Capped Amount: #{capped_amt} ",
          channel: ENV['SLACK_INSTALLS_CHANNEL']
        )
      rescue => e
        Rails.logger.warn "Slack notification failed: #{e.message}"
      end
      @shop.update({
        max_orders: params[:orders]
      })
      if plan.name == 'Free'
        @shop.setting.update({
          provider: '',
          provider_api_key: '',
          provider_sender_id: '',
        })
      end
      render json: {
        confirmation_url: recurring_charge.confirmation_url,
        shop: current_shopify_domain
      }
    else
      # Return error if charge creation failed
      Rails.logger.error "RecurringApplicationCharge failed: #{recurring_charge.errors.full_messages.join(', ')}"
      render json: {
        error: "Failed to create charge",
        details: recurring_charge.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  def cancel
    # add cancel checks
    recurring_application_charge = ShopifyAPI::RecurringApplicationCharge.current
    puts "recurring_application_charge.present......... : #{recurring_application_charge.present?}"
    if recurring_application_charge.present?
      recurring_application_charge.destroy
    end
    plan = Plan.find_by(name: 'Free')
    SlackNotifyJob.perform_async(
      ":rage:  Charge Cancelled (#{Rails.env})\n  Store: #{@shop.shopify_domain} \n Plan: #{@shop.plan.name}"
    )
    @shop.update(plan_id: plan.id, charge_id: '')
    @shop.setting.update(sms: false, ivr: false, status: false)
    render json: @shop.plan
  end

  def update_capped_amount
    @recurring_application_charge = ShopifyAPI::RecurringApplicationCharge.current

    if @recurring_application_charge.customize({capped_amount: params[:capped_amount]})
      render json: {
        confirmation_url: recurring_charge.update_capped_amount_url,
        shop: current_shopify_domain
      }
    else
      render json: @recurring_application_charge.errors.messages
    end
  end

  def usage_charge
    @recurring_application_charge = ShopifyAPI::RecurringApplicationCharge.current
    @usage_charges = @recurring_application_charge.usage_charges if @recurring_application_charge.try(:capped_amount)
    render json: @usage_charges
    
    # render json: @shop.usage_charges
    # payload = {"description": "Test 1", "price": 1}
    # usage_charge = ShopifyAPI::UsageCharge.new(payload)
    # usage_charge.prefix_options[:recurring_application_charge_id] = ShopifyAPI::RecurringApplicationCharge.current.id
    # usage_charge.save

    # @recurring_application_charge = ShopifyAPI::RecurringApplicationCharge.current
    # @usage_charges = @recurring_application_charge.usage_charges if @recurring_application_charge.try(:capped_amount)
  end

  # GET /plans/opted_plan
  # GET /plans/opted_plan.json
  def opted_plan
    render json: @shop.plan
  end
end