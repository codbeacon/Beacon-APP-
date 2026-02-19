module ShopifyJobs
  class AbandonedCartJob < ApplicationJob  
    
    def perform(shop_id,db_abandon_cart_id)
      puts 'Abandoned job started'
      db_abandon_cart=AbandonedCart.find(db_abandon_cart_id)
      shop = Shop.find(shop_id)
      if(db_abandon_cart.notif_type=='SMS')
        NetworkServices::AbandonedSendSmsService.call(db_abandon_cart.id, shop.setting.abandoned_template, '',true)
      elsif(db_abandon_cart.notif_type=='WHATSAPP')
        if(shop.setting.ac_whatsapp_discout_enabled)
          NetworkServices::WhatsappAbandonDiscountService.call(shop,db_abandon_cart)
        else
          NetworkServices::WhatsappAbandonService.call(shop,db_abandon_cart)
        end
      else
        puts 'Invalid Notif type'
      end
    end
  end
end
