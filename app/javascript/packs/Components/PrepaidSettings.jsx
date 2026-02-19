import React, { useState, useCallback, useContext, useEffect } from "react";
import Api from "../Services/Api";
import { camelizeKeys } from "humps";
import useAxios from 'axios-hooks';
import { StoreContext } from "../Context/Store";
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
  Toast
} from "@shopify/polaris";
import HexColorPicker from "./HexColorPicker";
import { CircleInformationMajor } from "@shopify/polaris-icons";
import useApi from "../Hooks/useApi";
import TestOtp from "./TestOtp";
import I18n from "../i18n-lang";
import SmsTemplateHelp from './SmsTemplateHelp';
// import isGSM from '../Lib/IsGSM';
import Splitter from 'twilio-split-sms';
import {
   MobileAcceptMajor,
   CircleTickMajor
} from '@shopify/polaris-icons'
import Recommended from "./Recommended";
const RecommendedShippingPhone = React.lazy(() => import(
  /* webpackMode: "lazy", webpackChunkName: "cod-fee-loader" */
  './RecommendedShippingPhone'));

// import RecommendedShippingPhone from "./RecommendedShippingPhone";
import GettingStarted from './GettingStarted';

const PrepaidSettings = () => {
  const {
    loading: [loading, setLoading],
    plan: [plan, setPlan],
    shop: [shop, setShop],
    setting: [setting, setSetting],
    tab: [tab, setTab],
    templateFocus: [templateFocus, setTemplateFocus],
    crispUrl,
    twilioPricing
  } = useContext(StoreContext);
  const [justChanged, setJustChanged] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [banner, setBanner] = useState({
    status: 'warning',
    title: 'Your account is running in test mode',
    message: (
      <div dangerouslySetInnerHTML={{ __html: 'You have not enabled billing right now - Your account will be locked <b> after 3 orders.</b>' }} />
    ),
    action: {
      content: 'Enable now',
      onAction: () => setTab(4)
    }
  });

  const [isMsg91Country,setIsMsg91Country] = useState(process.env.MSG_91_SPECIAL_COUNTRIES.split(',').includes(shop.country_code))

  const defaultIcon = <Icon
  source={MobileAcceptMajor}
  color='highlight'
/>

  const FeatureLink = ({
    url, onClick, icon = defaultIcon, text, external = false
  }) => {
    return (
      <div style={{
        cursor: 'pointer',
        display: 'flex', gap: '0 1.6rem',
        alignItems: 'center', justifyContent: 'start'
      }}>
        <span>
          {icon}
        </span>
        <Link
          url={url}
          onClick={onClick}
          external={external}>
            {text}
        </Link>
      </div>
    );
  };

  const [resendToast, setResendToast] = useState(false);
  const toggleResendctive = useCallback(() => setResendToast((resendToast) => !resendToast), []);
  const resendToastMarkup = resendToast ? (
    <Toast content={'Error while saving - Ensure to Payment gateway related information before enabling this feature. Chat with us if you need help.'} onDismiss={toggleResendctive} />
  ) : null;
  


  const handleSettingChange = (key) => (value) => {
    // if(key === "prepaidDiscount"){
    //  value = parseFloat(value); 
    // }


    // Handle WhatsApp retries
    if (key === "wp_retry1") {
      value =
        value +
        "," +
        (setting?.prepaidSchedule?.split(",").length >= 2
          ? setting.prepaidSchedule.split(",")[1]
          : -1) +
        "," +
        (setting?.prepaidSchedule?.split(",").length >= 3
          ? setting.prepaidSchedule.split(",")[2]
          : -1);
    }
    if (key === "wp_retry2") {
      value =
        (setting?.prepaidSchedule?.split(",").length >= 1
          ? setting.prepaidSchedule.split(",")[0]
          : -1) +
        "," +
        value +
        "," +
        (setting?.prepaidSchedule?.split(",").length >= 3
          ? setting.prepaidSchedule.split(",")[2]
          : -1);
    }
    if (key === "wp_retry3") {
      value =
        (setting?.prepaidSchedule?.split(",").length >= 1
          ? setting.prepaidSchedule.split(",")[0]
          : -1) +
        "," +
        (setting?.prepaidSchedule?.split(",").length >= 2
          ? setting.prepaidSchedule.split(",")[1]
          : -1) +
        "," +
        value;
    }
    if (key === "wp_retry1" || key === "wp_retry2" || key === "wp_retry3") {
      key = "prepaidSchedule";
    }

    setSetting({
      ...setting,
      [key]: value,
    });
    !isDirty && setIsDirty(true);
    setJustChanged(true)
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
          setResendToast(true)
          console.log(error);
        })
        .then(() => {
          // always executed
          setLoading(false);
        });
    },
    [setting, setIsDirty]
  );

  const bannerMarkup = !justChanged && setting.sms && !shop.charge_id ? (
    <div style={{ marginBottom: 10 }} onClick={() => setTab(5)}>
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





  const shopId = `${shop.id}`;

  const [orderLink,setOrderLink] = useState('')
  const [testOrderLoading,setTestOrderLoading] = useState(false)

  const  testApp = () => {
    setTestOrderLoading(true)
    createTestOrder().then(resp => {
      setTestOrderLoading(false)
      if (resp.status === 200) {
        console.log(resp)
        setOrderLink(resp.data.url)
      } else {
        console.log(resp)
      }
    }).catch(e => setTestOrderLoading(false))
  }

  const [{
    data: orderData, testLoading, error
  }, createTestOrder] = useApi({
    url: '/settings/test_order',
    method: 'GET',
  }, {manual: true});


  const options = [
    {label: 'Full Amount', value: 'FULL'},
    {label: 'Token Amount (Partial Amount)', value: 'TOKEN'},
  ];

  const discountOptions = [
    {label: 'Flat Amount', value: 'FLAT'},
    {label: 'Percentage amount', value: 'PERCENTAGE'},
  ];

  const paymentProviderOptions = [
    {label: 'RazorPay', value: 'RAZORPAY'},
    {label: 'PhonePe', value: 'PHONEPE'}
  ];

  const time_options = [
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
          {resendToastMarkup}
        {
            setting.locked && shop.charge_id && (
              <>
                <Banner
                  status='critical'
                  title={setting.locked && shop.reviewed? 'Account Locked - Capped amount exceeded threshold for this month': 'Account locked - account will be unlocked once we receive first payment.'}
                >
                  <div dangerouslySetInnerHTML={{
                    __html: (setting.locked && shop.reviewed)?
                    'Capped amount exceeded for this month, please increase your capped amount  <a href="https://'+ shop.shopify_domain+'/admin/settings/billing/subscriptions">here</a>' 
                    :I18n.t('admin.react_out_locked_desc')
                  }} />
                </Banner>
                <br />
              </>
            )
          }
          {
            setting.locked && !shop.charge_id && (
              <>
                <Banner
                  status='critical'
                  title={'Account locked as test order quota exceeded'}
                >
                  <div dangerouslySetInnerHTML={{
                    __html: 'Your test order quota is exceeded max limit, please subscribe to unlock.'
                  }} />
                </Banner>
                <br />
              </>
            )
          }
          {
            !shop.charge_id && setting.sms && !setting.locked  && (
              <>
              {/* Enable billing */}
                {bannerMarkup}
              </>
            )
          }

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
      <br/>
      <Layout>
      <Layout.Section >
      {wizardStep==1 && 
          (
          <>
        <Stack vertical>
            Step 1 - Activate OTP verification of Orders
            <Form onSubmit={handleSubmit}>
              <FormLayout>
                <FormLayout.Group>

                  <Checkbox
                    label={
                      <span
                        dangerouslySetInnerHTML={{
                          __html: 'Activate COD to Prepaid',
                        }}
                      />
                    }
                    helpText='Sends COD to Prepaid conversion on either Whatsapp or SMS to your customers and shows a catchy banner on website after placement of order to convert users to prepaid. (Usual conversion is 3-4 percent in India). Conversion charges of 2% is applicable for successful cod-prepaid conversions.'
                    checked={setting.prepaidEnabled}
                    external
                    onChange={handleSettingChange('prepaidEnabled')}
                  />
                  {/* <Link
                    external
                    onClick={() => {
                      setTab(4)
                  0}}
                    >
                      Preview
                  </Link> */}
                  </FormLayout.Group>
                  <FormLayout.Group>
                  {/* <Card sectioned title="Payment Amount Settings">
                    <Stack vertical> 
                      <FormLayout>
                      <Select
                        label="Payment Amount Type"
                        options={options}
                        helpText="Payment link will be send for the selected amount type"
                        onChange={handleSettingChange('prepaidAmountType')}
                        value={setting.prepaidAmountType}
                      />
                        <TextField
                        label={
                          <span
                            dangerouslySetInnerHTML={{
                              __html: 'Token Amount value',
                            }}
                          />
                        }
                        onBlur={() => setTemplateFocus(false)}
                        focused={templateFocus}
                        placeholder="50"
                        type="number"
                        value={setting.prepaidTokenAmount}
                        helpText='This will be amount for which the payment link will be send to customer.'
                        onChange={handleSettingChange('prepaidTokenAmount')}
                      />
                      </FormLayout>
                  </Stack>
                  </Card> */}
                                    <Card sectioned title="Banner Settings">
                    <Stack vertical> 
                      <FormLayout >

                      <TextField
                        label={
                          <span
                            dangerouslySetInnerHTML={{
                              __html: 'Heading of Banner shown to user post placing COD order',
                            }}
                          />
                        }
                        onBlur={() => setTemplateFocus(false)}
                        focused={templateFocus}
                        placeholder="Get flat 200 rupees off on paying online on this order."
                        value={setting.prepaidHeading}
                        helpText='This will be heading of banner for prepaid conversion - Keep it simple and catchy.'
                        onChange={handleSettingChange('prepaidHeading')}
                      />
                      
                      <TextField
                        label={
                          <span
                            dangerouslySetInnerHTML={{
                              __html: 'Sub heading of Banner shown to user post placing COD order',
                            }}
                          />
                        }
                        onBlur={() => setTemplateFocus(false)}
                        focused={templateFocus}
                        placeholder="Save 200 rupees and avoid hassle during time of delivery."
                        value={setting.prepaidSubHeading}
                        helpText='This will be sub-heading of banner for prepaid conversion - Show value to your customer.'
                        onChange={handleSettingChange('prepaidSubHeading')}
                      />
                      <HexColorPicker
                        color={setting.prepaidBannerColor || "#FFE477"}
                        label="Banner Color"
                        onChange={handleSettingChange("prepaidBannerColor")}
                      />
                      </FormLayout>
                  </Stack>
                  </Card>



                  <Card sectioned title="Discount & Message Settings">
                    <Stack vertical> 
                    <Banner
                        status='warning'
                        title='Each reminder must have 24 HOURS GAP'
                      >
                        <div dangerouslySetInnerHTML={{
                          __html: 'As per new Meta policy -  Same Customer cant receive more than 1 Marketing message within 24 hours window. Read about official Meta <a target="_blank" href="https://developers.facebook.com/docs/whatsapp/cloud-api/guides/send-message-templates#per-user-marketing-template-message-limits"> Message limits </a>'
                        }} />

                      </Banner>   
                      <FormLayout >

                      <Select
                        label="Discount for user for paying online"
                        options={discountOptions}
                        helpText="Discount provided to customer for paying online i.e. converting COD order to prepaid."
                        onChange={handleSettingChange('prepaidDiscountType')}
                        value={setting.prepaidDiscountType}
                      />

                       <TextField
                        label={
                          <span
                            dangerouslySetInnerHTML={{
                              __html: 'Discount Value',
                            }}
                          />
                        }
                        // onBlur={() => setTemplateFocus(false)}
                        // focused={templateFocus}
                        placeholder="50"
                        value={setting.prepaidDiscount+''}
                        helpText='This will be amount for which the payment link will be send to customer.'
                        onChange={handleSettingChange('prepaidDiscount')}
                      />
                      
                        <Stack vertical>
             
                      <Select
                      label="Send FIRST Message with payment link after order is placed"
                      options={time_options}
                      helpText="Schedule FIRST COD to Prepaid message"
                      onChange={handleSettingChange("wp_retry1")}
                      // disabled={setting.whatsappApprovalStatus !== "approved"}
                      value={
                        setting?.prepaidSchedule?.split(",").length >= 1
                          ? setting?.prepaidSchedule?.split(",")[0]
                          : "-1"
                      }
                      autoFocus
                    />

                    <Select
                      label="Send SECOND Message with payment link after order is placed"
                      options={time_options}
                      helpText="Schedule SECOND COD to Prepaid message"
                      onChange={handleSettingChange("wp_retry2")}
                      // disabled={setting.whatsappApprovalStatus !== "approved"}
                      value={
                        setting?.prepaidSchedule?.split(",").length >= 2
                          ? setting?.prepaidSchedule?.split(",")[1]
                          : "-1"
                      }
                    />

                    {/* <Select
                      label="Send THIRD Message with payment link after order is placed"
                      options={time_options}
                      helpText="Schedule THIRD COD to Prepaid message"
                      onChange={handleSettingChange("wp_retry3")}
                      // disabled={setting.whatsappApprovalStatus !== "approved"}
                      value={
                        setting?.prepaidSchedule?.split(",").length >= 3
                          ? setting?.prepaidSchedule?.split(",")[2]
                          : "-1"
                      }
                    /> */}
                    </Stack>
                    
                    </FormLayout>

                  </Stack>
                  </Card>
                  <Card sectioned title="Payment Settings - Receiving account settings">
                    <Stack vertical> 
                      <FormLayout > 
                      <Select
                        label="Payment account type"
                        options={paymentProviderOptions}
                        helpText={
                          <>
                          Select Payment Provider where you want to collect payment.
                            <Link
                              external
                              onClick={() =>
                                setting.paymentProvider=='PHONEPE'? window.open("https://www.notion.so/codking/0feef35c0ec64875a1ecb9ec24de92e3?v=9ecb40d565f84b1a9e7e8c2d1656fc6f&p=736d218166b44270af3d45129eec17bf&pm=s", '_blank').focus() : window.open("https://codking.notion.site/How-to-integrate-Razorpay-with-COD-King-e4db8894e53d4130870236ac2542675e", '_blank').focus() 
                              }
                            >
                             {setting.paymentProvider=='PHONEPE'? 'Steps to integrate PhonePe with CODBeacon' : 'Steps to integrate RazorPay with CODBeacon' }
                            </Link>{" "}
                            
                          </>
                        }
                        onChange={handleSettingChange('paymentProvider')}
                        value={setting.paymentProvider}
                      />
                      <TextField
                        label={
                          <span
                            dangerouslySetInnerHTML={{
                              __html: setting.paymentProvider=='PHONEPE'?'Merchant ID':'API Key',
                            }}
                          />
                        }
                        disabled={ false}
                        placeholder= {setting.paymentProvider=='PHONEPE'?'Enter unique merchant ID':'rzp_****'}

                        helpText={setting.paymentProvider=='PHONEPE'?'Enter unique merchant ID':'Razor pay API Key'}
                        value={setting.paymentProviderApiKey}
                        onChange={handleSettingChange('paymentProviderApiKey')}
                      />
                      <TextField
                        label={
                          <span
                            dangerouslySetInnerHTML={{
                              __html: setting.paymentProvider=='PHONEPE'?'Salt and Index in format "salt:index"':'API Secret',
                            }}
                          />
                        }
                        disabled={ false}
                        placeholder={setting.paymentProvider=='PHONEPE'?'*********51c0e3e1-8ebc*******:1':"*xfu****"}

                        helpText={setting.paymentProvider=='PHONEPE'?'Salt and index generated from PhonePe account in format salt:index':'RazorPay API Secret'}
                        value={setting.paymentProviderApiSecret}
                        onChange={handleSettingChange('paymentProviderApiSecret')}
                      />
                          {/* <Link
                        external
                        onClick={() => {
                          setTab(4)
                      0}}
                        >
                          Generate Test Payment Link
                      </Link> */}
                      </FormLayout>
                    </Stack>
                  </Card> 
                  <Card sectioned title="Feature Preview">
                    <Stack vertical> 
                      <FormLayout >
                      
                      <b>Sample Preview On Thankyou Page on Placing COD Order.</b>
                      <u>Banner Shown to Customer on Placing COD Order.</u>
                      <img width='100%' src="https://cdn.shopify.com/s/files/1/0743/3119/3628/files/511ea047-5323-47fb-8b7f-898832d13246.png?v=1704872359"></img>
                      <u>Message Preview for Message Sent to Customer</u>
                      <img width='100%' src="https://cdn.shopify.com/s/files/1/0743/3119/3628/files/WhatsApp_Image_2024-06-26_at_11.10.28_AM.jpg?v=1719380476"></img>
                          {/* <Link
                        external
                        onClick={() => {
                          setTab(4)
                      0}}
                        >
                          Generate Test Payment Link
                      </Link> */}
                      </FormLayout>
                    </Stack>
                  </Card> 
                   </FormLayout.Group>              
                {
                !true && (
                <FormLayout.Group>
                <SmsTemplateHelp />
                </FormLayout.Group>
                )}

              <div style={{
                float: 'right',

              }}>


            </div>
              </FormLayout>
            </Form>



        </Stack>

      </>)}

        </Layout.Section>
      </Layout>
      </Page>
  );
};

export default PrepaidSettings;