module SmsServices
  class WinsmsproSmsService < ApplicationService
    attr_reader :api_key
    attr_reader :sender_id
    attr_reader :params

    def initialize(api_key, sender_id, params)
      @api_key = api_key
      @sender_id = sender_id
      @params = params
    end

    def call
      # DISABLED: Uncomment the code below to re-enable WinSMS Pro.
      # Requires ENV vars: WINSMSPRO_API_KEY, WINSMSPRO_SENDER_ID
      # ---
      # url = "https://www.winsmspro.com/sms/sms/api?action=send-sms&api_key=#{@api_key.gsub(' ', '')}&to=#{@params[:to].gsub('+', '').gsub(' ', '')}&from=#{@sender_id}&sms=#{@params[:body]}"
      # begin
      #   uri = URI.parse(url)
      # rescue URI::InvalidURIError
      #   uri = URI.parse(URI.escape(url))
      # end
      # begin
      #   resp = HTTParty.get(uri)
      #   puts "winsms response #{resp}"
      #   puts "winsms parsed_response #{resp.parsed_response}"
      #   if resp.parsed_response['code'] === 'ok'
      #     return OpenStruct.new({
      #       sid: 'winsmspro:' + (resp.parsed_response['balance'] + 1).to_s
      #     })
      #   end
      #   return OpenStruct.new({
      #     sid: nil,
      #     error: "WinSMS: #{resp.parsed_response['message']}"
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