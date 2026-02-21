import React, { useState, useContext } from "react";
import { StoreContext } from "../Context/Store";
import { useDebounce } from "use-debounce";
import {
  Banner,
  Link,
} from "@shopify/polaris";
import I18n from "../i18n-lang";
import useApi from "../Hooks/useApi";
import FeatureCard from "./FeatureCard";
import "./apple-theme.css";

const Summary = () => {
  const {
    shop: [shop],
    setting: [setting],
    tab: [, setTab],
    isPrepaidEnabled,
  } = useContext(StoreContext);

  const prepaidTabIncrement = isPrepaidEnabled ? 1 : 0;

  const [query] = useState("");
  const [page] = useState(1);
  const [debouncedQuery] = useDebounce(query, 1000);

  const [{ data: apiData, loading: logsLoading }] = useApi({
    url: "/twilio_logs",
    params: {
      query: debouncedQuery,
      page,
    },
  });

  return (
    <div className="apple-theme-wrapper">
      {/* Account Locked Banner */}
      {setting.locked && shop.charge_id && (
        <div style={{ marginBottom: 24 }}>
          <Banner
            status="critical"
            title={
              setting.locked
                ? "Account Locked - Capped amount exceeded threshold for this month"
                : "Account locked - account will be unlocked once we receive first payment."
            }
          >
            <div
              dangerouslySetInnerHTML={{
                __html: setting.locked
                  ? 'Capped amount exceeded for this month, please increase your capped amount <a href="https://' +
                    shop.shopify_domain +
                    '/admin/settings/billing/subscriptions" target="_blank">here</a> <br/> Click on ... against COD Beacon <br/> View spending limit and increase capped amount. Once done please email to us codbeacon@gmail.com or chat with us to unlock'
                  : I18n.t("admin.react_out_locked_desc"),
              }}
            />
          </Banner>
        </div>
      )}

      {/* Feature Summary Section */}
      <div className="apple-card-flat" style={{ marginBottom: 24 }}>
        <h2 style={{
          fontSize: 20,
          fontWeight: 600,
          color: '#1D1D1F',
          marginBottom: 20
        }}>
          App Features
        </h2>

        <div className="feature-cards-grid">
          <FeatureCard
            title="OTP Verification"
            description="Verify customer phone numbers before order confirmation to reduce fake orders"
            icon="📱"
            iconBg="#007AFF"
            settingKey="sms"
            secondaryKey="enablePreOrderOtp"
            statsLabel="Orders verified"
            statsValue={apiData?.verified || 0}
            tabIndex={1}
          />

          <FeatureCard
            title="COD Fees"
            description="Add additional fees for Cash on Delivery orders to cover handling costs"
            icon="💰"
            iconBg="#34C759"
            settingKey="codFeeEnabled"
            secondaryKey="enableShippingCodFees"
            tabIndex={4 + prepaidTabIncrement}
          />

          <FeatureCard
            title="Abandoned Cart"
            description="Recover lost sales by sending reminders to customers who left items in cart"
            icon="🛒"
            iconBg="#FF9500"
            settingKey="abandonedCartEnabled"
            secondaryKey="acWhatsapp"
            statsLabel="Checkouts recovered"
            statsValue={apiData?.abandonedRecovered || 0}
            tabIndex={2}
          />

          <FeatureCard
            title="Confirmation Message"
            description="Send order confirmation messages via SMS or WhatsApp to customers"
            icon="✉️"
            iconBg="#5856D6"
            settingKey="confirmationSmsEnabled"
            secondaryKey="confirmationWhatsapp"
            tabIndex={2}
          />

          <FeatureCard
            title="Fulfilment Message"
            description="Notify customers when their orders are shipped or fulfilled"
            icon="📦"
            iconBg="#FF3B30"
            settingKey="enableFulfilmentMessage"
            secondaryKey="fulfilmentWhatsapp"
            tabIndex={2}
          />
        </div>
      </div>

      {/* Stats Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
        {/* Usage Statistics */}
        <div className="apple-stats-card">
          <div className="apple-stats-header">
            <span className="apple-stats-title">Usage Statistics</span>
            <Link onClick={() => setTab(5 + prepaidTabIncrement)}>
              View Orders
            </Link>
          </div>

          <div className="apple-stats-row">
            <span className="apple-stats-label">Total COD Orders</span>
            <span className="apple-stats-value">{apiData?.total || 0}</span>
          </div>

          <div className="apple-stats-row">
            <span className="apple-stats-label">OTP Verified Orders</span>
            <span className="apple-stats-value">{apiData?.verified || 0}</span>
          </div>

          <div className="apple-stats-row">
            <span className="apple-stats-label">OTP Unverified Orders</span>
            <span className="apple-stats-value">{apiData?.pending || 0}</span>
          </div>

          <div className="apple-stats-row">
            <span className="apple-stats-label">Checkouts Recovered</span>
            <span className="apple-stats-value">{apiData?.abandonedRecovered || 0}</span>
          </div>

          <div className="apple-stats-row">
            <span className="apple-stats-label">Revenue Earned</span>
            <span className="apple-stats-value" style={{ color: '#34C759' }}>
              {apiData?.abandonedTotal || 0} {shop.currency}
            </span>
          </div>
        </div>

        {/* Message Summary */}
        <div className="apple-stats-card">
          <div className="apple-stats-header">
            <span className="apple-stats-title">Message Summary</span>
            <Link onClick={() => setTab(6 + prepaidTabIncrement)}>
              View Logs
            </Link>
          </div>

          <div className="apple-stats-row">
            <span className="apple-stats-label">Total Successful Messages</span>
            <span className="apple-stats-value">{apiData?.totalMessageCount || 0}</span>
          </div>

          <div className="apple-stats-row">
            <span className="apple-stats-label">Confirmation SMS</span>
            <span className="apple-stats-value">{apiData?.confirmationSmsCount || 0}</span>
          </div>

          <div className="apple-stats-row">
            <span className="apple-stats-label">Fulfilment SMS</span>
            <span className="apple-stats-value">{apiData?.fulfilmentSmsCount || 0}</span>
          </div>

          <div className="apple-stats-row">
            <span className="apple-stats-label">OTP & Other SMS</span>
            <span className="apple-stats-value">{apiData?.otherSms || 0}</span>
          </div>

          <div className="apple-stats-row">
            <span className="apple-stats-label">Abandoned Cart SMS</span>
            <span className="apple-stats-value">{apiData?.acCountSms || 0}</span>
          </div>

          <div className="apple-stats-row">
            <span className="apple-stats-label">Abandoned Cart WhatsApp</span>
            <span className="apple-stats-value">{apiData?.acCountWhatsapp || 0}</span>
          </div>

          <div className="apple-stats-row">
            <span className="apple-stats-label">Total WhatsApp Messages</span>
            <span className="apple-stats-value">{apiData?.whatsappMessages || 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Summary;
