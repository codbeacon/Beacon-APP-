import createApp from "@shopify/app-bridge";
import { AppLink, NavigationMenu } from "@shopify/app-bridge/actions";

document.addEventListener("DOMContentLoaded", () => {
  var data = document.getElementById("shopify-app-init").dataset;
  var AppBridge = window["app-bridge"];
  var createApp = AppBridge.default;
  window.app = createApp({
    apiKey: data.apiKey,
    host: data.shopOrigin,
    forceRedirect: true,
    navigationMenu: navigationMenu,
  });

  var actions = AppBridge.actions;
  var TitleBar = actions.TitleBar;
  TitleBar.create(app, {
    title: data.page,
  });
  const homeLink = AppLink.create(app, {
    label: "Home",
    destination: "/?qTab=summary",
  });
  const settingsLink = AppLink.create(app, {
    label: "OTP Verification",
    destination: "/?qTab=settings",
  });

  const codShowLink = AppLink.create(app, {
    label: "COD Show Hide",
    destination: "/?qTab=codShowHide",
  });

  const codFeesLink = AppLink.create(app, {
    label: "COD Fees",
    destination: "/?qTab=codSettings",
  });

  // const orderNotifLink = AppLink.create(app, {
  //   label: 'Order Notifcations',
  //   destination: '/?qTab=OrderNotificaiton',
  // });

  // const abandonedLink = AppLink.create(app, {
  //   label: 'Abandoned Cart',
  //   destination: '/?qTab=AbandonedCartSettings',
  // });

  const messageLogs = AppLink.create(app, {
    label: "Message Logs",
    destination: "/?qTab=messageLogs",
  });

  const logs = AppLink.create(app, {
    label: "Order Dashboard",
    destination: "/?qTab=logs",
  });

  // const AdvancedSettings = AppLink.create(app, {
  //   label: 'Advanced OTP Settings',
  //   destination: '/?qTab=AdvancedSettings',
  // });

  const subscription = AppLink.create(app, {
    label: "Subscription",
    destination: "/?qTab=subscription",
  });

  const onboarding = AppLink.create(app, {
    label: "Quick Onboarding",
    destination: "/?qTab=onboarding",
  });

  // const notificationsLink = AppLink.create(app, {
  //   label: "Customer Notifications",
  //   destination: "/?qTab=Notification",
  // });
  // create NavigationMenu with no active links

  const urlParams = new URLSearchParams(window.location.search);
  const qTab = urlParams.get("qTab");

  const navigationMenu = NavigationMenu.create(app, {
    items: [
      homeLink,
      settingsLink,
      codShowLink,
      codFeesLink,
      //notificationsLink, // For LCP
      // orderNotifLink,
      // abandonedLink,
      messageLogs,
      logs,
      // AdvancedSettings,
      subscription,
      onboarding,
    ],
  });

  switch (qTab) {
    case "settings":
      navigationMenu.set({ active: settingsLink });
      break;

    case "summary":
      navigationMenu.set({ active: homeLink });
      break;

    case "codShowHide":
      navigationMenu.set({ active: codShowLink });
      break;

    case "codSettings":
      navigationMenu.set({ active: codFeesLink });
      break;
    // case "Notification":
    //   console.log("qTab", qTab);
    //   navigationMenu.set({ active: notificationsLink });
    //   break;

      // case "OrderNotificaiton":
      //   navigationMenu.set({ active: orderNotifLink });
      //   break;

      // case "AbandonedCartSettings":
      //   navigationMenu.set({ active: abandonedLink });
      break;

    case "messageLogs":
      navigationMenu.set({ active: messageLogs });
      break;

    case "logs":
      navigationMenu.set({ active: logs });
      break;

    // case "AdvancedSettings":
    //   navigationMenu.set({ active: AdvancedSettings });
    //   break;

    case "subscription":
      navigationMenu.set({ active: subscription });
      break;

    case "onboarding":
      navigationMenu.set({ active: onboarding });
      break;
    default:
      navigationMenu.set({ active: homeLink });
      break;
  }
});
