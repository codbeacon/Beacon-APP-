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

import {
  IoNotificationsOutline,
  IoWifiOutline,
  IoLogoWhatsapp,
} from "react-icons/io5";
import { MdOutlineSms } from "react-icons/md";

import { TbBrandAbstract } from "react-icons/tb";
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
          <IoNotificationsOutline className="icon-large" /> &nbsp;&nbsp;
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
          <IoWifiOutline className="icon-large" /> &nbsp;&nbsp;Network Settings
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
          <TbBrandAbstract className="icon-large" /> &nbsp;&nbsp; Branded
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
          <IoLogoWhatsapp className="icon-large" /> &nbsp;&nbsp;Whatsapp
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
