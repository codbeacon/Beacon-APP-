import React, { useContext } from "react";
import {
  Layout,
  Card,
  Form,
  FormLayout,
  Select,
  Icon,
  TextStyle,
  ContextualSaveBar,
  Link,
} from "@shopify/polaris";

import { SmileyJoyMajor } from "@shopify/polaris-icons";
import I18n from "../../i18n-lang";
import useApi from "../../Hooks/useApi";
import Twilio from "../Integrations/Twilio";
import Wavecell from "../Integrations/Wavecell";
import ChatApi from "../Integrations/ChatApi";
import SmsShare from "../Integrations/Smsshare";
import Veevotech from "../Integrations/Veevotech";
import BrandedSms from "../Integrations/Brandedsms";
import Ismart from "../Integrations/Ismart";
import Winsms from "../Integrations/Winsms";
import Esms from "../Integrations/Esms";
import PalPigeon from "../Integrations/PalPigeon";
import Movider from "../Integrations/Movider";
import { StoreContext } from "../../Context/Store";

const providers = [
  { label: "COD Beacon", value: "" },
  { label: "Twilio (Global)", value: "SmsServices::TwilioSmsService" },
  { label: "Wavecell (Global)", value: "SmsServices::WavecellSmsService" },
  {
    label: "Chat API (Whatsapp Global)",
    value: "WhatsappServices::ChatapiWhatsappService",
  },
  {
    label: "ProWebSms (Smshare) (Global)",
    value: "SmsServices::SmsshareSmsService",
  },
  { label: "Veevotech (Pakistan)", value: "SmsServices::VeevotechSmsService" },
  { label: "Branded SMS (Pakistan)", value: "SmsServices::BrandedSmsService" },
  { label: "iSmart (Oman)", value: "SmsServices::IsmartSmsService" },
  { label: "Winsmspro (Tunisia)", value: "SmsServices::WinsmsproSmsService" },
  { label: "eSMS (Vietnam)", value: "SmsServices::ESmsService" },
  { label: "PalPigeon (Turkey)", value: "SmsServices::PalPigeonSmsService" },
  { label: "Movider (Philippines)", value: "SmsServices::MoviderSmsService" },
];

const integrationsMap = {
  "SmsServices::TwilioSmsService": <Twilio />,
  "SmsServices::WavecellSmsService": <Wavecell />,
  "WhatsappServices::ChatapiWhatsappService": <ChatApi />,
  "SmsServices::SmsshareSmsService": <SmsShare />,
  "SmsServices::VeevotechSmsService": <Veevotech />,
  "SmsServices::BrandedSmsService": <BrandedSms />,
  "SmsServices::IsmartSmsService": <Ismart />,
  "SmsServices::WinsmsproSmsService": <Winsms />,
  "SmsServices::ESmsService": <Esms />,
  "SmsServices::PalPigeonSmsService": <PalPigeon />,
  "SmsServices::MoviderSmsService": <Movider />,
};

const NetworkSettingTab = () => {
  const {
    banner: [banner, setBanner],
    contextualBar: [contextualBar, setContextualBar],
    plan: [plan, setPlan],
    shop: [shop, setShop],
    setting: [setting, setSetting],
    tab: [tab, setTab],
    crispUrl,
    twilioPricing,
    isPrepaidEnabled,
  } = useContext(StoreContext);
  const prepaidTabIncrement = isPrepaidEnabled ? 1 : 0;

  const [{ data: apiData, loading, error }, saveSettings] = useApi(
    {
      url: `https://${process.env.APP_HOST}/settings`,
      method: "POST",
    },
    { manual: true }
  );

  const handleSettingChange = (key) => (value) => {
    setSetting({
      ...setting,
      [key]: value,
    });
    !contextualBar && setContextualBar(true);
  };

  const handleSubmit = async () => {
    const resp = await saveSettings({ data: setting });
    if (resp?.status === 200) {
      setContextualBar(false);
      setBanner({
        active: true,
        status: "success",
        text: I18n.t("admin.settings_saved"),
      });
    } else {
      setBanner({
        active: true,
        status: "warning",
        text: I18n.t("admin.something_went_wrong"),
      });
    }
  };

  return (
    <Card.Section>
      <Form onSubmit={handleSubmit}>
        <Layout>
          <Layout.Section>
            <Card
              sectioned
              title={I18n.t("admin.network_provider_integration")}
              actions={[
                {
                  content: I18n.t("admin.need_help"),
                  onAction: () => window.$crisp.push(["do", "chat:open"]),
                },
              ]}
            >
              <FormLayout>
                <FormLayout.Group>
                  <Select
                    label={I18n.t("admin.network_provider")}
                    options={providers}
                    onChange={handleSettingChange("provider")}
                    value={setting.provider || ""}
                  />
                </FormLayout.Group>
                <FormLayout.Group>
                  <div
                    style={{ display: "flex", justifyContent: "flex-start" }}
                  >
                    <TextStyle variation="strong">
                      {I18n.t("admin.integration_cost_reduce")}
                    </TextStyle>
                    <Icon source={SmileyJoyMajor} color="highlight" />
                  </div>
                </FormLayout.Group>
                {/* {plan.name === "Free"}
                {integrationsMap[setting.provider]} */}
                {plan.name != "Premium" ? (
                  <>
                    {setting.provider != null &&
                      setting.provider != "" &&
                      setting.provider != "COD Beacon" && (
                        <TextStyle variation="subdued">
                          Please upgrade to the &nbsp;
                          <Link onClick={() => setTab(7 + prepaidTabIncrement)}>
                            <p>enterprise plan</p>
                          </Link>
                          &nbsp;to enable integration&nbsp;
                        </TextStyle>
                      )}

                    <div style={{ opacity: 0.5, pointerEvents: "none" }}>
                      {integrationsMap[setting.provider]}
                    </div>
                  </>
                ) : (
                  integrationsMap[setting.provider]
                )}
              </FormLayout>
            </Card>
          </Layout.Section>
        </Layout>
        {contextualBar && (
          <ContextualSaveBar
            message={I18n.t("admin.unsaved")}
            saveAction={{
              content: I18n.t("admin.save"),
              onAction: handleSubmit,
              loading,
              disabled: false,
            }}
            discardAction={{
              content: I18n.t("admin.discard"),
              onAction: () => setContextualBar(false),
            }}
          />
        )}
      </Form>
    </Card.Section>
  );
};

export default NetworkSettingTab;
