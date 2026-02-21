import React, { useState, useCallback, useContext, useEffect } from "react";
import Api from "../Services/Api";
import { camelizeKeys } from "humps";
import { StoreContext } from "../Context/Store";
import {
  Layout,
  Card,
  Form,
  FormLayout,
  SettingToggle,
  Checkbox,
  Banner,
  RangeSlider,
  TextField,
  Button,
  Link,
  Select,
  Stack,
  Tooltip,
  Icon,
  TextContainer,
  TextStyle,
  Heading,
  Subheading,
  List,
  ContextualSaveBar,
  Badge,
  RadioButton,
  DescriptionList,
  
} from "@shopify/polaris";

import I18n from "../i18n-lang";
import useApi from "../Hooks/useApi";
import EnableWhatsAppComp from "./EnableWhatsAppComp";
import { RefreshMajor } from "@shopify/polaris-icons";

const AbandonedCart = () => {
  const {
    banner: [banner, setBanner],
    contextualBar: [contextualBar, setContextualBar],
    plan: [plan, setPlan],
    shop: [shop, setShop],
    setting: [setting, setSetting],
    templateFocus: [templateFocus, setTemplateFocus],
    tab: [tab, setTab],
    crispUrl,
    twilioPricing,
  } = useContext(StoreContext);

  const options = [
    { label: "Dont Send", value: "-1" },
    { label: "3 Minutes", value: "3" },
    { label: "5 Minutes", value: "5" },
    { label: "10 Minutes", value: "10" },
    { label: "15 Minutes", value: "15" },
    { label: "30 Minutes", value: "30" },
    { label: "60 Minutes", value: "60" },
    { label: "12 Hours", value: "720" },
    { label: "24 Hours", value: "1440" },
    { label: "48 Hours", value: "2880" },
    { label: "72 Hours", value: "4320" },
  ];

  const discountOptions = [
    { label: "Offer No Discount", value: "0" },
    { label: "Offer Discount", value: "1" },
  ];

  const whatsappEnabledCountry = useState(
    process.env.WHATSAPP_COUNTRIES.split(",").includes(shop.country_code)
  );

  const [{ data, loading: settingsLoading }, refetchSettings] = useApi(
    {
      url: "/settings/setting",
      method: "get",
    },
    { manual: true }
  );

  const refreshSettings = () => {
    refetchSettings()
      .then((resp) => {
        if (resp.status === 200) {
          setSetting(resp.data.setting);
        }
      })
      .catch((error) => {});
  };

  const setDefaultDiscountType = () => {
    const key = "selectedDiscount";
    const value = "0";
    const newSetting = { ...setting, [key]: value };
    setSetting(newSetting);
  };

  useEffect(() => {
    /*
      This code will update the setting data on click of order notification tab
    */
    refreshSettings();
    setDefaultDiscountType();
  }, []);

  const [{ data: apiData, loading, error }, saveSettings] = useApi(
    {
      url: `https://${process.env.APP_HOST}/settings`,
      method: "POST",
    },
    { manual: true }
  );


  const handleSettingChange = (key) => (value) => {
    // debugger;

    if (key == "sms_retry1") {
      value =
        value +
        "," +
        (setting?.acSmsSchedule?.split(",").length >= 2
          ? setting.acSmsSchedule.split(",")[1]
          : -1) +
        "," +
        (setting?.acSmsSchedule?.split(",").length >= 3
          ? setting.acSmsSchedule.split(",")[2]
          : -1);
    }
    if (key == "sms_retry2") {
      value =
        (setting?.acSmsSchedule?.split(",").length >= 1
          ? setting.acSmsSchedule.split(",")[0]
          : -1) +
        "," +
        value +
        "," +
        (setting?.acSmsSchedule?.split(",").length >= 3
          ? setting.acSmsSchedule.split(",")[2]
          : -1);
    }
    if (key == "sms_retry3") {
      value =
        (setting?.acSmsSchedule?.split(",").length >= 1
          ? setting.acSmsSchedule.split(",")[0]
          : -1) +
        "," +
        (setting?.acSmsSchedule?.split(",").length >= 2
          ? setting.acSmsSchedule.split(",")[1]
          : -1) +
        "," +
        value;
    }
    if (key == "sms_retry1" || key == "sms_retry2" || key == "sms_retry3") {
      key = "acSmsSchedule";
    }

    if (key == "wp_retry1") {
      value =
        value +
        "," +
        (setting?.acWhatsappSchedule?.split(",").length >= 2
          ? setting.acWhatsappSchedule.split(",")[1]
          : -1) +
        "," +
        (setting?.acWhatsappSchedule?.split(",").length >= 3
          ? setting.acWhatsappSchedule.split(",")[2]
          : -1);
    }
    if (key == "wp_retry2") {
      value =
        (setting?.acWhatsappSchedule?.split(",").length >= 1
          ? setting.acWhatsappSchedule.split(",")[0]
          : -1) +
        "," +
        value +
        "," +
        (setting?.acWhatsappSchedule?.split(",").length >= 3
          ? setting.acWhatsappSchedule.split(",")[2]
          : -1);
    }
    if (key == "wp_retry3") {
      value =
        (setting?.acWhatsappSchedule?.split(",").length >= 1
          ? setting.acWhatsappSchedule.split(",")[0]
          : -1) +
        "," +
        (setting?.acWhatsappSchedule?.split(",").length >= 2
          ? setting.acWhatsappSchedule.split(",")[1]
          : -1) +
        "," +
        value;
    }
    if (key == "wp_retry1" || key == "wp_retry2" || key == "wp_retry3") {
      key = "acWhatsappSchedule";
    }
    if (key === "discount_options") {
      key = "selectedDiscount";
    }

    const newSetting = { ...setting, [key]: value };
    if (key === "abandonedCartEnabled") {
      newSetting.acSmsSchedule = value ? "3,-1,-1" : "-1,-1,-1";
    }
    if (key === "acWhatsappDiscoutEnabled" || key === "acWhatsapp") {
      newSetting.acWhatsappSchedule = value ? "3,-1,-1" : "-1,-1,-1";
    }
    setSetting(newSetting);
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
             {
          setting.locked && shop.charge_id && (
            <>
              <Banner
                status='critical'
                title={setting.locked ? 'Account Locked - Capped amount exceeded threshold for this month': 'Account locked - account will be unlocked once we receive first payment.'}
              >
                <div dangerouslySetInnerHTML={{
                  __html: (setting.locked)?
                  'Capped amount exceeded for this month, please increase your capped amount  <a href="https://'+ shop.shopify_domain+'/admin/settings/billing/subscriptions" target="_blank">here</a> <br/> Click on ... against COD Beacon <br/> View spending limit and increase capped amount. Once done please email to us codbeacon@gmail.com or chat with us to unlock' 
                  :I18n.t('admin.react_out_locked_desc')
                }} />
              </Banner>
              <br />
            </>
          )
        }
      <Form onSubmit={handleSubmit}>
        <Layout>
          <Layout.Section>
            <FormLayout.Group>
              <FormLayout>
                <Card sectioned title="Setup Abandoned Checkout SMS">
                  <FormLayout>
                    <Card sectioned title="Enable SMS">
                      <Checkbox
                        label={
                          <span
                            dangerouslySetInnerHTML={{
                              __html: "Activate Abandoned Cart Message",
                            }}
                          />
                        }
                        helpText="Sends the message to customer who did not complete checkout but added items in Cart. This increases the conversion rate of successful orders."
                        checked={setting.abandonedCartEnabled}
                        onChange={handleSettingChange("abandonedCartEnabled")}
                      />
                      <TextField
                        disabled={true}
                        onBlur={() => setTemplateFocus(false)}
                        focused={templateFocus}
                        label="SMS Preview"
                        value={setting.abandonedTemplate}
                        onChange={handleSettingChange("abandonedTemplate")}
                        placeholder={I18n.t("admin.sms_placeholder")}
                        multiline={2}
                        maxLength={140}
                        showCharacterCount
                        helpText={
                          <>
                            Modifying SMS template may need approval from
                            government.{" "}
                            <Link
                              external
                              onClick={() =>
                                window.$crisp.push(["do", "chat:open"])
                              }
                            >
                              Chat with us
                            </Link>{" "}
                            for editing template.
                          </>
                        }
                      />
                    </Card>

                    <Card sectioned title="Select Time Preference for SMS">
                      <Select
                        label="Send first Abandoned Checkout SMS after"
                        options={options}
                        helpText="Set the time after which the FIRST message should be sent"
                        onChange={handleSettingChange("sms_retry1")}
                        value={
                          setting?.acSmsSchedule?.split(",").length >= 1
                            ? setting?.acSmsSchedule?.split(",")[0]
                            : "-1"
                        }
                      />

                      <Select
                        label="Send second Abandoned Checkout SMS after"
                        options={options}
                        helpText="Set the time after which the SECOND message should be sent"
                        onChange={handleSettingChange("sms_retry2")}
                        value={
                          setting?.acSmsSchedule?.split(",").length >= 2
                            ? setting?.acSmsSchedule?.split(",")[1]
                            : "-1"
                        }
                      />
                      <Select
                        label="Send third Abandoned Checkout SMS after"
                        options={options}
                        helpText="Set the time after which the THIRD message should be sent"
                        onChange={handleSettingChange("sms_retry3")}
                        value={
                          setting?.acSmsSchedule?.split(",").length >= 3
                            ? setting?.acSmsSchedule?.split(",")[2]
                            : "-1"
                        }
                      />
                    </Card>
                  </FormLayout>
                </Card>
              </FormLayout>
              <FormLayout>
                {whatsappEnabledCountry[0] && (
                  <Card sectioned title="Setup Abandoned Cart Whatsapp">
                    <div>
                    {setting.whatsappApprovalStatus != "approved"  && (
                      <div style={{ textAlign: "right" }}>
                        <Button
                          disabled={settingsLoading}
                          icon={RefreshMajor}
                          onClick={refreshSettings}
                        >
                          {I18n.t("admin.refresh")}
                        </Button>
                      </div>)
                      }
                      <EnableWhatsAppComp />
                    </div>

                    <Card sectioned title="Abandoned Cart Whatsapp Settings">
                      <Checkbox
                        label={
                          <span
                            dangerouslySetInnerHTML={{
                              __html: "Enable Whatsapp",
                            }}
                          />
                        }
                        helpText={
                          <>
                            Sends Whatsapp message to customer who did not
                            complete checkout but added items in Cart.
                            {/* Modifying
                            Whatsapp template may need approval from Facebook.{" "}
                            <Link
                              external
                              onClick={() =>
                                window.$crisp.push(["do", "chat:open"])
                              }
                            >
                              Chat with us
                            </Link>{" "}
                            for changing template. */}
                          </>
                        }
                        checked={setting.acWhatsapp}
                        disabled={setting.whatsappApprovalStatus !== "approved"}
                        onChange={handleSettingChange("acWhatsapp")}
                      />
                      <Select
                        label="Select discount type"
                        options={discountOptions}
                        helpText="Select if discount should be offered on Abandoned Cart"
                        onChange={handleSettingChange("discount_options")}
                        disabled={setting.whatsappApprovalStatus !== "approved"}
                        value={
                          setting?.selectedDiscount
                            ? setting?.selectedDiscount
                            : "0"
                        }
                      />
                      <FormLayout.Group>
                        {(() => {
                          if (setting.selectedDiscount === "1") {
                            return (
                              <Card sectioned title="Offer Discount">
                                <Checkbox
                                  label={
                                    <span
                                      dangerouslySetInnerHTML={{
                                        __html: "Enable Discount",
                                      }}
                                    />
                                  }
                                  helpText={
                                    <>
                                      Sends Whatsapp message with below Discount
                                      settings.
                                    </>
                                  }
                                  checked={setting.acWhatsappDiscoutEnabled}
                                  onChange={handleSettingChange(
                                    "acWhatsappDiscoutEnabled"
                                  )}
                                  disabled={
                                    setting.whatsappApprovalStatus !=="approved"
                                  }
                                />
                                <FormLayout.Group>
                                  <FormLayout>
                                    <TextField
                                      label={
                                        <span
                                          dangerouslySetInnerHTML={{
                                            __html: "Discount Value",
                                          }}
                                        />
                                      }
                                      placeholder="10 Percent"
                                      disabled={
                                        setting.whatsappApprovalStatus !=="approved"
                                      }
                                      value={setting.acWhatsappDiscount}
                                      helpText="For Example 10% or 10$"
                                      onChange={handleSettingChange(
                                        "acWhatsappDiscount"
                                      )}
                                      style={{ width: "50%" }}
                                    />
                                    <TextField
                                      label={
                                        <span
                                          dangerouslySetInnerHTML={{
                                            __html: "Discount Code",
                                          }}
                                        />
                                      }
                                      placeholder="10 Percent"
                                      value={setting.acWhatsappDiscountCode}
                                      disabled={
                                        setting.whatsappApprovalStatus !==
                                        "approved"
                                      }
                                      helpText="For Example SPRING_10 or SALE_10"
                                      onChange={handleSettingChange(
                                        "acWhatsappDiscountCode"
                                      )}
                                    />
                                  </FormLayout>

                                  <FormLayout>
                                    <img
                                      src="https://cdn.shopify.com/s/files/1/0743/3119/3628/files/WhatsApp_Image_2024-01-24_at_12.46.33_PM.jpg?v=1706080632"
                                      width="70%"
                                    />
                                  </FormLayout>
                                </FormLayout.Group>
                              </Card>
                            );
                          } else {
                            return (
                              // <Card sectioned title="Offer No Discount">
                                <img
                                  src="https://cdn.shopify.com/s/files/1/0743/3119/3628/files/whatsapp_prev.png?v=1695286638"
                                  width="70%"
                                />
                              // </Card>
                            );
                          }
                        })()}
                      </FormLayout.Group>
                       {/* <Card sectioned title="Select Time Preference for Whatsapp"> */}
                       <br/>
                      <Select
                        label="Send first Abandoned Checkout Whatsapp Message after"
                        options={options}
                        helpText="Set the time after which the FIRST Whatsapp message should be sent"
                        onChange={handleSettingChange("wp_retry1")}
                        disabled={setting.whatsappApprovalStatus !== "approved"}
                        value={
                          setting?.acWhatsappSchedule?.split(",").length >= 1
                            ? setting?.acWhatsappSchedule?.split(",")[0]
                            : "-1"
                        }
                      />

                      <Select
                        label="Send second Abandoned Checkout Whatsapp Message after"
                        options={options}
                        helpText="Set the time after which the SECOND Whatsapp message should be sent"
                        onChange={handleSettingChange("wp_retry2")}
                        disabled={setting.whatsappApprovalStatus !== "approved"}
                        value={
                          setting?.acWhatsappSchedule?.split(",").length >= 2
                            ? setting?.acWhatsappSchedule?.split(",")[1]
                            : "-1"
                        }
                      />
                      <Select
                        label="Send third Abandoned Checkout Whatsapp Message after"
                        options={options}
                        helpText="Set the time after which the THIRD Whatsapp message should be sent"
                        onChange={handleSettingChange("wp_retry3")}
                        disabled={setting.whatsappApprovalStatus !== "approved"}
                        value={
                          setting?.acWhatsappSchedule?.split(",").length >= 3
                            ? setting?.acWhatsappSchedule?.split(",")[2]
                            : "-1"
                        }
                      />
                    {/* </Card> */}
                    </Card>

                   
                  </Card>
                )}
              </FormLayout>
            </FormLayout.Group>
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

export default AbandonedCart;
