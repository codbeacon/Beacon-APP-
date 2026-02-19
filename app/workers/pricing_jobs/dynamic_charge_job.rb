module PricingJobs
  class DynamicChargeJob < ApplicationJob
    sidekiq_options queue: "administration"
    # If charge not available in hash
    DEFAULT_SMS_CHARGE = 0.02
    DEFAULT_IVR_CHARGE = 0.04
    MINIMUM_ORDER_CHARGE = 0.5
    CAPPED_AMOUNT_THRESHOLD = 50

    def perform(*_args)
      total_charge_across_shops = 0.0
      pricings = TwilioPricing.all.index_by(&:country_code)
      not_activated = Shop.includes(:order_confirmations).where(charge_id: nil).count
      success_usage_charges = []
      error_usage_charges = []
      below_threshold_shops = []
      
      Shop.joins(:setting).where(settings: { provider: [nil, ""] }).where.not(charge_id: [nil, ""]).each do |shop|
        #skip shops whose payment collected offline
        if (!ENV['OFFLINE_PAYMENTS_ID'].blank?)  && (ENV['OFFLINE_PAYMENTS_ID'].split(',').map(&:to_i).include? shop.id)
          next
        end

        sms_orders = TwilioLog.where(
          shop_id: shop.id,
          is_charged: false,
          ver_type:["SMS","Confirmation-SMS","Fulfilment-SMS"],
          status: "SUCCESS",
        )

        ivr_orders = TwilioLog.where(
          shop_id: shop.id,
          is_charged: false,
          ver_type: "IVR",
          status: "SUCCESS",
        ).where.not(
          status: "Non-COD",
        )

        whatsapp_orders = TwilioLog.where(
          shop_id: shop.id,
          is_charged: false,
          ver_type: ["WHATSAPP","WHATSAPP_FIRST_PURCHASE","WHATSAPP-CONFIRMATION"],
          status: "SUCCESS",
        )

        abandoned_orders = AbandonedCart.where(
          shop_id: shop.id,
          is_charged: nil,
          status: "SUCCESS",
          notif_type: 'SMS'
        )

        abandoned_orders_whatsapp = AbandonedCart.where(
          shop_id: shop.id,
          is_charged: nil,
          status: "SUCCESS",
          notif_type: 'WHATSAPP'
        )

        pre_orders = PreOrderOtp.where(
          shop_id: shop.id,
          is_charged: nil,
          status: true,
        )


        # If default sms charge is not equal to shop_sms_charge this means discount is given to the shop...
        sms_charge = sms_orders.reduce(0) do |sum, order|
          if pricings[order.country_code]
            price = pricings[order.country_code]["sms_price"].to_f
            if !shop.charge_multiplier.blank? && shop.charge_multiplier > 0
              price = price * shop.charge_multiplier
            elsif shop.plan.name=='Pro' 
              price = price * 0.85
            elsif shop.plan.name=='Premium'
              price = price * 0.7
            end
            if order.num_segment
              price *= order.num_segment
            end
            sum += price
          else
            puts "Wrong country code #{order.country_code}"
            SlackNotifier::CLIENT.ping(
              text: "Country code error: (#{Rails.env}) \n #{order.to_json}",
            )
            sum
          end
        end


        abandoned_charge = abandoned_orders.reduce(0) do |sum, order|
          if pricings[order.country_code]
            price = pricings[order.country_code]["sms_price"].to_f
            if !shop.charge_multiplier.blank? && shop.charge_multiplier > 0
              price = price * shop.charge_multiplier
            elsif shop.plan.name=='Pro' 
              price = price * 0.85
            elsif shop.plan.name=='Premium'
              price = price * 0.7
            end
            sum += price
          else
            puts "Wrong country code #{order.country_code}"
            SlackNotifier::CLIENT.ping(
              text: "Country code error: (#{Rails.env}) \n #{order.to_json}",
            )
            sum
          end
        end


        abandoned_charge_whatsapp = abandoned_orders_whatsapp.reduce(0) do |sum, order|
          if pricings[order.country_code]
            price = pricings[order.country_code]["whatsapp"].to_f
            if !shop.charge_multiplier.blank? && shop.charge_multiplier > 0
              price = price * shop.charge_multiplier
            elsif shop.plan.name=='Pro' 
              price = price * 0.85
            elsif shop.plan.name=='Premium'
              price = price * 0.7
            end
            sum += price
          else
            puts "Wrong country code #{order.country_code}"
            SlackNotifier::CLIENT.ping(
              text: "Country code error: (#{Rails.env}) \n #{order.to_json}",
            )
            sum
          end
        end


        pre_order_charge = pre_orders.reduce(0) do |sum, order|
          if pricings[order.country_code]
            price = pricings[order.country_code]["sms_price"].to_f
            if !shop.charge_multiplier.blank? && shop.charge_multiplier > 0
              price = price * shop.charge_multiplier
            elsif shop.plan.name=='Pro' 
              price = price * 0.85
            elsif  shop.plan.name=='Premium'
              price = price * 0.7
            end
            sum += price
          else
            puts "Wrong country code #{order.country_code}"
            SlackNotifier::CLIENT.ping(
              text: "Country code error: (#{Rails.env}) \n #{order.to_json}",
            )
            sum
          end
        end


        whatsapp_charge = whatsapp_orders.reduce(0) do |sum, order|
          puts "#{pricings[order.country_code]}"
          if pricings[order.country_code].blank?
            puts order.country_code
          end
          price = pricings[order.country_code]["whatsapp"].to_f
          if !shop.charge_multiplier.blank? && shop.charge_multiplier > 0
            price = price * shop.charge_multiplier
          elsif shop.plan.name=='Pro' 
            price = price * 0.85
          elsif shop.plan.name=='Premium' 
            price = price * 0.7 
          end
          sum += price
        end

        ivr_charge = ivr_orders.reduce(0) do |sum, _order|
          sum += 0.06
        end

        prepaid_orders = shop.order_confirmations.where(status:'COD-Prepaid').where(is_prepaid_charged:nil)
        inr_charge = 0
        prepaid_orders.each do|order|
          inr_charge = inr_charge + ((order.order_amount.to_f - shop.setting.prepaid_discount))*0.02
        end
        prepaid_charge = inr_charge/80

        total_charge = sms_charge + ivr_charge + prepaid_charge + whatsapp_charge + abandoned_charge + pre_order_charge + abandoned_charge_whatsapp

        if shop.sms_charge > 0 # this is discount percentage
          total_charge = (total_charge * (100 )) / 100
        end

        if total_charge > MINIMUM_ORDER_CHARGE
          total_charge = total_charge.round(2)
          shop.init_session
          usage_charge = ShopifyAPI::UsageCharge.new(
            recurring_application_charge_id: shop.charge_id,
            usage_charge: {
              description: "COD-King-Charges",
              price: total_charge,
            },
          )
          begin
            if usage_charge.save
              puts "shop: #{shop.id}"
              puts "price: #{usage_charge.price}"
              puts "balance_used: #{usage_charge.balance_used}"
              puts "balance_remaining: #{usage_charge.balance_remaining}"
              # if usage_charge.balance_remaining <= CAPPED_AMOUNT_THRESHOLD
              #   SlackNotifier::CLIENT.ping(
              #     text: "Balance remaining is less than 50 (#{Rails.env}) \n*shop*: #{shop.shopify_domain}",
              #   )
              #   shop.setting.update({locked: true, sms: false, ivr: false, status: false})
              #   WelcomeMailer.lock_shop_capped_amount_exceeded(shop.id).deliver_later
              # end

              sms_orders.update(is_charged: true)
              ivr_orders.update(is_charged: true)
              whatsapp_orders.update(is_charged: true)
              prepaid_orders.update(is_prepaid_charged:true)
              abandoned_orders.update(is_charged: true)
              pre_orders.update(is_charged:true)
              abandoned_orders_whatsapp.update(is_charged:true)
              success_usage_charges.push("#{shop.id} - #{shop.shopify_domain} -> #{usage_charge.price} balance_remaining: #{usage_charge.balance_remaining}")
              total_charge_across_shops =  total_charge_across_shops + usage_charge.price.to_f
              shop.update(risk_level: usage_charge.risk_level)
            else
              puts "Could not create usage charge for shop : #{shop.id}"
              error_usage_charges.push("#{shop.id} - #{shop.shopify_domain} -> #{usage_charge.price}")
            end
          rescue StandardError => e
            # shop.setting.update(locked: true)
            error_usage_charges.push("#{shop.id} - #{shop.shopify_domain} -> #{usage_charge.price} #{e.message}")
          end
        else
          below_threshold_shops.push("#{shop.id} - #{shop.shopify_domain}")
          puts "Could not create usage charge for shop : #{shop.id}"
        end
      end

      success_usage_charges_text = success_usage_charges.join("\n")
      error_usage_charges_text = error_usage_charges.join("\n")

      SlackNotifier::CLIENT.ping(
        text: "Not activated Charges (#{Rails.env}) \n*Stores Count*: #{not_activated}\nSuccess Charges:\n#{success_usage_charges_text}\nError Charges:\n#{error_usage_charges_text}",
      )

      SlackNotifier::CLIENT.ping(
        text: "Total successful charges (#{Rails.env}) #{total_charge_across_shops}",
      )

    rescue StandardError => e
      SlackNotifier::CLIENT.ping(
        text: "DynamicChargeJob Rescue Error: (#{Rails.env}) \n #{e.backtrace}",
      )
    end
  end
end
