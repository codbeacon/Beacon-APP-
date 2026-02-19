module NetworkServices
  class SendPrepaidMessageService < ApplicationService
    attr_reader :shop
    attr_reader :order_confirmation

    #NetworkServices::SendPrepaidMessageService.call(Shop.last,OrderConfirmation.last)

    def initialize(shop, order_confirmation)
      @shop = shop
      @order_confirmation = order_confirmation
    end

    def call
      resp = ''
      if !@order_confirmation.blank? && @shop.setting.prepaid_notif
        
        if @shop.setting.payment_provider=='PHONEPE'
          if @order_confirmation.digest.blank?
            NetworkServices::PhonepeLinkService.call(@shop,@order_confirmation)
          end
          prepaid_link =  NetworkServices::CutlyLinkService.call("https://#{ENV['APP_HOST']}/order_confirmations/redirect_to_prepaid_link/?digest=#{@order_confirmation.digest}")
          @order_confirmation.update(prepaid_link:prepaid_link)
        else
           NetworkServices::RazorpayLinkService.call(@shop,@order_confirmation)
        end
        setting = @shop.setting 
        if @shop.shopify_domain =='zenithxx.myshopify.com'
          resp = NetworkServices::WhatsappPrepaidZenithService.call(@shop,@order_confirmation)
        elsif setting.whatsapp_enabled && (ENV['WHATSAPP_COUNTRIES'].split(",").include? 'IN')
          resp = NetworkServices::WhatsappPrepaidService.call(@shop,@order_confirmation)
        else
          sender_id = ENV['MSG_91_IN_SENDER']            
          auth_key = ENV['MSG91_AUTHKEY']
          flow_id =  (setting.prepaid_discount==0) ? ENV['MSG91_PREPAID_ZERO_TEMPLATE_ID']: ENV['MSG91_PREPAID_REMINDER_TEMPLATE_ID']

          # order_discount =  @shop.setting.prepaid_discount
          # if @shop.setting.prepaid_discount_type=='PERCENTAGE'
          #   order_discount = @shop.setting.prepaid_discount * 0.01 * @order_confirmation.order_amount.to_f
          # end
          order_discount = (ShopifyServices::PrepaidOrderService.new(nil,order_confirmation.shop, order_confirmation.id).get_discount_amount)
          
          resp = SmsServices::Msg91PrepaidSmsService.call(
            { auth_key: auth_key },
            {
              flow_id: flow_id,
              sender: sender_id ,
              to: @order_confirmation.customer_number,
              discount: order_discount,
              payment_link: @order_confirmation.prepaid_link,
              store: @shop.setting.shop.owner_name
            }
          )
          TwilioLog.create(
            sid: resp.sid,
            ver_type: 'SMS',
            country_code: @order_confirmation.country_code,
            customer_number: @order_confirmation.customer_number,
            status: resp.sid ? 'SUCCESS' : resp.error,
            order_confirmation: @order_confirmation,
            shop: @shop
          )
        end
      end
    return resp;
    end
  end
end