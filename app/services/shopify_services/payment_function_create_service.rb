module ShopifyServices
  class PaymentFunctionCreateService < ShopifyServices::GraphqlService
    attr_reader :shop, :client

    # params = ShopifyServices::PaymentFunctionCreateService.call(
    #   Shop.last
    # )

    def initialize(client, shop)
      @client = client
      @shop = shop
    end

    def create_payment_function
      query = @client.parse <<-'GRAPHQL'
      mutation {
        paymentCustomizationCreate(paymentCustomization: {
          title: "CODBeacon Payment Customization - Show Hide COD based on rules.",
          enabled: true,
          functionId: "01GW4G0G8WC6NK0HRTVJK1ZZ0X",
        }) {
          paymentCustomization {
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
      return resp
    end

    def call
      resp = create_payment_function
      if !resp&.data&.payment_customization_create&.payment_customization&.id.blank?
        return resp&.data&.payment_customization_create&.payment_customization&.id
      else
        puts resp
        SlackNotifyJob.perform_async(
          ":rage:  (#{Rails.env})\n  *Unable to create payment function for shop #{@shop.shopify_domain} resp #{resp&.data}"
        )
        return nil
      end
    end
  end
end
