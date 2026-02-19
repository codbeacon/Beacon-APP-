module NetworkJobs
  class SendSmsJob < ApplicationJob
    def perform(_shop_id, order_confirmation_id, template = '', dlt_id = '')
      NetworkServices::SendSmsService.call(order_confirmation_id, template, dlt_id, false)
    end
  end
end
