import React, { useState, useCallback, useContext, Suspense,useEffect } from "react";
import Api from "../Services/Api";
import { camelizeKeys } from "humps";
import useAxios from "axios-hooks";
import { StoreContext } from "../Context/Store";
import "../../../assets/stylesheets/notification.css"; // Import the custom CSS
import {
  Layout,
  Card,
  Form,
  FormLayout,
  SettingToggle,
  DisplayText,
  Checkbox,
  Banner,
  Page,
  RangeSlider,
  TextField,
  Button,
  Link,
  Select,
  Tooltip,
  Icon,
  TextContainer,
  Collapsible,
  Stack,
  Spinner,
  Caption,
  TextStyle,
  Heading,
  Subheading,
  List,
  ContextualSaveBar,
  ProgressBar,
  Badge,
  RadioButton,
  DescriptionList,
  ButtonGroup,
} from "@shopify/polaris";
import { CircleInformationMajor } from "@shopify/polaris-icons";
import useApi from "../Hooks/useApi";
import TestOtp from "./TestOtp";
import I18n from "../i18n-lang";
import SmsTemplateHelp from "./SmsTemplateHelp";
// import isGSM from '../Lib/IsGSM';
import Splitter from "twilio-split-sms";
import { MobileAcceptMajor, CircleTickMajor } from "@shopify/polaris-icons";
import Recommended from "./Recommended";
const RecommendedShippingPhone = React.lazy(() =>
  import(
    /* webpackMode: "lazy", webpackChunkName: "cod-fee-loader" */
    "./RecommendedShippingPhone"
  )
);

// import RecommendedShippingPhone from "./RecommendedShippingPhone";
import GettingStarted from "./GettingStarted";
import PostOrderOTPWizard from "./PostOrderOTPWizard";

