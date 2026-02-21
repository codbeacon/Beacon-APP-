import React, { useState, lazy, Suspense } from "react";
import { camelizeKeys } from "humps";
import { Spinner } from "@shopify/polaris";
import I18n from "../i18n-lang";

// Eagerly loaded - needed immediately (Home tab)
import Summary from "../Components/Summary";

// Lazy loaded components - only loaded when tab is selected (auto code-splitting)
// This reduces initial bundle size and improves load time
const PlansNewDesign = lazy(() => import("../Components/PlansNewDesign"));
const Plans = lazy(() => import("../Components/Plans"));
const Help = lazy(() => import("../Components/Help"));
const Logs = lazy(() => import("../Components/Logs"));
const MessageLogs = lazy(() => import("../Components/MessageLogs"));
const CODShowHide = lazy(() => import("../Components/CODShowHide"));
const CODFeesSettings = lazy(() => import("../Components/CODFeesSettings"));
const SettingWrapper = lazy(() => import("../Components/SettingWrapper"));
const Onboarding = lazy(() => import("../Components/Onboarding"));
const PrepaidSettings = lazy(() => import("../Components/PrepaidSettings"));
const CODFeesSettingsNew = lazy(() => import("../Components/CODFeesSettingsNew"));
const Notification = lazy(() => import("../Components/Notification"));

// Loading fallback component
const TabLoader = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '60px 0',
    minHeight: '200px'
  }}>
    <Spinner accessibilityLabel="Loading" size="large" />
  </div>
);

// Wrapper to add Suspense to lazy components
const LazyTab = ({ children }) => (
  <Suspense fallback={<TabLoader />}>
    {children}
  </Suspense>
);

export const StoreContext = React.createContext(null);

const defaultSetting = {
  status: false,
  ivrIntroduction: "",
  ivrConfirmMessage: "",
  ivrCancelMessage: "",
};

function addAfter(array, index, newItem) {
  return [...array.slice(0, index), newItem, ...array.slice(index)];
}

