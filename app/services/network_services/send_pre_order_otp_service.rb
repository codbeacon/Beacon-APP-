module NetworkServices
  class SendPreOrderOtpService < ApplicationService
    MAX_TRIES = 2 #Maximum number of permissible tries, if value is greater than this then throttle.

    # params = {"country_code"=>"IN", "phone"=>"919130751989", "otp"=>"1234", "ip_address"=>"10.1.1.14", "device_id"=>"abjdsjdhs","mode"=>'WHATSAPP'}
    # NetworkServices::SendPreOrderOtpService.call(Shop.last.id, params)

    def get_otp
      pastOtps = PreOrderOtp.where(device_id: @params['device_id'])
      .where(
        "created_at >= ?", 30.minutes.ago,
      ).order("pre_order_otps.created_at DESC")
      if !pastOtps.blank?
        return pastOtps.first.otp
      end
      Random.rand(1111...9999)
    end 


    def clean_phone_number(phone, country_code)
      if !phone.blank?
        phone = phone.tr('^0-9', '').sub!(/^0*/, '')
      end
      Phonelib.parse(phone, country_code).to_s
    rescue Exception => e
      SlackNotifyJob.perform_async(
        ":rage:  (#{Rails.env})\n *Error* Phonelib parse \n Phone: #{phone}  \n country_code: #{country_code} \n error: #{e.message}"
      )
      phone
    end

    def initialize(shop_id, params)
      @shop = Shop.find(shop_id)
      @params = params
    end

    def is_throttled(lookback_mins, allowed_tries)
       if !@params['ip_address'].blank?
        tries = PreOrderOtp
        .where(ip_address: @params['ip_address'])
        .where(
          "created_at >= ?", lookback_mins.minutes.ago,
        ).count 
        if tries > allowed_tries
          puts "Throttling for params lookback mins #{lookback_mins} allowed_tries #{allowed_tries} params #{@params}"
          return true
        end
       end
      
      tries = PreOrderOtp
        .where(device_id: @params['device_id'])
        .where(
          "created_at >= ?", lookback_mins.minutes.ago,
        ).count 

      if tries > allowed_tries
        puts "Throttling for params device ID lookback mins #{lookback_mins} allowed_tries #{allowed_tries} params #{@params}"
        return true
      end

      tries = PreOrderOtp
      .where(phone: @params['phone'])
      .where(
        "created_at >= ?", lookback_mins.minutes.ago,
      ).count 
    
      if tries > allowed_tries
        puts "Throttling for params Phone number lookback mins #{lookback_mins} allowed_tries #{allowed_tries} params #{@params}"
        return true
      end

      return false 
    end

    def call
      begin
      if is_throttled(1,3) || is_throttled(5,10) || is_throttled(1440,30)
        puts 'Greater than max tries, throttled'
        return nil
      end
      @params['otp'] = ENV['TEST_OTP'].present? ? ENV['TEST_OTP'] : get_otp
      @params['phone'] = clean_phone_number(@params['phone'], @params['country_code'])
      country_code = @params['country_code']
      sid = ''

      if ENV['TEST_OTP'].present?
        sid = 'test-bypass'
        Rails.logger.info "[TEST_OTP] Bypassing SMS dispatch. OTP: #{@params['otp']} for #{@params['phone']}"
      elsif (!@params['mode'].blank? && @params['mode']=='WHATSAPP')
        if (ENV['WHATSAPP_COUNTRIES'].split(",").include? country_code)
          sid = ''
          resp = NetworkServices::PreWhatsappService.call(@shop,@params['phone'],@params['otp'])
          sid = resp.dig('data','message_uuid')
        else
          SlackNotifyJob.perform_async(
            ":rage:  (#{Rails.env})\n  *Unable to send whatsapp as country not enabled.#{@params}"
          )
        end

      elsif !@shop.setting.provider.blank? && !@shop.setting.provider_api_key.blank?
          resp = @shop.setting.provider.constantize.call(
            @shop.setting.provider_api_key,
            @shop.setting.provider_sender_id,
            {
              to: @params['phone'],
              body: get_sms_body,
              dlt_id: @dlt_id.blank? ? @shop.setting.dlt_template_id : @dlt_id
            }
          )
        elsif (ENV['MOVIDER_COUNTRIES'].include?country_code)
          resp = SmsServices::MoviderSmsService.call(
            "#{ENV['MOVIDER_API_KEY']}:#{ENV['MOVIDER_API_SECRET']}",
            ENV['MOVIDER_SENDER_ID'],
          {
            to: @params['phone'],
            body: get_sms_body,
            dlt_id: ''
          }
          )
      elsif (ENV['MSG_91_SPECIAL_COUNTRIES'].include?country_code)
            resp = ''
            sender_id = @shop.setting.sender
            if sender_id.blank?
              case
              when ENV['WALKER_COUNTRIES'].present? && ENV['WALKER_COUNTRIES'].split(',').include?(country_code)
                sender_id = 'WALKER'
              when country_code == 'AE'
                sender_id = ENV['MSG_91_UAE_SENDER']
              when country_code == 'SA' || country_code == 'PH'
                sender_id = ENV['MSG91_SA_SENDER_ID']
              when country_code == 'IN'
                sender_id = ENV['MSG_91_IN_SENDER']
              else
                sender_id = ENV['MSG91_SENDER_ID']
              end
            end

            auth_key = ENV['MSG91_AUTHKEY']
            flow_id = ''
            if (!@shop.setting.dlt_template_id.blank?)
              flow_id = @shop.setting.dlt_template_id
            else
              flow_id = country_code=='IN'? ENV['MSG91_FLOW_ID']:ENV['MSG91_SPECIAL_FLOW_ID']
            end

            link_flow_id= country_code=='IN'? ENV['MSG91_LINK_FLOW_ID']:ENV['MSG91_SPECIAL_LINK_FLOW_ID']
            resp = SmsServices::Msg91SmsService.call(
              { auth_key: auth_key },
              {
                flow_id: flow_id,
                sender: sender_id,
                to: @params['phone'],
                otp: @params['otp'],
                store: @shop.owner_name
              }
            )
      elsif (ENV['WAVECELL_COUNTRIES'].include?country_code)
            resp = SmsServices::WavecellSmsService.call(
              ENV['WAVECELL_API_KEY'],
              ENV['WAVECELL_SENDER_ID'],
            {
              to: @params['phone'],
              body: get_sms_body,
              dlt_id: ''
            })
      elsif (ENV['VEEVOTECH_COUNTRIES'].include?country_code)
            resp = SmsServices::VeevotechSmsService.call(
            ENV['VEEVOTECH_API_KEY'],
            ENV['VEEVOTECH_SENDER_ID'],
          {
            to: @params['phone'],
            body: get_sms_body
          }
          )

      else
        if !@params['phone'].strip.starts_with?('+')
          @params['phone'] = '+' + @params['phone']
        end
        resp = TwilioServices::SendOtpService.call({
          from: ENV["TWILIO_PHONE_NUMBER"],
          to: @params['phone'],
          body: get_sms_body,
        })
        puts "twilio resp = #{resp}"
      end
      sid = @params['mode']=='WHATSAPP'? sid : resp.sid if sid.blank?
      if sid.blank?
        return {'status': 'Error', 'Notes': 'Unable to send OTP, Please check the number'}
      end


      
      PreOrderOtp.create(
      sid: sid,
      country_code: @params['country_code'],
      phone: @params['phone'],
      status: sid ? "SUCCESS" : resp.error,
      ip_address: @params['ip_address'],
      device_id: @params['device_id'],
      otp: @params['otp'],
      shop: @shop)
      {'status': 'Success', 'Notes': 'OTP send successfully', 'sid': sid}
  
    rescue Exception => e
      SlackNotifyJob.perform_async(
        ":rage:  (#{Rails.env})\n  *Error in PreOTP* #{@shop.shopify_domain}  #{@params} \n Response #{resp}"
      )
    end
  end

    private

    def get_sms_body
      body = @template
      if body.blank?
        body = @shop.setting.template
      end
      body.gsub("{{otp}}", @params['otp'].to_s).gsub("{{store_url}}", @shop.shopify_domain)
    end
  end
end
