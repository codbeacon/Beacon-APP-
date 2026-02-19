class Setting < ApplicationRecord
  belongs_to :shop
  before_save :before_save_action
  attr_accessor :plan
  enum whatsapp_approval_status: { send_request: "send_request", requested: "requested", approved: "approved", rejected: "rejected" }


  def before_save_action
    if whatsapp_approval_status_was!='approved' && whatsapp_approval_status=='approved'
      job_id = WelcomeMailer.send_whatsapp_approval_confirmation(shop.id).deliver_later
    end
    if whatsapp_approval_status_was!="rejected" && whatsapp_approval_status=="rejected"
      job_id = WelcomeMailer.send_whatsapp_rejection(shop.id).deliver_later
    end
  end

end
