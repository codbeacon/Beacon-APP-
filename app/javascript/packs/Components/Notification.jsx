import React, {
  useState,
  useContext,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { StoreContext } from "../Context/Store";
import { Card, Page, Layout, Tabs } from "@shopify/polaris";
import useApi from "../Hooks/useApi";
import "../../../assets/stylesheets/notification.css"; // Import the custom CSS

import NetworkSettingTab from "./Tabs/NetworkSettingTab";
import NotificationSettingsTab from "./Tabs/NotificationSettingsTab";
import BrandNotificationTab from "./Tabs/BrandNotificationTab";
import SMSTemplateManagementTab from "./Tabs/SMSTemplateManagementTab";
import BrandedWhatsappTab from "./Tabs/BrandedWhatsappTab";

import { Icon } from "@shopify/polaris";
import { NotificationMajor, WifiMajor, ChatMajor, StarFilledMinor } from "@shopify/polaris-icons";

// WhatsApp SVG icon (no Polaris equivalent)
const WhatsAppIcon = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="#25D366"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);
import WhatsappTemplateList from "./Tabs/WhatsappTemplateList";

const Notification = () => {
  const {
    banner: [banner, setBanner],
    contextualBar: [contextualBar, setContextualBar],
    plan: [plan, setPlan],
    shop: [shop, setShop],
    setting: [setting, setSetting],
    templateFocus: [templateFocus, setTemplateFocus],
    tab: [tab, setTab],
    isPrepaidEnabled,
    crispUrl,
    twilioPricing,
  } = useContext(StoreContext);

  const [selected, setSelected] = useState(0);
  const [isMobileView, setIsMobileView] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const handleMediaQueryChange = (e) => {
      setIsMobileView(e.matches);
    };

    // Set initial value
    setIsMobileView(mediaQuery.matches);

    // Listen for changes
    mediaQuery.addEventListener("change", handleMediaQueryChange);

    // Clean up listener on unmount
    return () => {
      mediaQuery.removeEventListener("change", handleMediaQueryChange);
    };
  }, []);

  const [{ data: apiData, loading, error }, saveSettings] = useApi(
    {
      url: `https://${process.env.APP_HOST}/settings`,
      method: "POST",
    },
    { manual: true }
  );

  const [{ data, loading: settingsLoading }, refetchSettings] = useApi(
    {
      url: "/settings/setting",
      method: "get",
    },
    { manual: true }
  );

  const tabs = [
    {
      id: "settings-1",
      content: (
        <span>
          <Icon source={NotificationMajor} /> &nbsp;&nbsp;
          Customer Notifications
        </span>
      ),
      accessibilityLabel: "All settings",
      panelID: "settings-content-1",
      component: (
        <>
          <NotificationSettingsTab></NotificationSettingsTab>
        </>
      ),
    },
    {
      id: "network-setting-1",
      content: (
        <>
          <Icon source={WifiMajor} /> &nbsp;&nbsp;Network Settings
        </>
      ),
      panelID: "network-setting-content-1",
      component: (
        <>
          <NetworkSettingTab></NetworkSettingTab>
        </>
      ),
    },
    {
      id: "branded-setting-1",
      content: (
        <>
          <Icon source={StarFilledMinor} /> &nbsp;&nbsp; Branded
          Notifications
        </>
      ),
      panelID: "branded-setting-content-1",
      component: (
        <>
          <BrandNotificationTab />
        </>
      ),
    },
    // {
    //   id: "sms-template-management-1",
    //   content: (
    //     <>
    //       <MdOutlineSms className="icon-large" /> &nbsp;&nbsp;SMS Template
    //       Management
    //     </>
    //   ),
    //   panelID: "sms-template-management-content-1",
    //   component: (
    //     <>
    //       <SMSTemplateManagementTab />
    //     </>
    //   ),
    // },
    {
      id: "whatsapp-template-management-coming-soon-1",
      content: (
        <>
          <WhatsAppIcon className="icon-large" /> &nbsp;&nbsp;Whatsapp
          Template Management
        </>
      ),
      panelID: "whatsapp-template-management-coming-soon-content-1",
      component: <WhatsappTemplateList />, //<p>Whatsapp Template Management Coming Soon</p>
    },
  ];

  const handleTabChange = useCallback(
    (selectedTabIndex) => setSelected(selectedTabIndex),
    []
  );

  return (
    <Page fullWidth>
      {/* Desktop view */}
      {!isMobileView ? (
        <div className="custom-layout-vertical-menu">
          {/* <Layout> */}
          {/* <Layout.Section oneThird> */}
          {/* <Card>
                <Card.Section> */}
          <div className="vertical-tabs custom-vertical-menu ">
            {tabs.map((tab, index) => (
              <button
                key={tab.id}
                className={selected === index ? "selected" : ""}
                onClick={() => setSelected(index)}
              >
                {tab.content}
              </button>
            ))}
          </div>
          {/* </Card.Section>
              </Card> */}
          {/* </Layout.Section>
            <Layout.Section twoThirds> */}
          <div className="custom-content-section">
            {tabs[selected].component}
          </div>
          {/* </Layout.Section>
          </Layout> */}
        </div>
      ) : (
        <>
          <Card>
            <Tabs
              tabs={tabs}
              selected={selected}
              onSelect={handleTabChange}
              disclosureText="More views"
            >
              <Card.Section title={tabs[selected].content}>
                <div>{tabs[selected].component}</div>
              </Card.Section>
            </Tabs>
          </Card>
        </>
      )}
    </Page>
  );
};

export default Notification;
