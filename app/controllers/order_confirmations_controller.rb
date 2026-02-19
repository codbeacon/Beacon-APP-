class OrderConfirmationsController < ApiController
  include TwilioHelper
  before_action :set_shop_webhook, only: %i[]
  before_action :set_shop, only: %i[index]
  before_action :verify_webhook, only: %i[ create ]

  MAX_TRIES = 5

  # GET /order_confirmations/:id
  def show
    if params[:id]==='redirect_to_prepaid_link'
      redirect_to redirect_to_prepaid_link
      return
    end
    if !params[:digest].blank?
      resp = prepaid2(params)
      if resp.blank?
        SlackNotifyJob.perform_async(
          ":rage:  (#{Rails.env})\n  Unable to convert order to prepaid post payment - #{params}"
        )
        return
      end
      redirect_to prepaid2(params)
      return
    end
    if params[:id]==='create_prepaid_link'
      render json: {response: create_prepaid_link}
      return
    end
    order_id = params[:order_id]
    if order_id.blank? && !params[:full_url].blank?
      parsed_url = URI.parse(URI.decode(params[:full_url]))
      query_hash = Rack::Utils.parse_query(parsed_url.query)
      if !query_hash['gid'].blank?
        order_id = query_hash['gid']
      end
    end
    domain = ''
    if !params[:domain].blank?
      domain = params[:domain]
    elsif !params[:full_url].blank?
      domain = params[:full_url].gsub('https://','').gsub('http://','').split('/')[0]
    end  
    @shop = Shop.find_by(
      shopify_domain: domain
    ) 
    if @shop.blank?
      render json: {error:'Invalid shop'}
      return
    end
    if !order_id.blank?
      @order_confirmation = OrderConfirmation.find_by(order_id: order_id)
    elsif params[:checkout_token]
      @order_confirmation = @shop.order_confirmations.where(checkout_token: params[:checkout_token]).first
    elsif params[:order_url]
      order_hash_key = params[:order_url].split('/')[-1]
      @order_confirmation = @shop.order_confirmations.where("order_status_url LIKE '%#{order_hash_key}%'").first
    end
    if !@order_confirmation 
      if @shop
        if ENV['SAVE_ORDER_SYNC']=="true"
          render json: FetchOrderAndCreateOrderConfirmationJob.new.perform(order_id,JSON.parse(params.to_json).to_h,  @shop.id,true), except: %i[order_status_url persisted_otp shipping_address]
          return
        else
          FetchOrderAndCreateOrderConfirmationJob.perform_async(order_id,JSON.parse(params.to_json).to_h,  @shop.id,false)
        end
      else
        SlackNotifyJob.perform_async(
          ":rage:  (#{Rails.env})\n  *Unable to get shop for order confirmation #{params}"
        )
      end
    end
    # if !@order_confirmation
    #   # SlackNotifyJob.perform_async(
    #   #   ":rage:  (#{Rails.env})\n  *Line 47 Unable to get order for order confirmation #{params}"
    #   # )
    # end
    render json: @order_confirmation, except: %i[order_status_url persisted_otp shipping_address]
  end

  # def skip_button
  #   puts "confirm_order_manually  #{params}"
  #   @order_confirmation = OrderConfirmation.find_by(
  #     order_id: params[:order_id]
  #   )
  #   if @order_confirmation.update(status:'COD-SKIP-VERIFICATION')
  #     render json: @order_confirmation
  #   else
  #     render json: @order_confirmation.errors, status: :unprocessable_entity
  #   end
  # end

  
  def render_otp_box
    checkout_token = params[:checkout_token]
    domain = ''
    if !params[:domain].blank?
      domain = params[:domain]
    end

    orderId = ''
    if !params[:order_id].blank?
      orderId = params[:order_id]
    end

    if domain.blank? || (checkout_token.blank? && orderId.blank?)
      render json: {error:true, message:'Mandatory Params missing'}
      return
    end

    @shop = Shop.find_by(shopify_domain:domain)
    if @shop.blank?
      render json: {error:true, message:'Shop not found'}
      return
    end

    if !@shop.setting.sms
      render json: {render_otp_box: false}
      return
    end

    @order_confirmation = @shop.order_confirmations.find_by(checkout_token:checkout_token)
    if !@order_confirmation.blank? 
      render json: {render_otp_box: (@order_confirmation.is_cod_order && @order_confirmation.status == 'Pending')}
      return
    end

    if @order_confirmation.blank?
      if !orderId.blank?
        response = ShopifyServices::FastOrderByIdGetService.call(
          @shop,
          orderId
        )
        if response.blank?
          #retry logic
          render json: {render_otp_box:"-1"} 
          return
        end
        render json: response
        return
      elsif !checkout_token.blank?    
        render_otp_box = ShopifyServices::FastOrderGetService.call(
          @shop,
          checkout_token
        )
        if render_otp_box.blank?
          #retry logic
          render json: {render_otp_box:"-1"} 
          return
        end
        render json: {render_otp_box:render_otp_box}  
      end
      return
    end

    render json: {success:true}
  end

  # POST /order_confirmations or /order_confirmations.json
  def create
    NetworkJobs::WebhookForwarderJob.perform_async(JSON.parse(params.to_json).to_h,request.headers['X-Shopify-Shop-Domain'],'create')
    # if !@shop.blank?
    #   OrderConfirmationCreateJob.perform_async(JSON.parse(params.to_json).to_h, @shop.id)
    #   if !@shop.blank? && @shop.setting.abandoned_cart_enabled
    #     AbandonedCartStatusUpdateJob.perform_async(@shop.id,JSON.parse(params.to_json).to_h)
    #   end
    # end
    render json: { success: true }
  end

  def order_fulfilled
    NetworkJobs::WebhookForwarderJob.perform_async(JSON.parse(params.to_json).to_h,request.headers['X-Shopify-Shop-Domain'],'fulfiled')
    # if !@shop.blank? && (@shop.setting.enable_fulfilment_message || @shop.setting.fulfilment_whatsapp)
    #   NetworkJobs::SendFulfilmentSmsJob.perform_async(JSON.parse(params.to_json).to_h, @shop.id)
    # end
    render json: { success: true }
  end

  def create_order
    # Get the order ID
    # Check if it exists on DB
    # If not exist post it through worker
    # Save it in DB
    OrderConfirmationCreateJob.perform_async(JSON.parse(params.to_json).to_h, @shop.id)
    render json: { success: true }
  end

  def confirm_order_manually
    puts "confirm_order_manually  #{params}"
    @order_confirmation = OrderConfirmation.find_by(
      order_id: params[:orderId]
    )
    if @order_confirmation.update(status:'COD-Manual-Verified')
      ShopifyJobs::OrderPostJob.perform_async(@order_confirmation.shop.id, @order_confirmation.id)
      if @order_confirmation.shop.setting.confirmation_sms_enabled || @order_confirmation.shop.setting.confirmation_whatsapp
        NetworkJobs::SendConfirmationSmsJob.perform_async(@order_confirmation.shop.id,@order_confirmation.id)
      end
    end
    if @order_confirmation
        render json: @order_confirmation
    else
        render json: @order_confirmation.errors, status: :unprocessable_entity
    end
  end

  def resend_message
    puts "resend_message  #{params}"
    resp = NetworkServices::ResendOtpService.call(params[:orderId])
    if resp
      render json: @order_confirmation
    else
      render json: 'Error in sending message, check max limit', status: :unprocessable_entity
    end
  end

  def pre_order_otp
    @shop = Shop.find_by(
      shopify_domain: params['shop']
    )
    puts "pre_order_otp call  #{params}"
    render json: NetworkServices::SendPreOrderOtpService.call(@shop.id, params)
  end 

  def pre_order_otp_verify
    @shop = Shop.find_by(
      shopify_domain: params['shop']
    )
    puts "pre_order_otp_verify call  #{params}"
    render json: NetworkServices::VerifyPreOrderOtpService.call(@shop.id, params)
  end 


  def initiate_s3_backup
    if params['clientToken']!=ENV['EASY_SELL_AUTH_TOKEN']
      render json: {status: 'Error', message:'Unauthorized access'}
      return  
    end

    s3_url = params['s3Url']
    job_id = NetworkJobs::AwsDumpCopyJob.perform_async(s3_url)    

    render json: {success: "Initiated #{job_id}"}
  end 


  def review_whatsapp
    if params['clientToken']!=ENV['EASY_SELL_AUTH_TOKEN']
      render json: {status: 'Error', message:'Unauthorized access'}
      return  
    end

    @shop = Shop.find_by(
      shopify_domain: params['shopifyDomain']
    )
    if @shop.blank?
      render json: {message: "No Shop found with supplied shopifyDomain:#{params['shopifyDomain']}"}  
      return
    end
    puts " review_whatsapp call #{params}"
    @shop.setting.update(whatsapp_approval_status: params['approvalStatus'])
    render json: {approvalStatus: @shop.setting.whatsapp_approval_status}
  end 


  def pending_whatsapp
    if params['clientToken']!=ENV['EASY_SELL_AUTH_TOKEN']
      render json: {status: 'Error', message:'Unauthorized access'}
      return  
    end
    response = []
    settings = Setting.where(whatsapp_approval_status: 'requested')
    if settings.count > 0
      settings.each do |setting| 
        response.push(setting.shop.shopify_domain)
      end
    end
    render json: {approvalStatus: response}
  end 

  def refresh_payment_customization

    if params['clientToken']!=ENV['EASY_SELL_AUTH_TOKEN']
      render json: {status: 'Error', message:'Unauthorized access'}
      return  
    end

    @shop = Shop.find_by(
      id: params['shop_id']
    )
    if @shop.blank?
      render json: {message: "No Shop found with supplied id:#{params['shop_id']}"}  
      return
    end
    puts " refresh_payment_customization call  #{params}"
    payment_id = ShopifyServices::PaymentCustomizationService.call(@shop , '')
    delivery_id = ShopifyServices::DeliveryCustomizationService.call(@shop)
    render json: {id: [payment_id,delivery_id]}
  end 


  def restart_web_dynos
    if params['clientToken']==ENV['EASY_SELL_AUTH_TOKEN']
      SidekiqJobs::RestartAppJob.perform_later
      render text: 'Restart triggered'
    else
      render text: 'You are not allowed to restart the dynos'
    end
  end

  def easysell_send_otp
    puts "easysell_send_otp call  #{params}"
    if params['phone'].blank? || params['store'].blank?  || params['countryCode'].blank?  || params['otp'].blank? || params['clientToken'].blank?
      render json: {status: 'Error', message:'Mandatory params are missing'}
      return  
    end

    if params['clientToken']!=ENV['EASY_SELL_AUTH_TOKEN']
      render json: {status: 'Error', message:'Unauthorized access'}
      return  
    end

    NetworkJobs::EasysellSendSmsJob.perform_async(params['phone'],params['store'],params['countryCode'],params['otp'])
    render json: {status: 'Submitted'}
  end 

  def easysell_send_confirmation_sms
    puts "easysell_send_confirmation call  #{params}"
    if params['phone'].blank? || params['store'].blank?  || params['countryCode'].blank?  || params['clientToken'].blank?
      render json: {status: 'Error', message:'Mandatory params are missing'}
      return  
    end

    if params['clientToken']!=ENV['EASY_SELL_AUTH_TOKEN']
      render json: {status: 'Error', message:'Unauthorized access'}
      return  
    end
    NetworkJobs::EasysellSendConfirmationSmsJob.perform_async(params['phone'],params['store'],params['countryCode'],params['orderNumber'],params['orderUrl'])
    render json: {status: 'Submitted'}

  end


  def easysell_send_ac_sms
    puts "easysell_send_ac call  #{params}"
    if params['phone'].blank? || params['store'].blank?  || params['countryCode'].blank?  || params['url'].blank?   || params['clientToken'].blank?
      render json: {status: 'Error', message:'Mandatory params are missing'}
      return  
    end

    if params['clientToken']!=ENV['EASY_SELL_AUTH_TOKEN']
      render json: {status: 'Error', message:'Unauthorized access'}
      return  
    end

    NetworkJobs::EasysellSendAcSmsJob.perform_async(params['phone'],params['store'],params['countryCode'],params['url'])
    render json: {status: 'Submitted'}

  end


  def confirm
    puts "confirm call  #{params}"
    @order_confirmation = OrderConfirmation.find_by(
      order_id: params[:order_id],
      persisted_otp: params[:otp]
    )
    if !@order_confirmation.blank? && @order_confirmation.status!='COD-Auto-Cancelled' && @order_confirmation.status!='COD-Cancelled' && @order_confirmation.status!='COD-Auto-Deleted'
      if @order_confirmation.update(status: 'COD-Verified', confirmed_at: Time.new)
        ShopifyJobs::OrderPostJob.perform_async(
          @order_confirmation.shop.id,
          @order_confirmation.id
        )
        if @order_confirmation.shop.setting.confirmation_sms_enabled || @order_confirmation.shop.setting.confirmation_whatsapp
          NetworkJobs::SendConfirmationSmsJob.perform_async(@order_confirmation.shop.id,@order_confirmation.id)
        end
        render json: @order_confirmation
      else
        render json: @order_confirmation.errors, status: :unprocessable_entity
      end
    else
      render json: { error: 'Invalid OTP or order is already cancelled, consider placing the order again. Thanks.' }, status: :unprocessable_entity
    end
  end


  def redirect_payment_link
    @shop = Shop.find_by(shopify_domain: params[:domain])
    if !@shop.blank? && @shop.setting.prepaid_enabled==true
      @order_confirmation = OrderConfirmation.find(params[:id])
      if !@order_confirmation.blank?
        if @shop.setting.payment_provider=='PHONEPE'
          redirect_to NetworkServices::PhonepeLinkService.call(@shop,@order_confirmation)      
        else
          redirect_to NetworkServices::RazorpayLinkService.call(@shop,@order_confirmation)    
        end
      end
    end
  end

  def redirect_to_prepaid_link
    @order_confirmation = OrderConfirmation.find_by(digest:params[:digest])
    @shop = @order_confirmation.shop
    if !@order_confirmation.blank? && @shop.setting.payment_provider=='PHONEPE'
      redirect_to NetworkServices::PhonepeLinkService.call(@shop,@order_confirmation)  
      return
    end
    if @order_confirmation.prepaid_link.blank?
      redirect_to NetworkServices::RazorpayLinkService.call(@shop,@order_confirmation)
      return
    else
      redirect_to @order_confirmation.prepaid_link
      return
    end
    redirect_to @order_confirmation.prepaid_link
    return
  end

  def create_prepaid_link
    @shop = Shop.find_by(
      shopify_domain: params[:domain]
    )
    if params[:order_id]
      @order_confirmation = OrderConfirmation.find_by(order_id: params[:order_id])
    end

    if params[:checkout_token]
      @order_confirmation = OrderConfirmation.find_by(checkout_token: params[:checkout_token])
    end

    if @order_confirmation.blank?
      return
    end

    if !@order_confirmation.is_cod_order
      render json: {message: 'Non COD order' }
      return
    end

    if !@order_confirmation.blank? && @shop.setting.payment_provider=='PHONEPE'
      prepaid_link = NetworkServices::PhonepeLinkService.call(@shop,@order_confirmation)  
      render json: {response: prepaid_link}
      return
    end

    if @order_confirmation.prepaid_link.blank?
        prepaid_link = NetworkServices::RazorpayLinkService.call(@shop,@order_confirmation)
        render json: {response: prepaid_link}
        return
    else
        render json: {response: @order_confirmation.prepaid_link}
        return
    end
  end

  def cancel
    puts "cancel call  #{params}"
    @order_confirmation = OrderConfirmation.find_by(
      order_id: params[:order_id],
      persisted_otp: params[:otp]
    )
    if @order_confirmation
      if @order_confirmation.update(status: 'COD-Cancelled', confirmed_at: Time.new)
        ShopifyJobs::OrderPostJob.perform_async(
          @order_confirmation.shop.id,
          @order_confirmation.id
        )
        render json: @order_confirmation
      else
        render json: @order_confirmation.errors, status: :unprocessable_entity
      end
    else
      render json: { error: I18n.t('script.invalid_otp') }, status: :unprocessable_entity
    end
  end

  def update_ph_and_send_otp
    puts "update_ph_and_send_otp #{params}"
    if params[:customer_number].blank? || params[:customer_number].length < 8
      render json: 'Invalid Phone number - Length should be more than 8 characters', status: :unprocessable_entity
      return
    end
    @order_confirmation = OrderConfirmation.find_by(
      order_id: params[:order_id]
    )
    @shop = @order_confirmation.shop
    phone_number = clean_phone_number(params[:customer_number], @order_confirmation.country_code.downcase)
    if @order_confirmation.update(customer_number: phone_number)
      call_sms_twillio(@order_confirmation)
      ShopifyJobs::TagAddJob.perform_async(@order_confirmation.id, '⚠ COD-NUMBER-UPDATED')
      render json: @order_confirmation
    else
      render json: @order_confirmation.errors, status: :unprocessable_entity
    end
  end

  def send_code_on_whatsapp
    puts "send_code_on_whatsapp #{params}"
    @order_confirmation = OrderConfirmation.find_by(
      order_id: params[:order_id]
    )
    @shop = @order_confirmation.shop
    if !@order_confirmation.blank?
      NetworkServices::WhatsappService.call(@shop,@order_confirmation)
      render json: @order_confirmation
    else
      render json: @order_confirmation.errors, status: :unprocessable_entity
    end
  end


  def prepaid2(params)
    puts params
    order_confirmation = OrderConfirmation.find_by(digest: params[:digest])
    #Ignore if redirect happened after the expiry.
    # if !order_confirmation.blank? && order_confirmation.shop.setting.payment_provider=='PHONEPE' && (Time.now - (order_confirmation.created_at+ (order_confirmation.shop.setting.prepaid_expiry*60)))>0
    #   SlackNotifyJob.perform_async(
    #     ":rage:  (#{Rails.env})\n  *Error* Expired prepaid link clicked order_id #{order_confirmation.order_id}"
    #   )
    #   return order_confirmation.order_status_url
    # end

    if !order_confirmation.blank?   
      if !order_confirmation.draft_order_id.blank? #Already converted...
        return OrderConfirmation.find_by(order_id: order_confirmation.draft_order_id).order_status_url
        
      else
        if order_confirmation.shop.setting.payment_provider=='PHONEPE' #If Phonepe then double check the payment Status
          if NetworkServices::PhonepeStatusService.call(order_confirmation.shop,order_confirmation)==true
            return ShopifyServices::PrepaidOrderService.call(order_confirmation.shop, order_confirmation.id)
          else
            return NetworkServices::PhonepeLinkService.call(order_confirmation.shop, order_confirmation,false)
          end
        else
          return ShopifyServices::PrepaidOrderService.call(order_confirmation.shop, order_confirmation.id)
        end
      end
    end
  end

  def prepaid(params)
    puts params
    order_confirmation = OrderConfirmation.find_by(digest: params[:digest])
    #Ignore if redirect happened after the expiry.
    # if !order_confirmation.blank? && order_confirmation.shop.setting.payment_provider=='PHONEPE' && (Time.now - (order_confirmation.created_at+ (order_confirmation.shop.setting.prepaid_expiry*60)))>0
    #   SlackNotifyJob.perform_async(
    #     ":rage:  (#{Rails.env})\n  *Error* Expired prepaid link clicked order_id #{order_confirmation.order_id}"
    #   )
    #   return order_confirmation.order_status_url
    # end

    if !order_confirmation.blank?   
      if !order_confirmation.draft_order_id.blank? #Already converted...
        redirect_to OrderConfirmation.find_by(order_id: order_confirmation.draft_order_id).order_status_url
        return   
      else
        if order_confirmation.shop.setting.payment_provider=='PHONEPE' #If Phonepe then double check the payment Status
          if NetworkServices::PhonepeStatusService.call(order_confirmation.shop,order_confirmation)
            redirect_to ShopifyServices::PrepaidOrderService.call(order_confirmation.shop, order_confirmation.id)
            return
          else
            redirect_to order_confirmation.order_status_url
            return
          end
        else
          redirect_to ShopifyServices::PrepaidOrderService.call(order_confirmation.shop, order_confirmation.id)
          return
        end
      end
    end
  end

  def call_sms_twillio(order_confirmation)
    NetworkJobs::SendSmsJob.perform_async(
      order_confirmation.shop.id,
      order_confirmation.id
    )
  end

  def call_ivr_twillio(order_confirmation, shop)
    if !order_confirmation.customer_number.blank? && order_confirmation.notif_count < MAX_TRIES
      request = build_twiml(
        shop.primary_locale&.to_sym,
        shop.setting.ivr_introduction,
        shop.setting.ivr_confirm_message,
        shop.setting.ivr_cancel_message,
        '/twillio/ivr_webhook'
      )
      resp = TwilioServices::IvrCallService.call({
                                                   from: ENV['TWILIO_PHONE_NUMBER'],
                                                   to: order_confirmation.customer_number,
                                                   twiml: request
                                                 })
      order_confirmation.update(ivr_sid: resp.sid)
      order_confirmation.increment!(:notif_count)
      TwilioLog.create(
        sid: resp.sid,
        ver_type: 'IVR',
        country_code: order_confirmation.country_code,
        customer_number: order_confirmation.customer_number,
        status: resp.sid ? 'SUCCESS' : resp.error,
        order_confirmation: order_confirmation,
        shop: shop
      )
    else
      SlackNotifyJob.perform_async(
        ":rage:  (#{Rails.env})\n  *Error* Order reached max tries order_id #{order_confirmation.order_id}"
      )
    end
  end

  def post_shipping_address
    if params['customerId'].blank?
      render json: {response: 'Required params missing - Customer ID'}
    end
    customer_id = params['customerId']
    customer = Customer.find(customer_id)
    if customer.blank?
      render json: {response: 'Invalid Customer ID'}
    end

    shipping_address = params['shippingAdrress']
    if shipping_address.blank?
      render json: {response: 'Required params missing - Shipping Address'}
      return
    end
    id_array = []
    shipping_address.each do |address|
      id = address['id']
      address.permit!
      if id.blank?
      # Create a new record in customer_addresses table
        new_customer = customer.customer_addresses.create(address)
        id_array.push(new_customer.id)
      else
      # Update the record in customer_addresses table
      shipping_address = customer.customer_addresses.find_by(id: id)
      if shipping_address.blank?
        # invalid address id, do nothing
        next
      end
      
      shipping_address.update(address)
      id_array.push(shipping_address.id)
      end
    end
    # customer.customer_addresses.where.not(id: shipping_address.map{|address| address['id']}).destroy_all
    if customer && id_array.count>0
      missing_addresses = customer.customer_addresses.where.not(id: id_array)
      if !missing_addresses.blank?
        missing_addresses.destroy_all
      end
    end
    render json: {response: 'Shipping Address updated successfully'}
  end
  

  private

  # Use callbacks to share common setup or constraints between actions.
  def set_order_confirmation
    @order_confirmation = OrderConfirmation.find_by(order_id: params[:id])
  end

  # Only allow a list of trusted parameters through.
  def order_confirmation_params
    params.require(:order_confirmation).permit(:order_id, :order_amount, :customer_name, :customer_number)
  end

  def get_phone_from_shipping
    phone_number = clean_phone_number(
      params['shipping_address']['phone'],
      params['shipping_address']['country_code'].downcase
    )
  rescue StandardError => e
    phone_number = ''
  end

  def set_shop
    @shop = Shop.find_by(
      shopify_domain: request.headers['X-Shopify-Shop-Domain']
    )
  end

  def set_shop_webhook
    @shop = Shop.find_by(
      shopify_domain: request.headers['X-Shopify-Shop-Domain']
    )
  end

  def verify_webhook
    calculated_hmac = Base64.strict_encode64(
      OpenSSL::HMAC.digest('sha256', ENV['SHOPIFY_API_SECRET'], request.raw_post)
    )
    verified = ActiveSupport::SecurityUtils.secure_compare(
      calculated_hmac, request.headers['HTTP_X_SHOPIFY_HMAC_SHA256']
    )
    raise 'Not Authorized to perform this action' unless verified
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
end
