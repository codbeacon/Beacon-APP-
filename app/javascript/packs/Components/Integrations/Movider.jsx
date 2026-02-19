import React, { useState, useEffect, useContext } from "react";
import { Card, TextField, FormLayout, Link } from "@shopify/polaris";
import { StoreContext } from "../../Context/Store";
import RevealTextField from "../RevealTextField";

const Movider = ({}) => {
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
      title='Movider Configuration'
      sectioned
    >
      <FormLayout>
        <FormLayout.Group>
          <TextField
            label="API Key"
            value={sid}
            onChange={handleSettingChange("sid")}
            placeholder="ACbhahsah3h1hasdh1h12hdshahadhahsha71"
          />
          <RevealTextField
            label="API TOKEN"
            value={token}
            onChange={handleSettingChange("token")}
            placeholder="1f0asdas01313sdas0asdasas13asa"
            type="password"
          />
          <TextField
            label="Sender ID"
            value={setting.providerSenderId}
            onChange={handleSettingChange("providerSenderId")}
            placeholder="your brand sender ID (Case Sensitive)"
            onFocus={() => setShowHelp(true)}
          />
        </FormLayout.Group>
      </FormLayout>
    </Card>
  );
};

export default Movider;
