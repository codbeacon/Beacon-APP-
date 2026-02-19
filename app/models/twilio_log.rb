class TwilioLog < ApplicationRecord
  belongs_to :order_confirmation
  belongs_to :shop
end
