module TwilioServices
  class SendOtpService < TwilioServices::ApplicationService
    attr_reader :shop
    attr_reader :client

    def initialize(client, params)
      @client = client
      @params = params
    end

    def call
      if !@params[:to].start_with?'+'
        @params[:to]="+#{@params[:to]}"
      end
      begin
        resp = @client.messages.create(@params)
        # resp = @client.messages.create(@params.merge({
        #   to: "whatsapp:#{@params[:to]}"
        # }))
        puts "sent OTP.... #{resp.sid}"
      rescue Twilio::REST::RestError => e
        puts "OTP error.... #{e.message}"
        SlackNotifyJob.perform_async(
          ":rage: *Send OTP error* Number: #{@params[:to]} \n Invalid response from twilio : #{resp} \n *Error* #{e.message}"
        )
        if e.message.include? 'phone number'
          return OpenStruct.new({
            sid: nil,
            error: I18n.t('admin.enter_valid_phone')
          })
        end
        return OpenStruct.new({
            sid: nil,
            error: I18n.t('admin.enable_region')
          })
      end
      return resp
    end
  end
end
