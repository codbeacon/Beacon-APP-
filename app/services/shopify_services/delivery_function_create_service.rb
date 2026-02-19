module ShopifyServices
  class DeliveryFunctionCreateService < ShopifyServices::GraphqlService
    attr_reader :shop, :client

    # params = ShopifyServices::PaymentFunctionCreateService.call(
    #   Shop.last
    # )

    def initialize(client, shop)
      @client = client
      @shop = shop
    end

    def create_delivery_function
      query = @client.parse <<-'GRAPHQL'
      mutation {
        deliveryCustomizationCreate(deliveryCustomization: {
          functionId: "e468f217-a606-4584-81cc-d0fed267a4d3"
          title: "Customize shipping rates from COD-King"
          enabled: true
        }) {
          deliveryCustomization {
            id
          }
          userErrors {
            message
          }
        }
      }
      GRAPHQL
      variables = {
      }
      resp = @client.query(query, variables: variables)
      puts "#{resp.inspect}"
      return resp
    end

    def call
      resp = create_delivery_function
      if !resp&.data&.delivery_customization_create&.delivery_customization&.id.blank?
        return resp&.data&.delivery_customization_create&.delivery_customization&.id
      else
        puts resp
        SlackNotifyJob.perform_async(
          ":rage:  (#{Rails.env})\n  *Unable to create delivery function for shop #{@shop.shopify_domain} resp #{resp&.data}"
        )
        return nil
      end
    end
  end
end
