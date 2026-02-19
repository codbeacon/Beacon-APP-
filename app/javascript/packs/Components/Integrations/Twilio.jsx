import React, { useState, useEffect, useContext } from "react";
import { Card, TextField, FormLayout, Link } from "@shopify/polaris";
import { StoreContext } from "../../Context/Store";
import RevealTextField from "../RevealTextField";
import I18n from "../../i18n-lang";

const Twilio = ({}) => {
  const {
    setting: [setting, setSetting],
    twilioPricing,
    contextualBar: [contextualBar, setContextualBar],
  } = useContext(StoreContext);
  const [showHelp, setShowHelp] = useState(false);
  const sid = setting.providerApiKey?.split(":")[0];
  const token = setting.providerApiKey?.split(":")[1];

  const handleSettingChange = (key) => (value) => {
    if (key === "sid") {
      setSetting({
        ...setting,
        providerApiKey: `${value}:${token}`,
      });
    } else if (key === "token") {
      setSetting({
        ...setting,
        providerApiKey: `${sid}:${value}`,
      });
    } else {
      setSetting({
        ...setting,
        [key]: value,
      });
    }
    !contextualBar && setContextualBar(true);
  };

  useEffect(() => {
    if (setting.providerApiKey === ":") {
      setSetting({
        ...setting,
        providerApiKey: "",
      });
    }
  }, [setting.providerApiKey]);

  return (
    <Card
      title={I18n.t("admin.x_configuration", { brand: "Twilio" })}
      sectioned
      actions={[
        {
          content: I18n.t("admin.create_x_account", { brand: "Twilio" }),
          external: true,
          url: "https://www.twilio.com/try-twilio?promo=1CwBKG",
        },
        {
          content: "Steps to add Twilio account",
          external: true,
          url:
            "https://busy-decision-cb2.notion.site/Steps-to-configure-your-own-Twilio-account-in-COD-King-d54bc669787e4426ad8f36e28f8ff25f",
        },
      ]}
    >
      <FormLayout>
        <FormLayout.Group>
          <TextField
            label="ACCOUNT SID"
            value={sid}
            onChange={handleSettingChange("sid")}
            placeholder="ACbhahsah3h1hasdh1h12hdshahadhahsha71"
          />
          <RevealTextField
            label="AUTH TOKEN"
            value={token}
            onChange={handleSettingChange("token")}
            placeholder="1f0asdas01313sdas0asdasas13asa"
            type="password"
          />
          <TextField
            label="Sender ID"
            value={setting.providerSenderId}
            onChange={handleSettingChange("providerSenderId")}
            placeholder="+13829XXXXXXX"
            onFocus={() => setShowHelp(true)}
            helpText={
              showHelp && (
                <Link
                  external
                  url="https://www.twilio.com/console/phone-numbers/search?isoCountry=US&types[]=Local&types[]=Tollfree&capabilities[]=Voice&capabilities[]=Sms&searchTerm=&searchFilter=left&searchType=number"
                >
                  {I18n.t("admin.phone_number")}
                </Link>
              )
            }
          />
        </FormLayout.Group>
      </FormLayout>
    </Card>
  );
};

export default Twilio;
