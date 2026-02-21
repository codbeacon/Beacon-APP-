import React, { useState, useContext, useEffect,useCallback } from "react";
import { StoreContext } from "../../Context/Store";
import {
  Card,
  Stack,
  Checkbox,
  DataTable,
  Button,
  ContextualSaveBar,
  Heading,
  Link,
  TextField,
  Select,
  TrapFocus,
  FormLayout,
  Banner,
  Toast
} from "@shopify/polaris";
import useApi from "../../Hooks/useApi";
import "../../../../assets/stylesheets/notification.css"; // Import the custom CSS
import EnableWhatsAppComp from "../EnableWhatsAppComp";
import I18n from "../../i18n-lang";
import { Icon } from "@shopify/polaris";
import { ChatMajor } from "@shopify/polaris-icons";
import CommonModal from "../CommonModal"; // Import the modal component

// WhatsApp SVG icon (no Polaris equivalent)
const WhatsAppIcon = ({ className, title, onClick }) => (
  <svg
    className={className}
    onClick={onClick}
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="#25D366"
    style={{ cursor: onClick ? 'pointer' : 'default' }}
    aria-label={title}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const NotificationSettingsTab = () => {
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

  const [resendToast, setResendToast] = useState(false);
  const toggleResendctive = useCallback(() => setResendToast((resendToast) => !resendToast), []);
  const [errorResponseTxt, setErrorResponseTxt] = useState('');
  const resendToastMarkup = resendToast ? (
    <Toast content={errorResponseTxt} onDismiss={toggleResendctive} />
  ) : null;

  const [wpButtonName, setWpButtonName] = useState("");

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

  const first_purchase_options = [
    { label: "Immediately", value: "-1" },
    { label: "30 Minutes", value: "30" },
    { label: "60 Minutes", value: "60" },
    { label: "12 Hours", value: "720" },
    { label: "24 Hours", value: "1440" },
    { label: "2 Days", value: "2880" },
    { label: "7 Days", value: "10080" },
    { label: "15 Days", value: "21600" },
    { label: "30 Days", value: "43200" },
  ];

  const discountOptions = [
    { label: "Offer No Discount", value: "0" },
    { label: "Offer Discount", value: "1" },
  ];

  const whatsappEnabledCountry = useState(
    process.env.WHATSAPP_COUNTRIES.split(",").includes(shop.country_code)
  );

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

    setting.whatsappApprovalStatus == "send_request"
      ? setWpButtonName("Request WhatsApp Approval")
      : setWpButtonName("WhatsApp Approval Status");
  }, []);

  const [modalActive, setModalActive] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [modalContent, setModalContent] = useState({
    title: "",
    primaryActionContent: "",
    primaryAction: () => {},
    secondaryActionContent: "Cancel",
    children: null,
  });

  const [{ data: apiData, loading, error }, saveSettings] = useApi(
    {
      url: `https://${process.env.APP_HOST}/settings`,
      method: "POST",
    },
    { manual: true }
  );

  const handleSettingChange = (key) => (value) => {
    // Handle SMS retries
    if (key === "sms_retry1") {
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
    if (key === "sms_retry2") {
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
    if (key === "sms_retry3") {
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
    if (key === "sms_retry1" || key === "sms_retry2" || key === "sms_retry3") {
      key = "acSmsSchedule";
    }

    // Handle WhatsApp retries
    if (key === "wp_retry1") {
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
    if (key === "wp_retry2") {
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
    if (key === "wp_retry3") {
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
    if (key === "wp_retry1" || key === "wp_retry2" || key === "wp_retry3") {
      key = "acWhatsappSchedule";
    }

    // Handle other specific keys
    if (key === "discount_options") {
      key = "selectedDiscount";
    }

    const newSetting = { ...setting, [key]: value };

    // Handle abandoned cart and WhatsApp discount enabling
    if (key === "abandonedCartEnabled") {
      newSetting.acSmsSchedule = value ? "3,-1,-1" : "-1,-1,-1";
    }
    if (key === "acWhatsappDiscoutEnabled" || key === "acWhatsapp") {
      newSetting.acWhatsappSchedule = value ? "3,-1,-1" : "-1,-1,-1";
    }

    setSetting(newSetting);

    if (!contextualBar) setContextualBar(true);
  };

  const handleOpenSMSModal = () => {
    const content = (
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
          autoFocus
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
    );
    setModalContent({
      title: "SMS Time Preference",
      primaryActionContent: "Close",
      primaryAction: () => setModalActive(false),
      children: content,
    });
    setModalType("sms_schedule");
    setModalActive(true);
  };

  const handleOpenWhatsAppScheduleModal = () => {
    const content = (
      <Card
        className="modal-image"
        sectioned
        title="Select Time Preference for Whatsapp"
      >
        <Banner
            status='warning'
            title='Each reminder must have 24 HOURS GAP'
          >
            <div dangerouslySetInnerHTML={{
              __html: 'As per new Meta policy -  Same Customer cant receive more than 1 Marketing message within 24 hours window. Read about official Meta <a target="_blank" href="https://developers.facebook.com/docs/whatsapp/cloud-api/guides/send-message-templates#per-user-marketing-template-message-limits"> Message limits </a>'
            }} />

          </Banner>   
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
          autoFocus
        />
        <br/>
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
        <br/>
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
      </Card>
    );
    setModalContent({
      title: "WhatsApp Time Preference",
      primaryActionContent: "Close",
      primaryAction: () => setModalActive(false),
      children: content,
    });
    setModalType("whatsapp_schedule");
    setModalActive(true);
  };


  const handleOpenWhatsAppFirstTimeModal = () => {
    const content = (
      <>
      <Card
        className="modal-image"
        sectioned
        title="Select Time Preference for first time purchase Whatsapp"
      >


        <br />
        <Select
          label="Schedule time for first time purchase"
          options={first_purchase_options}
          helpText="Sends Whatsapp after the configured time post first time purchase from customer"
          onChange={handleSettingChange("firstPurchaseSchedule")}
          disabled={setting.whatsappApprovalStatus !== "approved"}
          value={
            setting?.firstPurchaseSchedule?.split(",").length >= 1
              ? setting?.firstPurchaseSchedule?.split(",")[0]
              : "-1"
          }
          autoFocus
        />

      </Card>
      <Card className="modal-image"
        sectioned
        title="Configure discount settings">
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
            disabled={setting.whatsappApprovalStatus !== "approved"}
            value={setting?.firstPurchaseDiscountOff}
            helpText="For Example 10% or 10$"
            onChange={handleSettingChange("firstPurchaseDiscountOff")}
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
            value={setting?.firstPurchaseDiscountCode}
            disabled={setting.whatsappApprovalStatus !== "approved"}
            helpText="For Example SPRING_10 or SALE_10"
            onChange={handleSettingChange("firstPurchaseDiscountCode")}
          />
        </FormLayout>
      </Card>
      </>
    );
    setModalContent({
      title: "First Time Purchase Configuration",
      primaryActionContent: "Close",
      primaryAction: () => setModalActive(false),
      children: content,
    });
    setModalType("whatsapp_first_time");
    setModalActive(true);
  };



  const handleOpenWhatsAppDiscountModal = () => {
    const content = (
      <Card className="modal-image" sectioned title="WhatsApp Time Preference">
        <br />
        <Select
          label="Select discount type"
          options={discountOptions}
          helpText="Select if discount should be offered on Abandoned Cart"
          onChange={handleSettingChange("discount_options")}
          disabled={setting.whatsappApprovalStatus !== "approved"}
          value={setting?.selectedDiscount ? setting?.selectedDiscount : "0"}
          autoFocus
        />
        <br />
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
                      <>Sends Whatsapp message with below Discount settings.</>
                    }
                    checked={setting?.acWhatsappDiscoutEnabled}
                    onChange={handleSettingChange("acWhatsappDiscoutEnabled")}
                    disabled={setting.whatsappApprovalStatus !== "approved"}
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
                        disabled={setting.whatsappApprovalStatus !== "approved"}
                        value={setting?.acWhatsappDiscount}
                        helpText="For Example 10% or 10$"
                        onChange={handleSettingChange("acWhatsappDiscount")}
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
                        value={setting?.acWhatsappDiscountCode}
                        disabled={setting.whatsappApprovalStatus !== "approved"}
                        helpText="For Example SPRING_10 or SALE_10"
                        onChange={handleSettingChange("acWhatsappDiscountCode")}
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
                <></>
                // <Card sectioned title="Offer No Discount">
                // <img
                //   src="https://cdn.shopify.com/s/files/1/0743/3119/3628/files/whatsapp_prev.png?v=1695286638"
                //   width="70%"
                // />
                // </Card>
              );
            }
          })()}
        </FormLayout.Group>
      </Card>
    );

    setModalContent({
      title: "WhatsApp Time Preference",
      primaryActionContent: "Close",
      primaryAction: () => setModalActive(false),
      children: content,
    });
    setModalType("whatsapp_discount");
    setModalActive(true);
  };

  useEffect(() => {
    const openModal = () => {
      switch (modalType) {
        case "whatsapp_schedule":
          handleOpenWhatsAppScheduleModal();
          break;
        case "whatsapp_discount":
          handleOpenWhatsAppDiscountModal();
          break;
        case "sms_schedule":
          handleOpenSMSModal();
          break;
        case "whatsapp_first_time":
          handleOpenWhatsAppFirstTimeModal();
          break;
        // Add more cases for other modal types as needed
        default:
          // Handle default case or do nothing
          break;
      }
    };

    if (modalActive) {
      openModal();
    }
  }, [modalActive, modalType, setting]);

  const handleSubmit = async () => {
    const resp = await saveSettings({ data: setting });
    //debugger;
    if (resp?.status === 200) {
      setContextualBar(false);
      setBanner({
        active: true,
        status: "success",
        text: I18n.t("admin.settings_saved"),
      });
    } else {
      //debugger;
      setBanner({
        active: true,
        status: "warning",
        text: I18n.t("admin.something_went_wrong"),
      });
      setErrorResponseTxt(error?.response?.data || 'Something went wrong, please try again.');
      setResendToast(true)
    }
  };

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
  return (
    <>
      {" "}
      {resendToastMarkup}
      <Stack vertical spacing="loose">
        <Card sectioned className="settings-card">
          <Card.Section>
            <Stack vertical>
              <Stack distribution="equalSpacing" alignment="center">
                <Heading>Customer Notifications</Heading>
                <p>
                <medium>
                  <b>
                 Build brand & trust by connecting with your customer by enabling below automated notifications.
                 </b>
                </medium>
                  </p>
                <Button
                  accessibilityLabel={wpButtonName}
                  primary={wpButtonName === "Request WhatsApp Approval"}
                  onClick={() => {
                    setModalContent({
                      title: "WhatsApp Approval Status",
                      primaryActionContent: "Close",
                      // secondaryActionContent: "Cancel",
                      primaryAction: () => {
                        // Add your logic here
                        setModalActive(false);
                      },
                      children: (
                        <p>
                          <EnableWhatsAppComp />
                        </p>
                      ),
                    });
                    setModalType("approve_whatsapp");
                    setModalActive(true);
                  }}
                >
                  {wpButtonName}
                </Button>
              </Stack>
            </Stack>
          </Card.Section>
          <DataTable
            columnContentTypes={["text", "text", "text", "text"]}
            headings={[
              "Notification/Event Type",
              "SMS Notification",
              "WhatsApp Notification",
              "Preview",
            ]}
            rows={[
              [
                <div>
                  <p>
                    <b>Order Confirmation</b>
                  </p>
                  <p>
                    <small>
                      Sends message(SMS or Whatsapp) when order is placed
                      successfully to customer. Increases engagment and builds
                      trust with customer.
                    </small>
                  </p>
                </div>,
                <Checkbox
                  label=""
                  checked={setting?.confirmationSmsEnabled}
                  onChange={handleSettingChange("confirmationSmsEnabled")}
                />,
                <Checkbox
                  label=""
                  checked={setting?.confirmationWhatsapp}
                  onChange={handleSettingChange("confirmationWhatsapp")}
                  disabled={setting.whatsappApprovalStatus !== "approved"}
                />,
                <div style={{ cursor: "pointer" }}>
                  <span
                    className="icon-xl"
                    title="preview sms"
                    aria-label="preview sms"
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setModalContent({
                        title: "SMS Preview",
                        primaryActionContent: "Close",
                        primaryAction: () => setModalActive(false),
                        children: (
                          <p>
                            {" "}
                            <TextField
                              disabled={true}
                              onBlur={() => setTemplateFocus(false)}
                              focused={templateFocus}
                              label="SMS Preview"
                              value={setting?.orderConfirmationTemplate}
                              //onChange={handleSettingChange("abandonedTemplate")}
                              placeholder={process.env.CONFIRMATION_TEMPLATE}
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
                          </p>
                        ),
                      });
                      setModalActive(true);
                      setModalType("order_confirmation_sms");
                    }}
                  ><Icon source={ChatMajor} /></span>
                  &nbsp;
                  <WhatsAppIcon
                    className="icon-xl"
                    title="preview whatsapp"
                    onClick={() => {
                      setModalContent({
                        title: "WhatsApp Preview",
                        primaryActionContent: "Close",
                        primaryAction: () => setModalActive(false),
                        children: (
                          <img
                            src="https://cdn.shopify.com/s/files/1/0743/3119/3628/files/x4SVNU.png?v=1701069271"
                            className="modal-image"
                          />
                        ),
                      });
                      setModalActive(true);
                      setModalType("order_confirmation_whatsapp");
                    }}
                  />
                </div>,
              ],
              [
                <div>
                  <p>
                    <b>Order Fulfilment/Tracking</b>
                  </p>
                  <p>
                    <small>
                      Sends message(SMS or Whatsapp) when order is marked as
                      fulfilled (via Shopify or 3rd party Shipping Service) to
                      customer with tracking details. Increases delivery success
                      rate significantly.
                    </small>
                  </p>
                </div>,
                <Checkbox
                  label=""
                  checked={setting?.enableFulfilmentMessage}
                  onChange={handleSettingChange("enableFulfilmentMessage")}
                />,
                <Checkbox
                  label=""
                  checked={setting?.fulfilmentWhatsapp}
                  onChange={handleSettingChange("fulfilmentWhatsapp")}
                  disabled={setting.whatsappApprovalStatus !== "approved"}
                />,
                <div style={{ cursor: "pointer" }}>
                  <span
                    className="icon-xl"
                    title="preview sms"
                    aria-label="preview sms"
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setModalContent({
                        title: "SMS Preview",
                        primaryActionContent: "Close",
                        primaryAction: () => setModalActive(false),
                        children: (
                          <p>
                            {" "}
                            <TextField
                              disabled={true}
                              onBlur={() => setTemplateFocus(false)}
                              focused={templateFocus}
                              label="SMS Preview"
                              value={setting?.fulfilmentTemplate}
                              //onChange={handleSettingChange("abandonedTemplate")}
                              placeholder="Thanks for your order number {{number}} with {{store}}, your order is now being shipped."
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
                          </p>
                        ),
                      });
                      setModalActive(true);
                      setModalType("order_fulfilment_sms");
                    }}
                  ><Icon source={ChatMajor} /></span>
                  &nbsp;
                  <WhatsAppIcon
                    className="icon-xl"
                    title="preview whatsapp"
                    onClick={() => {
                      setModalContent({
                        title: "WhatsApp Preview",
                        primaryActionContent: "Close",
                        primaryAction: () => setModalActive(false),
                        children: (
                          <img
                            src="https://cdn.shopify.com/s/files/1/0743/3119/3628/files/b.png?v=1701082382"
                            className="modal-image"
                          />
                        ),
                      });
                      setModalActive(true);
                      setModalType("order_fulfilment_whatsapp");
                    }}
                  />
                </div>,
              ],
              [
                <div>
                  <p>
                    <b>Abandoned Checkout</b>
                  </p>
                  <p>
                    <small>
                      Sends message(SMS or Whatsapp) when customer adds items in
                      cart but did NOT completed the order. This reminds
                      customer/Potential buyer to complete the order by sending
                      link where they left checkout.{" "}
                      <b>
                        Increase conversion by adding Discount and Sending
                        reminders.
                      </b>{" "}
                    </small>
                  </p>
                </div>,
                <>
                  <Checkbox
                    label=""
                    checked={setting.abandonedCartEnabled}
                    onChange={handleSettingChange("abandonedCartEnabled")}
                  />
                  <br />

                  <Link onClick={handleOpenSMSModal}>Configure Reminders</Link>
                </>,
                <>
                  <Checkbox
                    label=""
                    checked={setting.acWhatsapp}
                    disabled={setting.whatsappApprovalStatus !== "approved"}
                    onChange={handleSettingChange("acWhatsapp")}
                  />
                  <br />

                  <>
                    <Link onClick={() => handleOpenWhatsAppScheduleModal()}>
                      Configure Reminders
                    </Link>
                    <br />
                    <Link onClick={() => handleOpenWhatsAppDiscountModal()}>
                      Configure Discount
                    </Link>
                  </>
                </>,
                <div style={{ cursor: "pointer" }}>
                  <span
                    className="icon-xl"
                    title="preview sms"
                    aria-label="preview sms"
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setModalContent({
                        title: "SMS Preview",
                        primaryActionContent: "Close",
                        primaryAction: () => setModalActive(false),
                        children: (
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
                        ),
                      });
                      setModalActive(true);
                      setModalType("abandoned_checkout_sms");
                    }}
                  ><Icon source={ChatMajor} /></span>
                  &nbsp;
                  <WhatsAppIcon
                    className="icon-xl"
                    title="preview whatsapp"
                    onClick={() => {
                      setModalContent({
                        title: "WhatsApp Preview",
                        primaryActionContent: "Close",
                        primaryAction: () => setModalActive(false),
                        children: (
                          <p>
                            {(() => {
                              if (setting.selectedDiscount === "1") {
                                return (
                                  <img
                                    src="https://cdn.shopify.com/s/files/1/0743/3119/3628/files/WhatsApp_Image_2024-01-24_at_12.46.33_PM.jpg?v=1706080632"
                                    className="modal-image"
                                  />
                                );
                              } else {
                                return (
                                  <img
                                    src="https://cdn.shopify.com/s/files/1/0743/3119/3628/files/whatsapp_prev.png?v=1695286638"
                                    className="modal-image"
                                  />
                                );
                              }
                            })()}
                          </p>
                        ),
                      });
                      setModalActive(true);
                      setModalType("preabandoned_checkout_whatsapp");
                    }}
                  />
                </div>,
              ],
              [
                <div>
                  <p>
                    <b>First Time Purchase</b>
                  </p>
                  <p>
                    <small>
                      Sends message(Whatsapp) when customer places first order by offering them discount so that it can help attract more sales.
                      <b>
                        Increase conversion by adding Discount and schedule as per your need.
                      </b>{" "}
                    </small>
                  </p>
                </div>,
                <>
                  <div>N/A</div>
                </>,
                <>
                  <Checkbox
                    label=""
                    checked={setting.firstPurchaseWhatsappEnabled}
                    disabled={setting.whatsappApprovalStatus !== "approved"}
                    onChange={handleSettingChange("firstPurchaseWhatsappEnabled")}
                  />
                  <br />

                  <>
                    <Link onClick={() => handleOpenWhatsAppFirstTimeModal()}>
                      Schedule & Configure
                    </Link>
                  </>
                </>,
                

                
                
                  <WhatsAppIcon
                    className="icon-xl"
                    title="preview whatsapp"
                    onClick={() => {
                      setModalContent({
                        title: "WhatsApp Preview",
                        primaryActionContent: "Close",
                        primaryAction: () => setModalActive(false),
                        children: (
                          <p>
                            {(() => {

                                return (
                                  <img
                                    src="https://cdn.shopify.com/s/files/1/0743/3119/3628/files/first_time.jpg?v=1725947923"
                                    className="modal-image"
                                  />
                                );
                            })()}
                          </p>
                        ),
                      });
                      setModalActive(true);
                      setModalType("preabandoned_checkout_whatsapp");
                    }}
                  />
                ,
              ],
            ]}
          />
        </Card>
      </Stack>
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
      <CommonModal
        open={modalActive}
        onClose={() => setModalActive(false)}
        title={modalContent.title}
        primaryActionContent={modalContent.primaryActionContent}
        primaryAction={modalContent.primaryAction}
      >
        {modalContent.children}
      </CommonModal>
    </>
  );
};

export default NotificationSettingsTab;
