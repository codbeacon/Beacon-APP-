module NetworkJobs
  class AbandonedCartScheduleJob < ApplicationJob  
    
    # NetworkJobs::AbandonedCartScheduleJob.perform_async

    def clean_phone_number(phone, country_code)
      if !phone.blank?
        phone = phone.tr('^0-9', '').sub!(/^0*/, '')
      end
      phone = Phonelib.parse(phone, country_code).to_s
      if !country_code.blank? && country_code.downcase=== 'ae'
        if phone.length<=9
          phone = '+971' + phone
        elsif (phone.length === 12) && (!phone.start_with? '+')
          phone= '+' + phone
        end
      end
      return phone
    rescue Exception => e
      SlackNotifyJob.perform_async(
        ":rage:  (#{Rails.env})\n *Error* Phonelib parse \n Phone: #{phone}  \n country_code: #{country_code} \n error: #{e.message}"
      )
      phone
    end

    def get_product_info(abandoned_cart)
      product_info=''
      abandoned_cart.line_items.each do |line_item|
        product_info = line_item.presentment_title + " : Qty:" + line_item.quantity.to_s + ","
      end
      if !product_info.blank?
        product_info = product_info.chop
      end
      return product_info
    end
    
    def perform
      puts 'Abandoned Cart Schedule job started'
      settings = Setting.
                          where('abandoned_cart_enabled':true).or(Setting.where('ac_whatsapp':true))
      messages = []
      success_count = 0
      settings.each do |setting|
        begin
          setting.shop.init_session
          abandoned_carts = ShopifyAPI::AbandonedCheckout.where(created_at_min:  Time.now.to_date.to_s+' 00:00:00')
          #abandoned_carts = ShopifyAPI::AbandonedCheckout.where(created_at_min:  '2023-08-10 00:00:00')

          error_count = 0
          report_text =''

          abandoned_carts.each do |abandoned_cart|
            begin
              # abandoned_cart.id and shop_id check scheduled status, if not scheduled then iterate through settings and schedule jobs...
              sms_schedules = setting.ac_sms_schedule.split(',').select { |number| number.to_i >=0 }
              whatsapp_schedules = setting.ac_whatsapp_schedule.split(',').select { |number| number.to_i >=0 }
              country_code = ''
              customer_phone = abandoned_cart&.phone
              product_info = get_product_info(abandoned_cart)
              
              name = ''
              if !abandoned_cart.customer.blank?
                name = abandoned_cart.customer && abandoned_cart.customer.first_name
              end
              if name.blank?
                name = 'Customer'
              end
              if customer_phone.blank? && !abandoned_cart.shipping_address.blank?
                customer_phone = abandoned_cart.shipping_address.phone
              end
              if  country_code.blank? && !abandoned_cart.shipping_address.blank?
                country_code = abandoned_cart.shipping_address.country_code
              end



              total_price = 0.0
              if !abandoned_cart.total_price.blank?
                total_price = abandoned_cart.total_price.to_f
              end
              
              customer_phone = clean_phone_number(customer_phone,country_code)
              ac_schedule = setting.shop.abandon_cart_schedules.find_or_initialize_by(cart_id:abandoned_cart.id)
              if (ac_schedule.id.blank?)
                ac_schedule.update(schedule_count:0, product_info: product_info)
              end
              ac_schedule.save
              not_scheduled_before = ac_schedule.is_sheduled.blank? || (!ac_schedule.is_sheduled)
              valid_input = (!customer_phone.blank?) && (!country_code.blank?)
              schedule_count = 0
              #Schedule SMS
              if (not_scheduled_before && !sms_schedules.blank? && sms_schedules.size > 0 &&  setting.abandoned_cart_enabled)
                if valid_input
                  sms_schedules.each do |sms_schedule|
                    db_abandon_cart = setting.shop.abandoned_carts.new(
                      checkout_id: abandoned_cart.id,
                      url: abandoned_cart.abandoned_checkout_url,
                      shopify_created_at: abandoned_cart.created_at,
                      phone: customer_phone,
                      country_code: country_code,
                      notif_type: 'SMS',
                      total_price: total_price,
                      name: name,
                      shop_id: setting.shop.id)
                    if db_abandon_cart.save
                      
                      #Schedule Job here...
                      ShopifyJobs::AbandonedCartJob.perform_in(sms_schedule.to_i * (1.minutes),setting.shop.id,db_abandon_cart.id)
                      ac_schedule.increment(:schedule_count)
                      success_count = success_count+1
                    end
                  end
                end 
              end
              #Schedule Whatsapp
              if (not_scheduled_before && !whatsapp_schedules.blank? && whatsapp_schedules.size > 0 &&  setting.ac_whatsapp)
                if valid_input
                  whatsapp_schedules.each do |whatsapp_schedule|
                    db_abandon_cart = setting.shop.abandoned_carts.new(
                    checkout_id: abandoned_cart.id,
                      url: abandoned_cart.abandoned_checkout_url,
                      shopify_created_at: abandoned_cart.created_at,
                      phone: customer_phone,
                      country_code: country_code,
                      notif_type: 'WHATSAPP',
                      total_price: total_price,
                      name: name,
                      shop_id: setting.shop.id)
                    if db_abandon_cart.save
                      #Schedule Job here...
                      ShopifyJobs::AbandonedCartJob.perform_in(whatsapp_schedule.to_i * (1.minutes),setting.shop.id,db_abandon_cart.id)
                      ac_schedule.increment(:schedule_count)
                      success_count = success_count+1
                    end
                  end
                end 
              end
              ac_schedule.update(is_sheduled:true)
            rescue Exception => e
              #SlackNotifyJob.perform_async(":rage:  (#{Rails.env})\n *Error* Abandoned cart \n Phone: #{customer_phone}  \n country_code: #{country_code}  \n shop: #{setting.shop.shopify_domain} \n error: #{e.message}")
              messages.push("Error -  Phone: #{customer_phone}  country_code: #{country_code}  shop: #{setting.shop.shopify_domain} error: #{e.message}")
            end
          end
        rescue Exception => e
          if !setting.shop.blank?
            messages.push("Error - shop: #{setting.shop.shopify_domain} error: #{e.message}")
          end
          #SlackNotifyJob.perform_async(":rage:  (#{Rails.env})\n *Error* Abandoned cart #{setting.shop.shopify_domain} \n error: #{e.message}")
        end
      end
      messages.push("Success count #{success_count}")
      message_text = messages.join('\n')
      # if (success_count>0)
      #   SlackNotifier::CLIENT.ping(
      #     text: "Abandoned cart job report (#{Rails.env}) -  #{message_text}",
      #   )
      # end
      puts 'Abandoned cart job completed'
    end
  end
end
