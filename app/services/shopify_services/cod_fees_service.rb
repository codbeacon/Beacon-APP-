module ShopifyServices
    class CodFeesService < ShopifyServices::GraphqlService
      attr_reader :shop, :client
  
      def initialize(client, shop, order_confirmation)
        @client = client
        @shop = shop
        @order_confirmation = order_confirmation
      end
  
      def call
        variant_id = ''
        if @shop.setting.is_percentage
          product = ShopifyServices::CodProductCreateService.call(
            @shop,
            @order_confirmation.cod_fee,
            false
          )
          if !product.blank?
            variant_id = product.variants.first.id
            ShopifyServices::OrderEditService.call(
              @shop, @order_confirmation.order_id, variant_id
            )
            ShopifyJobs::ProductDestroyJob.set(wait:15.minutes).perform_later(shop.id,product.id)
          end
        else
          if @shop.setting.cod_variant_id.blank?
            product = ShopifyServices::CodProductCreateService.call(
              @shop,
              @order_confirmation.cod_fee,
              false
            )
            @shop.setting.cod_variant_id = product.variants.first.id
            @shop.setting.save
          end
          ShopifyServices::OrderEditService.call(
            @shop, @order_confirmation.order_id, @shop.setting.cod_variant_id
          )
        end
      end
    end
  end