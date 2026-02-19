module ShopifyServices
    class PaymentCustomizationService < ShopifyServices::GraphqlService
      attr_reader :shop, :client

      # ShopifyServices::PaymentCustomizationService.call(
      #   @shop , 'Cash on Delivery'
      # )
  
      def initialize(client, shop,payment_name)
        @client = client
        @shop = shop
        @payment_name = payment_name
      end
  
      def call
        if Rails.env.development?
          return nil
        end
        if @shop.setting.payment_customization_id.blank?
          payment_customization_id = ShopifyServices::PaymentFunctionCreateService.call(@shop)
          @shop.setting.update(payment_customization_id: payment_customization_id, payment_method_name: @payment_name)
        end
        if !@shop.setting.payment_customization_id.blank?
            params = ShopifyServices::PaymentFunctionMetafieldService.call(@shop,@shop.setting.payment_customization_id ,  @payment_name)
            if params.blank?
              return nil
            else
              return params
            end
        end
      end
    end
  end