const Settings = () => {
  const {
    loading: [loading, setLoading],
    plan: [plan, setPlan],
    shop: [shop, setShop],
    setting: [setting, setSetting],
    tab: [tab, setTab],
    templateFocus: [templateFocus, setTemplateFocus],
    contextualBar: [contextualBar, setContextualBar],
    crispUrl,
    twilioPricing,
    isPrepaidEnabled,
  } = useContext(StoreContext);
  const prepaidTabIncrement = isPrepaidEnabled ? 1 : 0;
  const whatsappEnabledCountry = useState(
    process.env.WHATSAPP_COUNTRIES.split(",").includes(shop.country_code)
  );
  const [justChanged, setJustChanged] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [banner, setBanner] = useState({
    status: "warning",
    title: "Your account is running in test mode",
    message: (
      <div
        dangerouslySetInnerHTML={{
          __html:
            "You have not enabled billing right now - Your account will be locked <b> after 3 orders.</b>",
        }}
      />
    ),
    action: {
      content: "Enable now",
      onAction: () => setTab(6 + prepaidTabIncrement),
    },
  });

  const [isMsg91Country, setIsMsg91Country] = useState(
    process.env.MSG_91_SPECIAL_COUNTRIES.split(",").includes(shop.country_code)
  );

  const defaultIcon = <Icon source={MobileAcceptMajor} color="highlight" />;

  const FeatureLink = ({
    url,
    onClick,
    icon = defaultIcon,
    text,
    external = false,
  }) => {
    return (
      <div
        style={{
          cursor: "pointer",
          display: "flex",
          gap: "0 1.6rem",
          alignItems: "center",
          justifyContent: "start",
        }}
      >
        <span>{icon}</span>
        <Link url={url} onClick={onClick} external={external}>
          {text}
        </Link>
      </div>
    );
  };



  const handleSettingChange = (key) => (value) => {
    if (key === "retry" || key === "autoCancel") {
      value = parseInt(value);
    }
    setSetting({
      ...setting,
      [key]: value,
    });
    !isDirty && setIsDirty(true);
    setJustChanged(true);
  };

  const handleSubmit = useCallback(
    (_event) => {
      setLoading(true);
      Api.post("/settings", setting)
        .then((response) => {
          setIsDirty(false);
          setSetting(response.data);
          setJustChanged(false);
        })
        .catch((error) => {
          console.log(error);
        })
        .then(() => {
          // always executed
          setLoading(false);
        });
    },
    [setting, setIsDirty]
  );

  const bannerMarkup =
    !justChanged && setting.sms && !shop.charge_id ? (
      <div
        style={{ marginBottom: 10 }}
        onClick={() => setTab(5 + prepaidTabIncrement)}
      >
        <Banner
          status={banner.status || "info"}
          action={banner.action}
          secondaryAction={banner.secondaryAction}
          title={banner.title}
        >
          <div>{banner.message}</div>
        </Banner>
      </div>
    ) : null;

  const [active, setActive] = useState(false);

  const [open, setOpen] = useState(true);
  const [openBilling, setOpenBilling] = useState(false);
  const [openSeamless, setOpenSeamless] = useState(false);
  const [openTesting, setOpenTesting] = useState(false);
  const [openShippingPhone, setOpenShippingPhone] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [completedStep, setCompletedStep] = useState(0);
  const [isNewTypOspActive, setIsNewTypOspActive] = useState(false);

  const [
    { data: profileData, loading: profileDataLoading, profileDataError },
    getCheckoutProfile,
  ] = useApi(
    {
      url: `https://${process.env.APP_HOST}/settings/get_published_checkout_profile`,
      method: "GET",
    },
    { manual: true }
  );
  const loadCheckoutProfile = () => {
    getCheckoutProfile()
      .then((resp) => {
        setIsNewTypOspActive(
          resp?.data?.checkoutProfile?.typOspPagesActive || false
        );
      })
      .catch();
  };

  useEffect(() => {
    if (profileData == undefined) {
      loadCheckoutProfile();
    }
  }, [profileData]);

  const handleNextButton = (step) => (value) => {
    setWizardStep(step);
  };

  const handleOpenToggle = useCallback(() => setOpen((open) => !open), []);
  const handleBillingToggle = useCallback(
    () => setOpenBilling((openBilling) => !openBilling),
    []
  );
  const handleSeamlessToggle = useCallback(
    () => setOpenSeamless((openSeamless) => !openSeamless),
    []
  );
  const handleTestingToggle = useCallback(
    () => setOpenTesting((openTesting) => !openTesting),
    []
  );
  const handleShippingPhoneToggle = useCallback(
    () => setOpenShippingPhone((openShippingPhone) => !openShippingPhone),
    []
  );

  const shopId = `${shop.id}`;

  const [orderLink, setOrderLink] = useState("");
  const [testOrderLoading, setTestOrderLoading] = useState(false);

  const testApp = () => {
    setTestOrderLoading(true);
    createTestOrder()
      .then((resp) => {
        setTestOrderLoading(false);
        if (resp.status === 200) {
          console.log(resp);
          setOrderLink(resp.data.url);
        } else {
          console.log(resp);
        }
      })
      .catch((e) => setTestOrderLoading(false));
  };

  const [{ data: orderData, testLoading, error }, createTestOrder] = useApi(
    {
      url: "/settings/test_order",
      method: "GET",
    },
    { manual: true }
  );

  const options = [
    { label: "Never", value: -1 },
    { label: "3 Minutes", value: 3 },
    { label: "5 Minutes", value: 5 },
    { label: "10 Minutes", value: 10 },
    { label: "15 Minutes", value: 15 },
    { label: "30 Minutes", value: 30 },
    { label: "60 Minutes", value: 60 },
    { label: "12 Hours", value: 720 },
    { label: "24 Hours", value: 1440 },
    { label: "48 Hours", value: 2880 },
    { label: "72 Hours", value: 4320 },
  ];

  const handleAdvanceedSubmit = async () => {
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
      {/* <GettingStarted/> */}
      {/* {!setting.sms && !setting.locked && (
        <>
          <Banner
            status='info'
            title='Big saving on shipping cost'
          >
            <div dangerouslySetInnerHTML={{
              __html: 'Our records shows that averge merchant saved <b> 140-160 USD </b> in last 30 days by cancelling fake COD orders.'
                      +' <b>Enable the app now.</b>'
            }} />
          </Banner>
          <br />
          </>)
        } */}
      {setting.locked && shop.charge_id && (
        <>
          <Banner
            status="critical"
            title={
              setting.locked && shop.reviewed
                ? "Account Locked - Capped amount exceeded threshold for this month"
                : "Account locked - account will be unlocked once we receive first payment."
            }
          >
            <div
              dangerouslySetInnerHTML={{
                __html:
                  setting.locked && shop.reviewed
                    ? 'Capped amount exceeded for this month, please increase your capped amount  <a href="https://' +
                      shop.shopify_domain +
                      '/admin/settings/billing/subscriptions">here</a>'
                    : I18n.t("admin.react_out_locked_desc"),
              }}
            />
          </Banner>
          <br />
        </>
      )}
      {setting.locked && !shop.charge_id && (
        <>
          <Banner
            status="critical"
            title={"Account locked as test order quota exceeded"}
          >
            <div
              dangerouslySetInnerHTML={{
                __html:
                  "Your test order quota is exceeded max limit, please subscribe to unlock.",
              }}
            />
          </Banner>
          <br />
        </>
      )}
      {!shop.charge_id && setting.sms && !setting.locked && (
        <>
          {/* Enable billing */}
          {bannerMarkup}
        </>
      )}
      {/* {  setting.sms && (!setting.isCheckoutDone || !setting.isShippingPhoneDone) &&  (
              <>
                <Banner
                  status='warning'
                  title='You still have not completed all the recommended steps'
                >
                  <div dangerouslySetInnerHTML={{
                    __html: 'Complete all the below steps and increase order verification rate now'
                  }} />
                </Banner>
                <br />
                </>)
            } */}
      {/* { !setting.locked && setting.sms && setting.isCheckoutDone && setting.isShippingPhoneDone &&  (
              <>
                <Banner
                  status='success'
                  title='You have successfully enabled the app by completing all steps'
                >
                  <div dangerouslySetInnerHTML={{
                    __html: 'Great job - The app is enabled and running.'
                  }} />
                </Banner>
                <br />
                </>)
              } */}

      <Heading>Setup Progress</Heading>
      <div style={{ width: 225 }}>
        {/* <ProgressBar progress={((setting.sms==true?1:0)+(setting.isCheckoutDone==true?1:0) + (setting.isShippingPhoneDone==true?1:0))*33.33} /> */}
        <ProgressBar
          progress={
            ((setting.sms == true ? 1 : 0) +
              (setting.isCheckoutDone == true ? 1 : 0)) *
            50.0
          }
        />
        <TextStyle variation="subdued">
          {/* {(setting.sms==true?1:0)+(setting.isCheckoutDone?1:0) + (setting.isShippingPhoneDone?1:0)}/3 steps completed. */}
          {(setting.sms == true ? 1 : 0) + (setting.isCheckoutDone ? 1 : 0)}/2
          steps completed.
        </TextStyle>
      </div>
      <FormLayout.Group>
        <ButtonGroup segmented>
          <Button
            size={wizardStep == 1 ? "medium" : "slim"}
            outline
            onClick={handleNextButton(1)}
          >
            1 - Activate OTP
          </Button>
          <Button
            size={wizardStep == 2 ? "medium" : "slim"}
            outline
            onClick={handleNextButton(2)}
          >
            {isNewTypOspActive? "2 - Enable in Theme" : "2 - Boost Performance"}
          </Button>
          {/* <Button size={wizardStep==3?'medium':'slim'} outline onClick={handleNextButton(3)}>3 - Phone number Mandatory</Button> */}
          {!isNewTypOspActive && <Button
            size={wizardStep == 3 ? "medium" : "slim"}
            outline
            onClick={handleNextButton(3)}
          >
            3 - Live Test
          </Button>
          }
          <Button
            size={wizardStep == 4 ? "medium" : "slim"}
            outline
            onClick={handleNextButton(4)}
          >
             OTP advanced settings
          </Button>
          {isNewTypOspActive && <Button
            size={wizardStep == 40 ? "medium" : "slim"}
            outline
            onClick={handleNextButton(40)}
          >

             OTP Form Settings
          </Button>
          }
        </ButtonGroup>
        <FormLayout.Group>
          <Link
            external
            onClick={() => window.$crisp.push(["do", "chat:open"])}
          >
            Get free 1-1 Setup Support - Chat with us Now
          </Link>
          <Link
            external
            url="https://www.notion.so/codking/0feef35c0ec64875a1ecb9ec24de92e3?v=9ecb40d565f84b1a9e7e8c2d1656fc6f&p=d0969e70a7e8401da5e1f79e7e42648b&pm=s"
          >
            How to setup OTP verification?
          </Link>
        </FormLayout.Group>
      </FormLayout.Group>
      {isDirty && (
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
            onAction: () => setIsDirty(false),
          }}
        />
      )}
      {/* <Button primary>Request COD to Prepaid Feature</Button>       */}
      <br />
      <Layout>
        <Layout.Section>
          {wizardStep == 1 && (
            <>
              <Card sectioned>
                <Stack vertical>
                  {/* <FormLayout>
          <FormLayout.Group>
           */}
                  {/* <Button
            onClick={handleOpenToggle}
            ariaExpanded={open}
            ariaControls="basic-collapsible"
            disclosure='down'
          > */}
                  Step 1 - Activate OTP verification of Orders
                  {/* </Button> */}
                  {/* <Stack>
            <Badge status={setting.sms===true?"success":"critical"} >{setting.sms===true?'Completed':'InComplete'}</Badge>
          </Stack>
          <Icon
            source={CircleTickMajor}
            color={setting.sms?"success":"subdued"}
          /> 
          </FormLayout.Group>
          </FormLayout> */}
                  {/* <Collapsible
            open={open}
            id="basic-collapsible"
            transition={{duration: '500ms', timingFunction: 'ease-in-out'}}
            expandOnPrint
          > */}
                  <Form onSubmit={handleSubmit}>
                    <FormLayout>
                      <FormLayout.Group>
                        <Checkbox
                          label={
                            <span
                              dangerouslySetInnerHTML={{
                                __html: I18n.t("admin.activate_sms"),
                              }}
                            />
                          }
                          helpText="Asks customer to enter OTP (One time password) send to their mobile via SMS or Whatsapp after placing cash on delivery order."
                          checked={setting.sms}
                          onChange={handleSettingChange("sms")}
                        />

                        <Link
                          onClick={() => {
                            setTab(8 + prepaidTabIncrement);
                            0;
                          }}
                        >
                          Advanced OTP Settings
                        </Link>
                      </FormLayout.Group>
                      <FormLayout.Group>
                        <FormLayout>
                          <Select
                            label="Auto cancel orders if not verified"
                            options={options}
                            helpText="This will cancel all unverified COD orders after selected time & recovers inventory."
                            onChange={handleSettingChange("autoCancel")}
                            value={setting.autoCancel}
                          />
                          <Checkbox
                            label={
                              <span
                                dangerouslySetInnerHTML={{
                                  __html: "Notify customer on cancelation",
                                }}
                              />
                            }
                            disabled={
                              parseInt(setting.autoCancel) < 0 ? true : false
                            }
                            helpText="Send SMS to customer when order is auto canceled so that customer can place new order."
                            checked={setting.cancelNotifEnabled}
                            onChange={handleSettingChange("cancelNotifEnabled")}
                          />

                          <Checkbox
                            label={
                              <span
                                dangerouslySetInnerHTML={{
                                  __html: "Delete the Order itself",
                                }}
                              />
                            }
                            disabled={
                              parseInt(setting.autoCancel) < 0 ? true : false
                            }
                            helpText="Deletes the Order from Shopify.No traces of order will be found."
                            checked={setting.autoDelete}
                            onChange={handleSettingChange("autoDelete")}
                          />
                        </FormLayout>
                        <FormLayout>
                          <Select
                            label="Retry after"
                            options={options}
                            helpText="This will send retry message with verification link for unverified orders. Should be less than auto-cancel time."
                            onChange={handleSettingChange("retry")}
                            value={setting.retry}
                          />
                          {/* {whatsappEnabledCountry[0] && (
                            <Checkbox
                              label={
                                <span
                                  dangerouslySetInnerHTML={{
                                    __html: "Enable Whatsapp Notification",
                                  }}
                                />
                              }
                              helpText='Shows "Get OTP on Whatsapp button" on verification page and retries on Whatsapp with verification link for unverified orders if retry is enabled.'
                              checked={setting.whatsappEnabled}
                              onChange={handleSettingChange("whatsappEnabled")}
                            />
                          )} */}
                          {/* <TextField
                    label="Shipping cost per order in USD"
                    value={setting.shippingCost}
                    onChange={handleSettingChange('shippingCost')}
                    placeholder={50}
                    type='number'
                    min={0}
                    step={1}
                    helpText='This is just for analytics purpose and will not be displayed to customer, to compute how much the app saved on shipping cost'
                  /> */}
                          <TextField
                            disabled={true}
                            onBlur={() => setTemplateFocus(false)}
                            focused={templateFocus}
                            label="SMS Preview"
                            value={setting.template}
                            onChange={handleSettingChange("template")}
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
                        </FormLayout>
                        <Card title="FREQUENTLY ASKED QUESTIONS?" sectioned>
                          <Stack vertical>
                            <b>Question: How does OTP Verification work?</b>
                            <p>
                              <b>Answer: </b>
                              <i>
                                {" "}
                                For COD Orders - An OTP box is shown and SMS is
                                sent to customer's Mobile Number. On
                                verification - App attaches COD-Verified tag to
                                order so that merchants can filter the
                                unverified orders and save on Shipping Cost.
                              </i>
                            </p>

                            <b>
                              Question: Can I have OTP verification before order
                              is placed?
                            </b>
                            <p>
                              <b>Answer: </b>
                              <i>
                                Yes, Now OTP verification can be done on Cart
                                Page (Before Order is placed). Check{" "}
                                <b>View Other OTP Placement Options</b> on top of
                                Page.
                              </i>
                            </p>
                          </Stack>
                        </Card>
                      </FormLayout.Group>
                      {!true && (
                        <FormLayout.Group>
                          <SmsTemplateHelp />
                        </FormLayout.Group>
                      )}

                      <div
                        style={{
                          float: "right",
                        }}
                      >
                        <Button onClick={handleNextButton(2)} primary>
                          Next Step
                        </Button>
                      </div>
                    </FormLayout>
                  </Form>
                  {/* {
          setting.provider && setting.providerApiKey && (
            <Layout.Section secondary>
              <SmsTemplateHelp />
              <TestOtp />
            </Layout.Section>
        )} */}
                </Stack>
              </Card>
            </>
          )}

          {wizardStep == 2 && (
            <>
              <Checkbox
                label={
                  <span
                    dangerouslySetInnerHTML={{
                      __html: "I have <b>done this</b>.",
                    }}
                  />
                }
                checked={setting.isCheckoutDone}
                onChange={handleSettingChange("isCheckoutDone")}
              />
              <Card sectioned>
                <PostOrderOTPWizard />
                <Stack vertical>
                  {/* <FormLayout>
          <FormLayout.Group> */}
                  {/* <Button
            onClick={handleSeamlessToggle}
            ariaExpanded={openSeamless}
            ariaControls="basic-collapsible"
            disclosure='down'
          > */}
                  {/* Step 2 - Boost Performance */}
                  {/* </Button> */}
                  {/* <Stack>
            <Badge status={setting.isCheckoutDone===true?"success":"critical"}>{setting.isCheckoutDone===true?'Completed':'InComplete'}</Badge>
          </Stack>
          <Icon
            source={CircleTickMajor}
            color={setting.isCheckoutDone?"success":"subdued"}
          /> 
          
          </FormLayout.Group>
          </FormLayout> */}
                  {/* <Collapsible
            open={openSeamless}
            id="basic-collapsible"
            transition={{duration: '500ms', timingFunction: 'ease-in-out'}}
            expandOnPrint
          > */}
                  <div
                    style={{
                      float: "right",
                      marginLeft: 10,
                      marginTop: 16
                    }}
                  >
                    <Button onClick={handleNextButton(3)} primary>
                      Next Step
                    </Button>
                  </div>
                  {/* </Collapsible> */}
                </Stack>
              </Card>
            </>
          )}
          {wizardStep == 30 && (
            <>
              <Card sectioned>
                <Stack vertical>
                  <Checkbox
                    label={
                      <span
                        dangerouslySetInnerHTML={{
                          __html: "I have <b>done this</b>.",
                        }}
                      />
                    }
                    checked={setting.isShippingPhoneDone}
                    onChange={handleSettingChange("isShippingPhoneDone")}
                  />
                  <div>
                    <Suspense
                      fallback={
                        <div style={{ height: "100px" }}>
                          <Spinner accessibilityLabel="cod fees" size="large" />
                          ;
                        </div>
                      }
                    >
                      <RecommendedShippingPhone />
                    </Suspense>
                  </div>

                  <div
                    style={{
                      float: "right",
                    }}
                  >
                    <Button onClick={handleNextButton(4)} primary>
                      Proceed to Live Test
                    </Button>
                  </div>
                  {/* </Collapsible> */}
                </Stack>
              </Card>
            </>
          )}
          {wizardStep == 3 && (
            <>
              <Card sectioned>
                <FormLayout>
                  {/* <Button
            onClick={handleTestingToggle}
            ariaExpanded={openTesting}
            ariaControls="basic-collapsible"
            disclosure='down'
          >
            Test on your store
          </Button> */}
                  <br />
                </FormLayout>
                <Stack distribution="fill">
                  {/* <Collapsible
            open={openTesting}
            id="basic-collapsible"
            transition={{duration: '500ms', timingFunction: 'ease-in-out'}}
            expandOnPrint alignment
          >  */}
                  <Stack.Item>
                    <TextContainer>
                      <Heading>One click test</Heading>
                      <p>
                        Test it by clicking below button, it will generate a
                        link to test order. This will help you{" "}
                        <b>visualize the experience for end customer</b>.
                      </p>
                    </TextContainer>

                    <br />

                    <Card sectioned title="Setup Status Summary">
                      <FormLayout.Group>
                        <Checkbox
                          label={
                            <span
                              dangerouslySetInnerHTML={{
                                __html: "OTP Activation Status (Step1)",
                              }}
                            />
                          }
                          checked={setting.sms}
                          onChange={handleSettingChange("sms")}
                        />

                        <Checkbox
                          label={
                            <span
                              dangerouslySetInnerHTML={{
                                __html:
                                  "Checkout Script Completion Status (Step 2)",
                              }}
                            />
                          }
                          checked={setting.isCheckoutDone}
                          onChange={handleSettingChange("isCheckoutDone")}
                        />
                      </FormLayout.Group>
                    </Card>
                    <br />
                    <Tooltip
                      content={
                        setting.sms && setting.isCheckoutDone && !justChanged
                          ? "This will enable the feature if not already enabled and generate Test order."
                          : "This will enable the feature if not already enabled and generate Test order."
                      }
                    >
                      <Button primary onClick={testApp}>
                        Create test order now
                      </Button>
                      <br />
                      <br />

                      {(!(setting.sms && setting.isCheckoutDone) ||
                        justChanged) && (
                        <div>
                          <b>
                            Both of the Above Checkboxes should be checked and
                            saved to enable Live Test.
                          </b>
                          <br />
                          <Link
                            external
                            onClick={() =>
                              window.$crisp.push(["do", "chat:open"])
                            }
                          >
                            Button Not enabled? - Chat with us Now
                          </Link>
                        </div>
                      )}
                    </Tooltip>
                    {testOrderLoading && (
                      <Spinner
                        accessibilityLabel="Spinner example"
                        size="large"
                      />
                    )}
                    {orderLink && (
                      <>
                        <br />
                        <Badge status="success">
                          Order Created successfully
                        </Badge>
                        <br />
                        <br />
                        <Link url={orderLink} external>
                          {" "}
                          Click to view OTP Box
                        </Link>
                        <br />
                      </>
                    )}
                  </Stack.Item>
                  <br />
                  {/* </Collapsible> */}
                </Stack>
              </Card>
            </>
          )}
          {wizardStep == 4 && (
            <>
              <Form onSubmit={handleSubmit}>
                <Layout>
                  <Layout.Section oneHalf>
                    <Card sectioned title={I18n.t("admin.otp_settings")}>
                      {/* <Link
                        onClick={() => {
                          setTab(1);
                          0;
                        }}
                      >
                        Basic OTP Setup
                      </Link> */}
                      <br />
                      <FormLayout>
                        <FormLayout.Group>
                          <TextField
                            label={I18n.t("admin.max_retries")}
                            value={
                              setting.maxRetries ? "" + setting.maxRetries : "5"
                            }
                            onChange={handleSettingChange("maxRetries")}
                            placeholder={5}
                            type="number"
                            min={1}
                            max={5}
                            step={1}
                            helpText="Number of retries allowed to customer for sending OTP verification message. Maximum limit is 5 to avoid misuse."
                          />
                          <TextField
                            label="Wait time between 2 retries"
                            value={
                              setting.otpWaitTime
                                ? "" + setting.otpWaitTime
                                : "30"
                            }
                            
                            onChange={handleSettingChange("otpWaitTime")}
                            placeholder={30}
                            type="number"
                            helpText="Wait time between 2 OTPs - The Resend button will be disabled till this number of seconds."
                            min={10}
                            max={180}
                            step={10}
                          />
                          <TextField
                            label={I18n.t("admin.otp_fallback_text")}
                            value={setting.otpFallbackText}
                            placeholder="In case you dont receive OTP, Reach out to support@example.com with your Order ID"
                            onChange={handleSettingChange("otpFallbackText")}
                            helpText="This text will be shown on top OTP box - Mention any message that you want to convey to customers, if they dont receive OTP."
                            multiline={2}
                          />

                          <TextField
                            label="Include product IDs for verification"
                            value={setting.postOrderIncludeProductIds}
                            placeholder="8206374764828,8206374764829,82063747648430"
                            onChange={handleSettingChange("postOrderIncludeProductIds")}
                            helpText="Add productIds comma separated to include in OTP verification irrespective of payment methods"
                            multiline={2}
                          />
                        </FormLayout.Group>
                      </FormLayout>
                    </Card>
                    <Card sectioned title={I18n.t("admin.link_settings")}>
                    <p>
                      <small>
                        Verification link is sent when the customer does not verify the order after placing and retry message is enabled.
                      </small>
                    </p>
                      <FormLayout>
                        <FormLayout.Group>
                          <Checkbox
                            label={I18n.t("admin.auto_verify")}
                            checked={setting.autoVerify}
                            onChange={handleSettingChange("autoVerify")}
                            helpText={I18n.t("admin.auto_verify_help")}
                          />
                          <Checkbox
                            label={I18n.t("admin.show_cancel_button")}
                            checked={setting.showCancelButton}
                            onChange={handleSettingChange("showCancelButton")}
                            helpText="Shows cancel button for user to cancel the order when the verification link is sent to customer."
                          />
                        </FormLayout.Group>
                      </FormLayout>
                    </Card>

                    <Card sectioned title="Custom Script">
                      <FormLayout>
                        <FormLayout.Group>
                          <TextField
                            label="Custom Javascript - Executes post Verification"
                            value={setting.customScript}
                            onChange={handleSettingChange("customScript")}
                            placeholder='console.log("hello");'
                            multiline={5}
                            helpText={
                              <>
                                This Javascript will be executed when the phone
                                number is verified through OTP (Only once).
                                Generally add your analytics related script.
                                Test your script{" "}
                                <a
                                  href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval"
                                  target="_blank"
                                >
                                  here
                                </a>{" "}
                              </>
                            }
                          />
                        </FormLayout.Group>
                      </FormLayout>
                    </Card>
                  </Layout.Section>
                </Layout>
                {contextualBar && (
                  <ContextualSaveBar
                    message={I18n.t("admin.unsaved")}
                    saveAction={{
                      content: I18n.t("admin.save"),
                      onAction: handleAdvanceedSubmit,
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
            </>
          )}
          
           {wizardStep == 40 && (
            <>
              <FormLayout.Group>
 
               <FormLayout>
                <Heading>Configure form Text in OTP box</Heading>
                Configure the text for OTP box shown to customers on Thankyou and Order Status Page
                <b>Sample Preview</b>
                <img width='90%' src="https://cdn.shopify.com/s/files/1/0743/3119/3628/files/screen_otp.png?v=1726036959"></img>
                </FormLayout>         
              <Card sectioned className="modal-image">
                      <Card.Section>
                        <TextField
                            label="OTP Box Heading Text"
                            value={setting.otpExtHeading}
                            onChange={handleSettingChange("otpExtHeading")}
                            
                          />
                          </Card.Section>
                          <Card.Section>
                         <TextField
                            label="OTP is sent on Text"
                            value={setting.otpExtEnterOtpSentOn}
                            onChange={handleSettingChange("otpExtEnterOtpSentOn")}
                            
                          />
                          </Card.Section>
                          <Card.Section>
                          <TextField
                            label="Sending OTP to your Mobile Text"
                            value={setting.otpExtSendingOtp}
                            onChange={handleSettingChange("otpExtSendingOtp")}
                          />
                          </Card.Section>
                          <Card.Section>
                          <TextField
                            label="Resend OTP in Text"
                            value={setting.otpExtResendOtpIn}
                            onChange={handleSettingChange("otpExtResendOtpIn")}
                            
                          />
                          </Card.Section>
                          <Card.Section>
                          <TextField
                            label="Get code on WhatsApp Button Text"
                            value={setting.otpExtGetCodeInWhatsapp}
                            onChange={handleSettingChange("otpExtGetCodeInWhatsapp")}
                            
                          />
                          </Card.Section>
                          <Card.Section>
                          <TextField
                            label="Verify OTP Button in Text"
                            value={setting.otpExtVerifyOtp}
                            onChange={handleSettingChange("otpExtVerifyOtp")}
                            
                          />
                          </Card.Section>
                          <Card.Section>
                          <TextField
                            label="OTP Verification Successful Text"
                            value={setting.otpExtSuccessful}
                            onChange={handleSettingChange("otpExtSuccessful")}
                            
                          />
                          </Card.Section>
                          <Card.Section>
                          <TextField
                            label="Phone number change button text"
                            value={setting.otpExtChange}
                            onChange={handleSettingChange("otpExtChange")}
                            
                          />
                          </Card.Section>
                          <Card.Section>
                         <TextField
                            label="Submit button text"
                            value={setting.otpExtSubmit}
                            onChange={handleSettingChange("otpExtSubmit")}
                            
                          />
                          </Card.Section>
              </Card>
              </FormLayout.Group>
            </>
          )}
        </Layout.Section>
      </Layout>
    </Page>
  );
};

export default Settings;
