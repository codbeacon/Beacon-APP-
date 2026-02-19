module SmsServices
  class TwilioSmsService < ApplicationService
    attr_reader :api_key
    attr_reader :sender_id
    attr_reader :params

    def initialize(api_key, sender_id, params)
      @api_key = api_key.split(':')
      @sender_id = sender_id
      @params = params
    end

    def call
      # DISABLED: Uncomment the code below to re-enable Twilio.
      # Requires ENV vars: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN
      # ---
      # begin
      #   if !params[:to].start_with?'+'
      #     params[:to]="+#{params[:to]}"
      #   end
      #   @client = Twilio::REST::Client.new @api_key.first, @api_key.last
      #   resp = @client.messages.create({
      #     from: @sender_id,
      #     to: params[:to],
      #     body: @params[:body]
      #   })
      #   puts "Twilio:Custom: sent OTP.... #{resp.sid}"
      # rescue Twilio::REST::RestError => e
      #   puts "Twilio:Custom: OTP error.... #{e.message}"
      #   # SlackNotifyJob.perform_async(
      #   #   ":rage: Twilio:Custom: *Send OTP error* Number: #{@params[:to]} \n Invalid response from twilio : #{resp} \n *Error* #{e.message}"
      #   # )
      #   if e.message.include? 'phone number'
      #     return OpenStruct.new({
      #       sid: nil,
      #       error: 'Twilio:' + I18n.t('admin.enter_valid_phone')
      #     })
      #   end
      #   if e.message.include? 'messages limit'
      #     return OpenStruct.new({
      #       sid: nil,
      #       error: 'Twilio: Messages limit exceeded'
      #     })
      #   end
      #   return OpenStruct.new({
      #     sid: nil,
      #     error: 'Twilio: Unable to send SMS'
      #   })
      # end
      # return resp
      # ---
      { error: 'Provider disabled' }
    end
  end
end