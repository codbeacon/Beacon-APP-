module NetworkJobs
  # NetworkJobs::PrepaidScheduleJob.perform_async(Shop.last.id,OrderConfirmation.last.id)
  class PrepaidScheduleJob < ApplicationJob
    def perform(shop_id, order_confirmation_id)
      shop = Shop.find(shop_id)
      order_confirmation = OrderConfirmation.find(order_confirmation_id)
      if !order_confirmation.is_cod_order
        return
      end
      if !shop.setting.prepaid_schedule.blank? 
        shop.setting.prepaid_schedule.split(",").each do|schedule|
          mins = schedule.to_i
          if mins > 0 
            NetworkJobs::SendPrepaidSmsJob.perform_in( mins*(1.minutes), shop.id,order_confirmation.id)
          end
        end
      else
        NetworkJobs::SendPrepaidSmsJob.perform_async(shop.id,order_confirmation.id)
      end
    end
  end
end

