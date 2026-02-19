class Customer < ApplicationRecord
    has_many :customer_addresses, dependent: :destroy
    has_many :customer_shop_mappings, dependent: :destroy
end
