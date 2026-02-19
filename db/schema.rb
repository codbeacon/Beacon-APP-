# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `rails
# db:schema:load`. When creating a new database, `rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema.define(version: 2024_10_21_100259) do

  # These are extensions that must be enabled in order to support this database
  enable_extension "plpgsql"

  create_table "abandon_cart_schedules", force: :cascade do |t|
    t.string "cart_id", null: false
    t.boolean "is_sheduled"
    t.integer "schedule_count"
    t.bigint "shop_id"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.string "product_info", default: ""
    t.index ["shop_id"], name: "index_abandon_cart_schedules_on_shop_id"
  end

  create_table "abandoned_carts", force: :cascade do |t|
    t.string "checkout_id"
    t.string "url"
    t.string "status"
    t.string "notes"
    t.string "sid"
    t.string "phone"
    t.string "country_code"
    t.string "shopify_created_at"
    t.string "notif_type"
    t.boolean "is_charged"
    t.bigint "shop_id"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.float "total_price"
    t.string "name", default: ""
    t.index ["shop_id"], name: "index_abandoned_carts_on_shop_id"
  end

  create_table "black_list_shops", force: :cascade do |t|
    t.string "domain"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
  end

  create_table "branded_whatsapp_templates", force: :cascade do |t|
    t.string "template_name"
    t.string "language"
    t.string "template_type"
    t.string "variables"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.bigint "shop_id"
    t.index ["shop_id"], name: "index_branded_whatsapp_templates_on_shop_id"
  end

  create_table "customer_addresses", force: :cascade do |t|
    t.string "first_name"
    t.string "last_name"
    t.string "company"
    t.string "address1"
    t.string "address2"
    t.string "city"
    t.string "province"
    t.string "country"
    t.string "zip"
    t.string "phone"
    t.string "province_code"
    t.string "country_code"
    t.string "country_name"
    t.string "formatted"
    t.string "formatted_area"
    t.string "latitude"
    t.string "longitude"
    t.string "coordinates_validated"
    t.string "country_code_v2"
    t.string "shopify_id"
    t.boolean "default"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.bigint "customer_id"
    t.index ["customer_id"], name: "index_customer_addresses_on_customer_id"
  end

  create_table "customer_shop_mappings", force: :cascade do |t|
    t.string "shopify_domain"
    t.string "shopify_customer_id"
    t.float "order_value"
    t.integer "order_count"
    t.boolean "verified_email"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.bigint "customer_id"
    t.string "predicted_spend_tier"
    t.string "lifetime_duration"
    t.index ["customer_id"], name: "index_customer_shop_mappings_on_customer_id"
  end

  create_table "customers", force: :cascade do |t|
    t.string "phone"
    t.string "email"
    t.string "first_name"
    t.string "last_name"
    t.string "tags"
    t.string "currency"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
  end

  create_table "global_settings", force: :cascade do |t|
    t.text "cod_include_tags"
    t.text "cod_exclude_tags"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
  end

  create_table "headers", force: :cascade do |t|
    t.string "header_id", default: ""
    t.string "country_codes", default: ""
    t.string "dlt_principal_entity_id", default: ""
    t.string "status", default: "requested", null: false
    t.bigint "shop_id"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.index ["shop_id"], name: "index_headers_on_shop_id"
  end

  create_table "integrations", force: :cascade do |t|
    t.boolean "active"
    t.string "provider"
    t.text "provider_api_key"
    t.string "provider_sender_id"
    t.bigint "shop_id", null: false
    t.index ["shop_id"], name: "index_integrations_on_shop_id"
  end

  create_table "locks", force: :cascade do |t|
    t.string "value"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.index ["value"], name: "index_locks_on_value", unique: true
  end

  create_table "order_confirmations", force: :cascade do |t|
    t.string "order_id"
    t.string "order_amount"
    t.string "customer_name"
    t.string "customer_number"
    t.string "status"
    t.datetime "confirmed_at"
    t.bigint "shop_id", null: false
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.string "otp_secret_key"
    t.string "ivr_sid"
    t.boolean "is_charged", default: false
    t.string "country_code"
    t.string "ver_type"
    t.integer "notif_count", default: 0
    t.string "order_status_url"
    t.string "order_number"
    t.string "customer_locale"
    t.string "customer_id"
    t.string "customer_email"
    t.string "currency"
    t.string "prepaid_link"
    t.string "draft_payment_gateway"
    t.string "draft_order_id"
    t.string "draft_order_uuid"
    t.string "shipping_address"
    t.string "persisted_otp"
    t.boolean "is_max_tried"
    t.boolean "is_retried", default: false
    t.decimal "cod_fee", default: "0.0"
    t.string "digest"
    t.boolean "is_prepaid_charged"
    t.string "source_name"
    t.string "payment_link_id"
    t.string "phonepe_transaction_ids", default: ""
    t.string "checkout_token"
    t.string "prepaid_status", default: ""
    t.boolean "is_cod_order", default: false
    t.index ["checkout_token"], name: "index_order_confirmations_on_checkout_token"
    t.index ["digest"], name: "index_order_confirmations_on_digest"
    t.index ["order_id"], name: "index_order_confirmations_on_order_id"
    t.index ["order_status_url"], name: "index_order_confirmations_on_order_status_url"
    t.index ["shop_id"], name: "index_order_confirmations_on_shop_id"
  end

  create_table "persisted_settings", force: :cascade do |t|
    t.integer "test_order_count"
    t.string "shopify_domain"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
  end

  create_table "plans", force: :cascade do |t|
    t.string "name"
    t.string "price"
    t.string "strike_price"
    t.boolean "recommended"
    t.integer "max_sms"
  end

  create_table "pre_order_otps", force: :cascade do |t|
    t.string "ip_address"
    t.string "phone"
    t.boolean "status"
    t.string "notes"
    t.string "sid"
    t.string "country_code"
    t.string "device_id"
    t.boolean "is_charged"
    t.bigint "shop_id"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.string "otp"
    t.index ["device_id"], name: "index_pre_order_otps_on_device_id"
    t.index ["ip_address"], name: "index_pre_order_otps_on_ip_address"
    t.index ["shop_id"], name: "index_pre_order_otps_on_shop_id"
  end

  create_table "provinces", force: :cascade do |t|
    t.string "country_name"
    t.string "country_code"
    t.string "country_id"
    t.string "province_name"
    t.string "province_code"
    t.string "province_id"
    t.string "description"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
  end

  create_table "redirects", force: :cascade do |t|
    t.string "path"
    t.string "target"
    t.bigint "shop_id", null: false
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.string "shopify_redirect_id"
    t.index ["shop_id"], name: "index_redirects_on_shop_id"
  end

  create_table "settings", force: :cascade do |t|
    t.boolean "status", default: false
    t.text "template"
    t.boolean "sms"
    t.boolean "whatsapp"
    t.boolean "ivr"
    t.bigint "shop_id"
    t.string "ivr_introduction"
    t.string "ivr_confirm_message"
    t.string "ivr_cancel_message"
    t.string "provider"
    t.text "provider_api_key"
    t.string "provider_sender_id"
    t.string "prepaid_template", default: "convert your order to prepaid by clicking the link. {{link}}"
    t.boolean "locked"
    t.text "otp_fallback_text"
    t.integer "otp_wait_time"
    t.integer "max_retries"
    t.boolean "auto_verify"
    t.boolean "show_cancel_button"
    t.string "dlt_template_id"
    t.string "dlt_bulk_template_id"
    t.boolean "cod_fee_enabled"
    t.decimal "cod_fees", default: "5.0"
    t.string "cod_label", default: "Cash on delivery fees"
    t.string "cod_description"
    t.string "cod_instrutction", default: "Please pay additional COD fees while collecting the delivery."
    t.boolean "is_checkout_done"
    t.integer "auto_cancel", default: -1
    t.boolean "is_shipping_phone_done"
    t.string "cod_variant_id"
    t.string "test_variant_id"
    t.string "test_order_url"
    t.boolean "is_cod_fee_checkout_done"
    t.boolean "is_cod_fee_email_done"
    t.integer "retry", default: -1
    t.string "retry_template"
    t.boolean "is_percentage"
    t.boolean "confirmation_sms_enabled"
    t.string "confirmation_flow_id"
    t.string "payment_provider"
    t.string "payment_provider_api_key"
    t.string "payment_provider_api_secret"
    t.boolean "prepaid_enabled"
    t.integer "prepaid_expiry", default: 1440
    t.float "prepaid_discount"
    t.string "thankyou_message"
    t.float "transaction_fee", default: 1.0
    t.boolean "whatsapp_enabled", default: true
    t.string "cancel_template", default: "Order placed on {{store_url}} is canceled. Reason - Phone number not verified. Visit {{store_url}} to place a new order."
    t.boolean "cancel_notif_enabled", default: false
    t.string "include_countries"
    t.string "custom_script"
    t.boolean "auto_delete"
    t.string "payment_customization_id"
    t.string "payment_method_name"
    t.decimal "min_cart_total"
    t.decimal "max_cart_total"
    t.boolean "abandoned_cart_enabled"
    t.string "abandoned_template", default: "We notice you left these items in your cart. Complete your checkout now. Check it here {{a_url}}."
    t.decimal "shipping_cost", default: "1.0"
    t.string "hide_delivery_method"
    t.jsonb "otp_widget_style", default: {}
    t.string "selected_countries"
    t.string "selected_zips", default: ""
    t.string "selected_product_ids", default: ""
    t.boolean "enable_pre_order_otp", default: false
    t.string "country_code_list", default: ""
    t.string "phone_numbers", default: ""
    t.string "excluded_zips", default: ""
    t.string "pre_heading", default: "Login/Signup to Checkout"
    t.string "pre_sub_heading", default: "Confirm your mobile number to proceed to checkout"
    t.string "pre_send_button_label", default: "Send Code"
    t.string "pre_verify_button_label", default: "Verify Code"
    t.string "pre_invalid_otp_msg", default: "Invalid OTP"
    t.string "pre_success_message", default: "Phone number verified - Proceed to checkout"
    t.string "pre_skip_btn_text"
    t.string "order_confirmation_template"
    t.string "pre_redirect_text"
    t.boolean "pre_show_skip_btn", default: false
    t.boolean "enable_fulfilment_message", default: false
    t.string "fulfilment_template", default: ""
    t.string "prepaid_amount_type", default: "FULL"
    t.decimal "prepaid_token_amount", default: "0.0"
    t.string "prepaid_discount_type", default: "FLAT"
    t.string "prepaid_heading", default: "Convert your COD order to Prepaid to get ₹150 off and Faster delivery."
    t.string "prepaid_sub_heading", default: "Pay now to save money and get delivery faster."
    t.boolean "prepaid_notif", default: true
    t.string "pre_primary_button_color", default: "#000000"
    t.string "pre_secondary_button_color", default: "#000000"
    t.string "pre_primary_button_font_color", default: "#FFFFFF"
    t.string "pre_secondary_button_font_color", default: "#FFFFFF"
    t.boolean "skip_draft_order", default: true
    t.boolean "ac_whatsapp", default: false
    t.string "excluded_shipping_methods", default: ""
    t.boolean "pre_whatsapp_button", default: false
    t.text "pre_whatsapp_button_text", default: "Send Code to Whatsapp"
    t.string "ac_whatsapp_schedule", default: "0"
    t.string "ac_sms_schedule", default: "0"
    t.string "hide_provinces", default: ""
    t.string "show_provinces", default: ""
    t.boolean "debug", default: false
    t.string "sender", default: ""
    t.string "fulfilment_flow_id", default: ""
    t.string "cod_fee_shipping_keyword", default: ""
    t.boolean "enable_shipping_cod_fees", default: false
    t.string "hide_product_variant_ids", default: ""
    t.boolean "confirmation_whatsapp", default: false
    t.boolean "fulfilment_whatsapp", default: false
    t.string "order_number_prefix", default: ""
    t.boolean "lock_paid_feature", default: false
    t.string "ac_whatsapp_discount", default: ""
    t.string "ac_whatsapp_discount_code", default: ""
    t.boolean "ac_whatsapp_discout_enabled", default: false
    t.string "retry_flow_id", default: ""
    t.string "cancel_flow_id", default: ""
    t.string "ac_flow_id", default: ""
    t.string "order_number_suffix", default: ""
    t.string "prepaid_banner_color", default: "#FFE477"
    t.string "whatsapp_approval_status", default: "send_request", null: false
    t.string "whatsapp_approval_notes"
    t.string "branded_whatsapp_number", default: ""
    t.boolean "only_send_confirmation_to_cod", default: false
    t.string "prepaid_schedule", default: ""
    t.string "post_order_include_product_ids", default: ""
    t.string "otp_ext_heading", default: "Verify OTP for faster delivery"
    t.string "otp_ext_enter_otp_sent_on", default: "Please enter the OTP sent on"
    t.string "otp_ext_sending_otp", default: "Sending OTP to your mobile number..."
    t.string "otp_ext_enter_otp", default: "Enter OTP"
    t.string "otp_ext_resend_otp_in", default: "Resend OTP in"
    t.string "otp_ext_resend_otp", default: "Resend OTP"
    t.string "otp_ext_get_code_in_whatsapp", default: "Get code on WhatsApp"
    t.string "otp_ext_verify_otp", default: "Verify OTP"
    t.string "otp_ext_successful", default: "OTP Verification Successful!"
    t.string "otp_ext_change", default: "change"
    t.string "otp_ext_submit", default: "submit"
    t.boolean "first_purchase_whatsapp_enabled", default: false
    t.string "first_purchase_schedule", default: ""
    t.string "first_purchase_discount_code", default: ""
    t.string "first_purchase_discount_off", default: ""
    t.string "whatsapp_operator_config", default: ""
    t.string "show_product_ids", default: ""
    t.string "delivery_customization_id", default: ""
    t.boolean "hide_shipping_method", default: false
    t.boolean "is_prefilled_address_enabled", default: false
    t.index ["shop_id"], name: "index_settings_on_shop_id"
  end

  create_table "shops", force: :cascade do |t|
    t.string "shopify_domain", null: false
    t.string "shopify_token", null: false
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.string "customer_email"
    t.string "owner_email"
    t.string "owner_name"
    t.string "primary_locale"
    t.string "owner_phone"
    t.string "country_name"
    t.string "owner_timezone"
    t.string "shop_owner"
    t.bigint "plan_id"
    t.string "charge_id"
    t.float "sms_charge", default: 0.02
    t.float "ivr_charge", default: 0.04
    t.integer "test_notif_count", default: 0
    t.string "country_code"
    t.string "money_format"
    t.string "currency"
    t.integer "max_orders"
    t.string "visible_plans"
    t.boolean "reviewed"
    t.string "phone_pick_order"
    t.text "cod_include_tags"
    t.text "cod_exclude_tags"
    t.string "primary_domain"
    t.decimal "risk_level"
    t.string "shopify_plan"
    t.decimal "charge_multiplier", default: "0.0"
    t.integer "reminder_count", default: 0
    t.string "shop_created_date"
    t.string "relationship_manager", default: ""
    t.datetime "initial_customer_pull_completed"
    t.index ["plan_id"], name: "index_shops_on_plan_id"
    t.index ["shopify_domain"], name: "index_shops_on_shopify_domain", unique: true
  end

  create_table "sidekiq_jobs", force: :cascade do |t|
    t.string "jid"
    t.string "queue"
    t.string "class_name"
    t.text "args"
    t.boolean "retry"
    t.datetime "enqueued_at"
    t.datetime "started_at"
    t.datetime "finished_at"
    t.string "status"
    t.string "name"
    t.text "result"
    t.index ["class_name"], name: "index_sidekiq_jobs_on_class_name"
    t.index ["enqueued_at"], name: "index_sidekiq_jobs_on_enqueued_at"
    t.index ["finished_at"], name: "index_sidekiq_jobs_on_finished_at"
    t.index ["jid"], name: "index_sidekiq_jobs_on_jid"
    t.index ["queue"], name: "index_sidekiq_jobs_on_queue"
    t.index ["retry"], name: "index_sidekiq_jobs_on_retry"
    t.index ["started_at"], name: "index_sidekiq_jobs_on_started_at"
    t.index ["status"], name: "index_sidekiq_jobs_on_status"
  end

  create_table "sms_templates", force: :cascade do |t|
    t.string "template_name"
    t.string "message_type"
    t.string "sender_id"
    t.string "country_codes"
    t.string "template_body"
    t.string "template_example"
    t.string "dlt_template_id"
    t.string "status"
    t.bigint "shop_id", null: false
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.index ["shop_id"], name: "index_sms_templates_on_shop_id"
  end

  create_table "twilio_logs", force: :cascade do |t|
    t.string "sid"
    t.string "ver_type"
    t.string "country_code"
    t.string "customer_number"
    t.boolean "is_charged", default: false
    t.string "status"
    t.bigint "order_confirmation_id", null: false
    t.bigint "shop_id", null: false
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.integer "num_segment"
    t.index ["order_confirmation_id"], name: "index_twilio_logs_on_order_confirmation_id"
    t.index ["shop_id"], name: "index_twilio_logs_on_shop_id"
  end

  create_table "twilio_pricings", force: :cascade do |t|
    t.string "country_code"
    t.string "country"
    t.string "sms_price"
    t.datetime "created_at"
    t.datetime "updated_at"
    t.string "whatsapp"
  end

  create_table "uninstalled_shops", force: :cascade do |t|
    t.integer "shop_id"
    t.string "shop_domain"
    t.string "email"
    t.string "phone"
    t.string "shopify_created_date"
    t.string "owner_name"
    t.string "order_count"
    t.string "country"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.string "shopify_created_on", default: ""
    t.boolean "sms", default: false
    t.boolean "confirmation_sms_enabled", default: false
    t.boolean "cod_fee_enabled", default: false
    t.boolean "enable_pre_order_otp", default: false
    t.boolean "abandoned_cart_enabled", default: false
    t.boolean "prepaid_enabled", default: false
    t.string "notes", default: ""
  end

  add_foreign_key "abandon_cart_schedules", "shops"
  add_foreign_key "abandoned_carts", "shops"
  add_foreign_key "branded_whatsapp_templates", "shops"
  add_foreign_key "customer_addresses", "customers"
  add_foreign_key "customer_shop_mappings", "customers"
  add_foreign_key "headers", "shops"
  add_foreign_key "integrations", "shops"
  add_foreign_key "order_confirmations", "shops"
  add_foreign_key "pre_order_otps", "shops"
  add_foreign_key "redirects", "shops"
  add_foreign_key "settings", "shops"
  add_foreign_key "shops", "plans"
  add_foreign_key "sms_templates", "shops"
  add_foreign_key "twilio_logs", "order_confirmations"
  add_foreign_key "twilio_logs", "shops"
end
