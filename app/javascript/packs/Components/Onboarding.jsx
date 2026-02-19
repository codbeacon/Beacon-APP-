import React, { useState, useCallback, useContext } from "react";
import Api from "../Services/Api";
import { camelizeKeys } from "humps";
import { StoreContext } from "../Context/Store";
import {
  Layout,
  Card,
  Form,
  Button,
  CalloutCard,
  FormLayout,
  Page,
} from "@shopify/polaris";

import I18n from "../i18n-lang";
import AppIcon from "../Assets/app";
import SMS from "../Assets/sms";
import Fees from "../Assets/fees";
import Rules from "../Assets/rules";
import Abandon from "../Assets/abandon";
import Order from "../Assets/order";
import Prepaid from "../Assets/prepaid";
import useApi from "../Hooks/useApi";

const Onboarding = () => {
  const {
    banner: [banner, setBanner],
    contextualBar: [contextualBar, setContextualBar],
    plan: [plan, setPlan],
    shop: [shop, setShop],
    setting: [setting, setSetting],
    tab: [tab, setTab],
    isPrepaidEnabled,
    crispUrl,
    twilioPricing,
  } = useContext(StoreContext);
  const [{ data: apiData, loading, error }, saveSettings] = useApi(
    {
      url: `https://${process.env.APP_HOST}/settings`,
      method: "POST",
    },
    { manual: true }
  );

  const prepaidTabIncrement = isPrepaidEnabled ? 1 : 0;

  const [active, setActive] = useState(true);

  const handleSettingChange = (key) => (value) => {
    if (key == "enablePreOrderOtp") {
      value = value[0];
      setPreOrderOtp(value);
    }
    setSetting({
      ...setting,
      [key]: value,
    });
    !contextualBar && setContextualBar(true);
  };

  const togglePopoverActive = useCallback(
    () => setPopoverActive((popoverActive) => !popoverActive),
    []
  );
  const activator = (
    <Button onClick={togglePopoverActive} disclosure>
      Select Countries
    </Button>
  );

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
    <Page fullWidth>
      <Layout>
        {!active && (
          <Card.Section>
            <CalloutCard
              title="Welcome to CODBeacon"
              illustration={SMS}
              primaryAction={{
                primary: true,
                content: "Click to Continue",
                onAction: () =>
                  setting.sms ||
                  setting.cod_fee_enabled ||
                  setting.abandoned_cart_enabled ||
                  setting.enable_pre_order_otp
                    ? setTab(0)
                    : setActive(true),
              }}
            >
              <p>One stop application for all your Cash on Delivery Needs.</p>
            </CalloutCard>
          </Card.Section>
        )}
        {active && (
          <Card.Section>
            <Form onSubmit={handleSubmit}>
              <Layout>
                <Layout.Section>
                  {/* {active &&
                  <FormLayout.Group>
                <CalloutCard
                    title="Welcome to CODBeacon"
                    illustration={AppIcon}
                    onDismiss={() => { setActive(false) }}
                    
                    primaryAction={{
                      primary: false,
                      content: 'Talk to an Expert - Free',
                      onAction: () => window.$crisp.push(["do", "chat:open"]),
                    }}
                  >
                <p>One stop solution for merchants for all the Cash on delivery needs. Need free setup help.</p>
                  </CalloutCard>
                  </FormLayout.Group>
             } */}
                  <FormLayout.Group>
                    <CalloutCard
                      title="OTP Verification"
                      illustration={SMS}
                      primaryAction={{
                        primary: true,
                        content: "Setup OTP Verification",
                        onAction: () => setTab(1),
                      }}
                      secondaryAction={{
                        primary: false,
                        content: "Watch Video",
                        external: true,
                        url: "https://youtu.be/oKYgUhrSTHU",
                      }}
                    >
                      <p>
                        Verify customer phone numbers to reduce RTO and build
                        trust.
                      </p>
                    </CalloutCard>

                    {isPrepaidEnabled && (
                      <CalloutCard
                        title="Cash on delivery to Prepaid"
                        illustration={Prepaid}
                        primaryAction={{
                          primary: true,
                          content: "Convert COD Orders to Prepaid",
                          onAction: () => setTab(3),
                        }}
                      >
                        <p>
                          Why wait for payment for COD if you can get it on your
                          account immediately.{" "}
                        </p>
                      </CalloutCard>
                    )}
                  </FormLayout.Group>

                  <FormLayout.Group>
                    <CalloutCard
                      title="Add Cash on delivery fees"
                      illustration={Fees}
                      primaryAction={{
                        primary: true,
                        content: "Setup COD Fees",
                        onAction: () => setTab(4 + prepaidTabIncrement),
                      }}
                      secondaryAction={{
                        primary: false,
                        content: "Watch Video",
                        external: true,
                        url: "https://youtu.be/I22U3fj6vKo",
                      }}
                    >
                      <p>
                        Easily charge COD fees and incentivize prepaid orders.
                      </p>
                    </CalloutCard>

                    <CalloutCard
                      title="Abandoned Checkout Recovery"
                      illustration={Abandon}
                      primaryAction={{
                        primary: true,
                        content: "Setup Abandoned Cart Recovery",
                        onAction: () => setTab(1 + prepaidTabIncrement),
                      }}
                      secondaryAction={{
                        primary: false,
                        content: "Watch Video",
                        external: true,
                        url: "https://youtu.be/OIYtQF4ZRHQ",
                      }}
                    >
                      <p>
                        Increase your sales by sending a checkout reminder
                        message to customers who left their carts while making
                        the purchase.
                      </p>
                    </CalloutCard>
                  </FormLayout.Group>
                  <FormLayout.Group>
                    <CalloutCard
                      title="Setup rules to Show/Hide COD payment method"
                      illustration={Rules}
                      primaryAction={{
                        primary: true,
                        content: "Setup Rules Now",
                        onAction: () => setTab(3 + prepaidTabIncrement),
                      }}
                    >
                      <p>
                        Configure the Cash on Delivery (COD) payment method to
                        be shown or hidden during the checkout process based on
                        your desired criteria (Country, Cart total and many
                        more).
                      </p>
                    </CalloutCard>
                    <CalloutCard
                      title="Order Notifications"
                      illustration={Order}
                      primaryAction={{
                        primary: true,
                        content: "Setup Order Confirmation/Fulfilment SMS",
                        onAction: () => setTab(1 + prepaidTabIncrement),
                      }}
                      secondaryAction={{
                        primary: false,
                        content:
                          "Shopify no longer sends Order confirmation SMS",
                        external: true,
                        url: "https://busy-decision-cb2.notion.site/Shopify-Stops-Default-Order-Confirmation-SMS-July-2023-d982e507e3494758acfe40f5e0f1a390",
                      }}
                    >
                      <p>
                        Build your brand by sending confirmation SMS on order.
                        Shopify stopped sending confirmation SMS from 2023
                        onwards. Enable our order confirmation SMS service with
                        click of button.
                      </p>
                    </CalloutCard>
                  </FormLayout.Group>
                </Layout.Section>
              </Layout>
            </Form>
          </Card.Section>
        )}
      </Layout>
    </Page>
  );
};

export default Onboarding;