const Store = ({
  children,
  shop,
  setting,
  plan,
  crisp_url,
  scope_refresh_url,
  visible_plans,
  twilio_pricing,
}) => {
  var tabs = shop.charge_id
    ? [
        {
          id: "summary",
          content: "Home",
          accessibilityLabel: "home",
          panelID: "summary",
        },
        {
          id: "settings",
          content: "OTP Verification",
          accessibilityLabel: I18n.t("admin.settings"),
          panelID: "settings",
        },
        {
          id: "Notification",
          content: "Customer Notifications",
          accessibilityLabel: "Notification",
          panelID: "Notification",
        },
        {
          id: "codShowHide",
          content: "COD Show/Hide",
          accessibilityLabel: "COD Show Hide",
          panelID: "codShowHide",
        },
        {
          id: "codSettings",
          content: "COD Fees",
          accessibilityLabel: "COD Fees Settings",
          panelID: "codSettings",
        },
        // {
        //   id: "OrderNotificaiton",
        //   content: "Order Notifications",
        //   accessibilityLabel: "Order Notification Settings",
        //   panelID: "OrderNotificationSettings",
        // },
        // {
        //   id: "AbandonedCartSettings",
        //   content: "Abandoned Checkout",
        //   accessibilityLabel: "Abandoned Cart Settings",
        //   panelID: "AbandonedCartSettings",
        // },
        {
          id: "logs",
          content: "Order Dashboard",
          accessibilityLabel: I18n.t("admin.order_logs"),
          panelID: "logs",
        },
        {
          id: "messageLogs",
          content: "Message Logs",
          accessibilityLabel: I18n.t("admin.message_logs"),
          panelID: "messageLogs",
        },
        // {
        //   id: 'BulkVerify',
        //   content: "Bulk Verify",
        //   accessibilityLabel: I18n.t('admin.bulk_verify'),
        //   panelID: 'BulkVerify',
        // },
        // {
        //   id: "AdvancedSettings",
        //   content: "OTP Advanced Settings",
        //   accessibilityLabel: I18n.t("admin.advance_settings"),
        //   panelID: "AdvancedSettings",
        // },

        {
          id: "subscription",
          content: "Subscription",
          accessibilityLabel: I18n.t("admin.subscription"),
          panelID: "subscription",
        },
        {
          id: "help",
          content: "Help",
          accessibilityLabel: "help",
          panelID: "help",
        },
        {
          id: "onboarding",
          content: "Onboarding",
          accessibilityLabel: "onboarding",
          panelID: "onbaording",
        },
      ]
    : [
        {
          id: "subscription",
          content:
            "Select Plan - Subscribe and get 5 free SMS - Cancel Anytime!!!",
          accessibilityLabel: I18n.t("admin.subscription"),
          panelID: "subscription",
        },
      ];

  var tabsList = [];
  let PLANS_NEW_DESIGN_ENABLED =
    process?.env?.PLANS_NEW_DESIGN_ENABLED?.toLowerCase() === "true";
  if (!shop.charge_id) {
    tabsList = [
      <LazyTab key="plans">
        {PLANS_NEW_DESIGN_ENABLED ? <PlansNewDesign /> : <Plans />}
      </LazyTab>
    ];
  } else {
    tabsList = [
      <Summary key="summary" />,
      <LazyTab key="settings"><SettingWrapper /></LazyTab>,
      <LazyTab key="notification"><Notification /></LazyTab>,
      <LazyTab key="codShowHide"><CODShowHide /></LazyTab>,
      <LazyTab key="codFees">
        {setting.cod_fee_enabled == true ? (
          <CODFeesSettings />
        ) : (
          <CODFeesSettingsNew />
        )}
      </LazyTab>,
      // <OrderNotification />,
      // <AbandonedCart />,
      <LazyTab key="logs"><Logs /></LazyTab>,
      <LazyTab key="messageLogs"><MessageLogs /></LazyTab>,
      // <AdvancedSettings />,
      <LazyTab key="subscription">
        {PLANS_NEW_DESIGN_ENABLED ? <PlansNewDesign /> : <Plans />}
      </LazyTab>,
      <LazyTab key="help"><Help /></LazyTab>,
      <LazyTab key="onboarding"><Onboarding /></LazyTab>,
    ];
  }

  const isPrepaidEnabled =
    shop.charge_id &&
    shop.country_code == "IN" &&
    shop.shopify_plan !== "staff";
  const prepaidTabIncrement = isPrepaidEnabled ? 1 : 0;
  if (isPrepaidEnabled) {
    const prepaid_tab = {
      id: "prepaid",
      content: "COD-Prepaid",
      accessibilityLabel: "COD-Prepaid",
      panelID: "prepaid-settings",
    };
    tabsList = addAfter(tabsList, 3, <LazyTab key="prepaid"><PrepaidSettings /></LazyTab>);
    tabs = addAfter(tabs, 3, prepaid_tab);
  }

  const store = {
    loading: useState(false),
    shop: useState(shop),
    setting: useState(camelizeKeys(setting) || defaultSetting),
    plan: useState(plan),
    tab: shop.charge_id
      ? setting.sms ||
        setting.cod_fee_enabled ||
        setting.abandoned_cart_enabled ||
        setting.enable_pre_order_otp ||
        setting.enable_shipping_cod_fees
        ? useState(0)
        : useState(10 + prepaidTabIncrement)
      : useState(0),
    tabs,
    tabsList,
    isPrepaidEnabled,
    number: useState(""),
    testCount: useState(3),
    crispUrl: useState(crisp_url),
    templateFocus: useState(false),
    scopeRefreshUrl: scope_refresh_url,
    visiblePlans: visible_plans,
    twilioPricing: twilio_pricing,
    banner: useState({
      active: false,
      text: "",
      status: "info",
    }),
    contextualBar: useState(false),
  };

  return (
    <div>
    <link rel="preconnect" href={`https://${process.env.APP_HOST}/`} />

    <StoreContext.Provider value={store}>
      {/* DISABLED: CrispChat sends data to original owner's workspace */}
      {/* <CrispChat shop={shop} plan={plan} /> */}
      {/* DISABLED: Clarity sends session recordings to original owner */}
      {/* <Clarity shop={shop} plan={plan} /> */}
      {/* <SmartLookClient shop={shop} plan={plan} /> */}
      {children}
    </StoreContext.Provider>
    </div>
  );
};

export default Store;
