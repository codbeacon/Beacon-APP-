class OrderConfirmation < ApplicationRecord
  belongs_to :shop
  has_one_time_password length: 4

  has_many :twilio_logs, dependent: :destroy

  scope :with_logs, -> { where.not(status: 'Non-COD').includes(:twilio_logs).order(id: :desc) }

  # scope :last_2_months, lambda { { conditions: { created_at: last_2_months_range } } }
  scope :last_2_months, -> { where(created_at: last_2_months_range).order(created_at: :desc) }

  scope :since, ->(time = 4.hours.ago) { where('created_at > ?', time) }

  scope :verified, -> { where(status: 'COD-Verified') }
  scope :pending, -> { where(status: 'Pending') }
  scope :non_cod, -> { where(status: 'Non-COD') }

  def self.last_2_months_range
    2.month.ago.utc.beginning_of_month..DateTime.now
  end

  def self.to_csv
    attributes = %w[order_id order_number currency order_amount customer_name customer_number otp_status order_date
                    order_time]

    CSV.generate(headers: true) do |csv|
      csv << attributes

      all.each do |order_confirmation|
        csv << attributes.map { |attr| order_confirmation.send(attr) }
      end
    end
  end

  def is_cod(params)
    #TODO line items logic
    if !shop.setting.post_order_include_product_ids.blank?
      params['line_items'].each do |line_item|
        config_product_ids = shop.setting.post_order_include_product_ids.split(',')
        if (!line_item['product_id'].blank?) && (config_product_ids.include? line_item['product_id'])
          return true
        end
      end
    end
    # treat COD if payment gateways not found
    if shop.cod_include_tags=='*'
      return true
    end
    return true if params['gateway'].blank? && params['payment_gateway_names'].blank?
    return true if params['gateway']=='bogus' || params['payment_gateway_names']=='bogus'
    
    return false if params['financial_status'] == 'paid'

    # Build list of gateways by combining 2 params
    payment_gateways = (params['payment_gateway_names'] + [params['gateway']]).uniq.select(&:present?).map(&:downcase)

    # Non COD (return false) if any gateway in exclusion list
    exclude_tags = shop.cod_exclude_tags&.split(',')
    # exact tag match
    return false if exclude_tags.any? { |tag| payment_gateways.include? tag }

    include_tags = shop.cod_include_tags&.split(',')
    # fuzzy tag match
    return true if include_tags.any? { |tag| payment_gateways.any? { |gateway| gateway.include? tag } }

    false
  end

  def get_country_code(params)
    params.dig('shipping_address',
               'country_code') || params.dig('billing_address',
                                             'country_code') || params.dig('customer', 'default_address',
                                                                           'country_code')
  end

  def final_order_number
    final_order_number=order_number
    if order_number.blank?
      final_order_number = order_id
    end
    if !order_number.blank? &&  !shop.setting.order_number_prefix.blank?
      final_order_number = shop.setting.order_number_prefix + order_number
    end
    if !order_number.blank? &&  !shop.setting.order_number_suffix.blank?
      final_order_number = final_order_number + shop.setting.order_number_suffix
    end
    return final_order_number
  end

  def sms_count
    twilio_logs.size.to_s
  end

  def otp_status
    return 'COD-Pending' if status === 'Pending'

    status
  end

  def order_date
    begin
      zone = shop.owner_timezone.split(' ').last
    rescue StandardError => e
      zone = 'America/New_York'
    end
    created_at.in_time_zone(zone).strftime('%b %e, %Y')
  end

  def order_time
    begin
      zone = shop.owner_timezone.split(' ').last
    rescue StandardError => e
      zone = 'America/New_York'
    end
    created_at.in_time_zone(zone).strftime('%I:%M %p')
  end
end
