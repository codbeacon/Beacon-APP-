module ShopifyServices
    class CustomerDataSaveService < ShopifyServices::GraphqlService
      attr_reader :shop, :client

      # ShopifyServices::CustomerDataSaveService.call(@shop,customers)
  
      def initialize(client, shop, customers)
        @client = client
        @shop = shop
        @customers = customers.to_h.dig('data','customers','edges')
      end

      def call
        if !@customers.blank?
          @customers.each do |customer|
             customer = customer.dig('node')
             ShopifyServices::CustomerSingleDataSaveService.call(@shop,customer)
          end
        else
          puts 'No customers to process'
        end
      end
    end
  end