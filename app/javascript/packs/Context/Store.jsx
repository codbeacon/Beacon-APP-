import React, { useState, useEffect } from "react";
import { camelizeKeys } from "humps";
// import SmartLookClient from "../Components/Ops/SmartLookClient";
import CrispChat from "../Components/Ops/CrispChat";
import PlansNewDesign from "../Components/PlansNewDesign";
import Plans from "../Components/Plans";
import Help from "../Components/Help";
import Settings from "../Components/Settings";
import AdvancedSettings from "../Components/AdvancedSettings";
import Logs from "../Components/Logs";
import MessageLogs from "../Components/MessageLogs";
import I18n from "../i18n-lang";
import CODShowHide from "../Components/CODShowHide";
import CODFeesSettings from "../Components/CODFeesSettings";
import UpsellBanner from "../Components/UpsellBanner";
import Summary from "../Components/Summary";
import Clarity from "../Components/Ops/Clarity";
import AbandonedCart from "../Components/AbandonedCart";
import SettingWrapper from "../Components/SettingWrapper";
import Onboarding from "../Components/Onboarding";
import OrderNotification from "../Components/OrderNotification";
import PrepaidSettings from "../Components/PrepaidSettings";
import CODFeesSettingsNew from "../Components/CODFeesSettingsNew";
import Notification from "../Components/Notification";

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
    tabsList = [PLANS_NEW_DESIGN_ENABLED ? <PlansNewDesign /> : <Plans />];
  } else {
    tabsList = [
      <Summary />,
      <SettingWrapper />,
      <Notification />,
      <CODShowHide />,
      setting.cod_fee_enabled == true ? (
        <CODFeesSettings />
      ) : (
        <CODFeesSettingsNew />
      ),
      // <OrderNotification />,
      // <AbandonedCart />,
      <Logs />,
      <MessageLogs />,
      // <AdvancedSettings />,
      PLANS_NEW_DESIGN_ENABLED ? <PlansNewDesign /> : <Plans />,
      <Help />,
      <Onboarding />,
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
    tabsList = addAfter(tabsList, 3, <PrepaidSettings />);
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
