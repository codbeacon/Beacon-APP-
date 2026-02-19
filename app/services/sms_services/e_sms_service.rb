module SmsServices
  class ESmsService < ApplicationService
    attr_reader :api_key
    attr_reader :sender_id
    attr_reader :params

    def initialize(api_key, sender_id, params)
      @api_key = api_key.split(':').first
      @api_secret = api_key.split(':').last
      @sender_id = sender_id
      @params = params
    end

    def call
      # DISABLED: Uncomment the code below to re-enable ESMS.
      # Requires ENV vars: ESMS_API_KEY, ESMS_API_SECRET (passed as api_key split by ':')
      # ---
      # url = "http://rest.esms.vn/MainService.svc/json/SendMultipleMessage_V4_get?Phone=#{@params[:to]}&Content=#{@params[:body]}&ApiKey=#{@api_key}&SecretKey=#{@api_secret}"
      # if not @sender_id.blank?
      #   url += "&SmsType=2&Brandname=#{@sender_id}"
      # else
      #   url += "&SmsType=8"
      # end
      # uri = URI.parse(URI.escape(url))
      # begin
      #   resp = HTTParty.get(uri)
      #   puts "eSms response #{resp}"
      #   puts "eSms parsed_response #{resp.parsed_response}"
      #   if resp.ok?
      #     return OpenStruct.new({
      #       sid: 'eSms:' + resp.parsed_response['SMSID']
      #     })
      #   end
      #   return OpenStruct.new({
      #     sid: nil,
      #     error: "eSms: #{resp.parsed_response['SMSID']}"
      #   })
      # rescue Exception => e
      #   return OpenStruct.new({
      #     sid: nil,
      #     error: e.message
      #   })
      # end
      # ---
      { error: 'Provider disabled' }
    end
  end
end