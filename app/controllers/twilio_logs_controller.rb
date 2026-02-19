class TwilioLogsController < AuthenticatedController
  before_action :set_shop, only: [:index, :message_logs]

  # GET /twilio_logs
  # GET /twilio_logs.json
  def index
    @order_confirmations = @shop.order_confirmations.where.not('status':'Non-COD')
    if (!params[:query].blank?) || (!params[:days].blank?)
      @order_confirmations = @order_confirmations.
      where('created_at>?',params[:days].to_i.day.ago).
      where(
        'order_number ilike :search OR customer_name ilike :search OR order_id ilike :search OR order_confirmations.status ilike :search',
        search: "%#{params[:query]}%"
      )
    end
    cod_fees_total = @order_confirmations.sum(:cod_fee)
    abandoned_cart_total_value = @shop.abandoned_carts.where(notes:'Recovered').sum(:total_price)
    abandoned_carts_recovered = @shop.abandoned_carts.where(notes:'Recovered').count


    

    confirmation_sms_count = TwilioLog.where(shop_id: @shop.id,ver_type: 'Confirmation-SMS', status:'SUCCESS').count
    fulfilment_sms_count = TwilioLog.where(shop_id: @shop.id,ver_type: 'Fulfilment-SMS', status:'SUCCESS').count
    other_sms=PreOrderOtp.where(shop_id:@shop.id, status:'SUCCESS').count + TwilioLog.where(shop_id:@shop.id, ver_type:'SMS',status:'SUCCESS').count 
    ac_count_sms=AbandonedCart.where(shop_id:@shop.id,status:'SUCCESS',notif_type:'SMS').count
    ac_count_whatsapp=AbandonedCart.where(shop_id:@shop.id,status:'SUCCESS',notif_type:'WHATSAPP').count
    whatsapp_messages = TwilioLog.where(shop_id:@shop.id,status:'SUCCESS',ver_type:'WHATSAPP').count + AbandonedCart.where(shop_id:@shop.id,status:'SUCCESS',notif_type:'WHATSAPP').count 

    total_message_count = confirmation_sms_count + fulfilment_sms_count +other_sms + ac_count_whatsapp + whatsapp_messages + ac_count_sms




    @pagy, @records = pagy(@order_confirmations.with_logs, items: 10)
    render json: {
      data: @records,
      total: @order_confirmations.with_logs.count,
      verified: @order_confirmations.with_logs.where(status: 'COD-Verified').count,
      pending: @order_confirmations.with_logs.where(status: 'Pending').count,
      cancelled: @order_confirmations.with_logs.where(status: 'COD-Auto-Cancelled').count,
      prepaid: @order_confirmations.with_logs.where(status: 'COD-Prepaid').count,
      manual: @order_confirmations.with_logs.where(status: 'COD-Manual-Verified').count,
      cod_fees_total: cod_fees_total,
      abandoned_recovered: abandoned_carts_recovered,
      abandoned_total: abandoned_cart_total_value,

      confirmation_sms_count: confirmation_sms_count,
      fulfilment_sms_count: fulfilment_sms_count,
      other_sms: other_sms,
      ac_count_sms: ac_count_sms,
      ac_count_whatsapp: ac_count_whatsapp,
      whatsapp_messages: whatsapp_messages,
      total_message_count: total_message_count,
      
      shipping_cost_total: (@order_confirmations.with_logs.where(status: 'COD-Auto-Cancelled').count)* (@shop.setting.shipping_cost) * (@shop.currency=='INR'?80.0:1.0),
      pagy: pagy_metadata(@pagy)
    }, include: :twilio_logs
  end

  # GET /twilio_logs/message_logs
  # GET /twilio_logs/message_logs.json
  def message_logs
    case params[:type]
    when "abandoned_checkout"
      abandoned_carts = @shop.abandoned_carts.select('status, phone as customer_number, country_code, shopify_created_at as created_at').distinct.to_a
      @message_logs = abandoned_carts
      @message_logs.sort_by! { |log| log[:created_at] }.reverse!
    when "pre_order_otp"
      pre_order_otps = @shop.pre_order_otps.select('status, phone as customer_number, country_code, created_at').distinct.to_a
      @message_logs = pre_order_otps
      @message_logs.sort_by! { |log| log[:created_at] }.reverse!
    when "otp"
      order_confirmations_with_twilio_logs = @shop.order_confirmations.joins(:twilio_logs).select('order_confirmations.order_id, twilio_logs.ver_type, twilio_logs.country_code, twilio_logs.customer_number, twilio_logs.created_at, twilio_logs.status').where(twilio_logs: { ver_type: 'SMS' }).distinct.to_a
      @message_logs = order_confirmations_with_twilio_logs
      @message_logs.sort_by! { |log| log[:created_at] }.reverse!
    when "conf_sms"
      order_confirmations_with_twilio_logs = @shop.order_confirmations.joins(:twilio_logs).select('order_confirmations.order_id, twilio_logs.ver_type, twilio_logs.country_code, twilio_logs.customer_number, twilio_logs.created_at, twilio_logs.status').where(twilio_logs: { ver_type: 'Confirmation-SMS' }).distinct.to_a
      @message_logs = order_confirmations_with_twilio_logs
      # Sort combined result set by created_at date in descending order
      @message_logs.sort_by! { |log| log[:created_at] }.reverse!
    when "fulfill_sms"
      order_confirmations_with_twilio_logs = @shop.order_confirmations.joins(:twilio_logs).select('order_confirmations.order_id, twilio_logs.ver_type, twilio_logs.country_code, twilio_logs.customer_number, twilio_logs.created_at, twilio_logs.status').where(twilio_logs: { ver_type: 'Fulfilment-SMS' }).distinct.to_a
      @message_logs = order_confirmations_with_twilio_logs
      @message_logs.sort_by! { |log| log[:created_at] }.reverse!
    else
      abandoned_carts = @shop.abandoned_carts.select('status, phone as customer_number, country_code, shopify_created_at as created_at').distinct.to_a
      pre_order_otps = @shop.pre_order_otps.select('status, phone as customer_number, country_code, created_at').distinct.to_a
      order_confirmations_with_twilio_logs = @shop.order_confirmations.joins(:twilio_logs).select('order_confirmations.order_id, twilio_logs.ver_type, twilio_logs.country_code, twilio_logs.customer_number, twilio_logs.created_at, twilio_logs.status').distinct.to_a
      @message_logs = abandoned_carts + pre_order_otps + order_confirmations_with_twilio_logs
  
      # Sort combined result set by created_at date in descending order
      @message_logs.sort_by! { |log| log[:created_at] }.reverse! if params[:type] == "all"
    end
  
    if params[:query].present?
      if ["abandoned_checkout", "pre_order_otp"].include?(params[:type])
        @message_logs = @message_logs.select { |log| log[:customer_number].include?(params[:query]) }
      else
        @message_logs = @message_logs.select { |log| log[:customer_number].include?(params[:query]) || log[:order_id].to_s.include?(params[:query]) }
      end
    end
  
    if params[:days].present?
      days_ago = params[:days].to_i.days.ago
      @message_logs.select! do |log|
        case params[:type]
        when "abandoned_checkout"
          log[:created_at] > days_ago
        when "pre_order_otp"
          log[:created_at] > days_ago
        else
          log[:created_at] > days_ago
        end
      end
    end
  
    total_items = @message_logs.size
  
    page = params[:page].to_i
    per_page = 10
    offset = (page - 1) * per_page
    @message_logs = @message_logs[offset, per_page]
  
    render json: {
      data: @message_logs,
      pagy: {
        page: page,
        pages: (total_items.to_f / per_page).ceil,
        items: total_items
      }
    }
  end  

end
