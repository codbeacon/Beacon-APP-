import React, { useState, useEffect, useContext } from "react";
import { Card, TextField, FormLayout, Link } from "@shopify/polaris";
import { StoreContext } from "../../Context/Store";
import RevealTextField from "../RevealTextField";
import I18n from "../../i18n-lang";

const PalPigeon = ({}) => {
  const {
    setting: [setting, setSetting],
    twilioPricing,
    contextualBar: [contextualBar, setContextualBar],
  } = useContext(StoreContext);
  const key = setting.providerApiKey?.split(":")[0];
  const secret = setting.providerApiKey?.split(":")[1];

  const handleSettingChange = (key) => (value) => {
    if (key === "key") {
      setSetting({
        ...setting,
        providerApiKey: `${value}:${secret}`,
      });
    } else if (key === "secret") {
      setSetting({
        ...setting,
        providerApiKey: `${key}:${value}`,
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
      title={I18n.t("admin.x_configuration", { brand: "Pal Pigeon" })}
      sectioned
      actions={[
        {
          content: I18n.t("admin.create_x_account", { brand: "Pal Pigeon" }),
          external: true,
          url: "https://www.postaguvercini.com",
        }
      ]}
    >
      <FormLayout>
        <FormLayout.Group>
          <TextField
            label="Username"
            value={key}
            onChange={handleSettingChange("key")}
            placeholder="ACbhahsah3h1hasdh1h12hdshahadhahsha71"
          />
          <RevealTextField
            label="Password"
            value={secret}
            onChange={handleSettingChange("secret")}
            placeholder="1f0asdas01313sdas0asdasas13asa"
            type="password"
          />
          <TextField
            label="Sender ID"
            value={setting.providerSenderId}
            onChange={handleSettingChange("providerSenderId")}
            placeholder="your brand name"
          />
        </FormLayout.Group>
      </FormLayout>
    </Card>
  );
};

export default PalPigeon;
