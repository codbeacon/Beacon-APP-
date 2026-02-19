module NetworkServices
  class VerifyPreOrderOtpService < ApplicationService
    # params = {"country_code"=>"IN", "phone"=>"919130751989", "otp"=>"3369", "ip_address"=>"10.1.1.14", "device_id"=>"abjdsjdhs"}
    # NetworkServices::VerifyPreOrderOtpService.call(Shop.last.id, params)

    def verify
      pastOtps = PreOrderOtp.where(device_id: @params['device_id'])
      .where(phone: @params['phone'])
      .where(
        "created_at >= ?", 30.minutes.ago, #expiry time
      ).order("pre_order_otps.created_at DESC")
      if !pastOtps.blank?
        return pastOtps.first.otp == @params['otp']
      end
      if !@params['phone'].strip.starts_with?('+')
        pastOtps = PreOrderOtp.where(device_id: @params['device_id'])
        .where(phone: "+"+@params['phone'])
        .where(
          "created_at >= ?", 30.minutes.ago, #expiry time
        ).order("pre_order_otps.created_at DESC")
        if !pastOtps.blank?
          return pastOtps.first.otp == @params['otp']
        end
      end
      return false
    end 

    def initialize(shop_id, params)
      @shop = Shop.find(shop_id)
      @params = params
    end

    def call
      isVerified = verify
      if isVerified && @shop.setting.is_prefilled_address_enabled
        phone = @params['phone']
        if !phone.strip.starts_with?('+')
          phone = "+#{phone}"
        end
        customers = Customer.where(phone:phone)
        if customers.count > 0
          customer = customers.first
          customer_addresses =  customer.customer_addresses
          return {'verification': isVerified, 'status':'success', email:customer.email, customerId: customer.id,  shippingAdrress: customer_addresses }    
        else
          return  {'verification': isVerified, 'status':'success', shippingAdrress: [] }    
        end
      else
        return {'verification': isVerified, 'status':'success'}  
      end
    end
  end
end
