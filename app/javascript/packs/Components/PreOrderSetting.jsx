import React, { useState, useCallback, useContext,useEffect } from "react";
import Api from "../Services/Api";
import { camelizeKeys } from "humps";
import { StoreContext } from "../Context/Store";
import HexColorPicker from "./HexColorPicker";

import {
  Layout,
  Card,
  Form,
  FormLayout,
  Toast,
  Popover,
  Scrollable,
  SettingToggle,
  Checkbox,
  Tag,
  Banner,
  RangeSlider,
  TextField,
  ChoiceList,
  LegacyCard,
  OptionList,
  Stack,
  Button,
  Link,
  Select,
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
import useApi from '../Hooks/useApi'
import countries from "./Country";
import Settings from "./Settings"



const PreOrderSetting = () => {
  
  const {
    banner: [banner, setBanner],
    contextualBar: [contextualBar, setContextualBar],
    plan: [plan, setPlan],
    shop: [shop, setShop],
    setting: [setting, setSetting],
    tab: [tab, setTab],
  } = useContext(StoreContext);
  const [{ data: apiData, loading, error }, saveSettings] = useApi({
    url: `https://${process.env.APP_HOST}/settings`,
    method: 'POST'
  }, {manual: true})

  const handleSettingChange = (key) => (value) => {
    setSetting({
      ...setting,
      [key]: value,
    });
    !contextualBar && setContextualBar(true);
  };

  const [selectedCountries, setSelectedCountries] = useState(setting.countryCodeList);
  const whatsappEnabledCountry = useState(process.env.WHATSAPP_COUNTRIES.split(',').includes(shop.country_code));
  const [popoverActive, setPopoverActive] = useState(false);
  const togglePopoverActive = useCallback(
    () => setPopoverActive((popoverActive) => !popoverActive),
    [],
  );
  const activator = (
   
    <Button 
    onClick={togglePopoverActive} disclosure>
      Select atleast 1 country *
    </Button>
 
  );

  const [{ data: paymentMethods, ploading, perror }, getPaymentMethods] = useApi({
    url: `https://${process.env.APP_HOST}/settings/payment_methods`,
    method: 'GET',
  }, {manual: true})


  const loadPaymentGws = () => {
    getPaymentMethods().then(resp => {
      console.log('Loaded getPaymentMethods')
    }).catch()
  }

  useEffect(() => { 
    if(paymentMethods==undefined){
      loadPaymentGws()
    }

  }, [paymentMethods]);

  const [color, setColor] = useState({
    hue: 120,
    brightness: 1,
    saturation: 1,
  });
  const [resendToast, setResendToast] = useState(false);
  const toggleResendctive = useCallback(() => setResendToast((resendToast) => !resendToast), []);
  const [errorResponseTxt, setErrorResponseTxt] = useState('');
  const resendToastMarkup = resendToast ? (
    <Toast content={errorResponseTxt} onDismiss={toggleResendctive} />
  ) : null;

  const [enablePreOrderOtp, setPreOrderOtp] = useState([]);
  const handleChange = (key) => useCallback((value) => {
    if (key=='countryCodeList'){
      value=value.toString()
      setSelectedCountries(value)
    }
    setSetting({
      ...setting,
      [key]: value,
    });
    
    !contextualBar && setContextualBar(true);
  });

  // const handleSubmit = async () => {
  //   const resp = await saveSettings({data: setting})
  //   if (resp?.status === 200) {
  //     setContextualBar(false)
  //     setBanner({
  //       active: true,
  //       status: 'success',
  //       text: I18n.t('admin.settings_saved')
  //     })
  //   } else {

  //     setBanner({
  //       active: true,
  //       status: 'warning',
  //       text: I18n.t('admin.something_went_wrong')
  //     })
  //   }
  // };


  const handleSubmit = useCallback(
    (_event) => {
      // setLoading(true);
      Api.post("/settings", setting)
        .then((response) => {
             setContextualBar(false)
            setBanner({
            active: true,
            status: 'success',
            text: I18n.t('admin.settings_saved')
            })
        })
        .catch((error) => {
          setErrorResponseTxt(error?.response?.data || 'Something went wrong, please try again.');
          setResendToast(true)
          console.log(error);
        })
        .then(() => {
          // always executed
          //setLoading(false);
        });
    },
    [setting]
  );



  return (
    <Card.Section>
      <Form onSubmit={handleSubmit}>
        <Layout>
        {resendToastMarkup}
        <Layout.AnnotatedSection
          id="enable"
          title="Enable OTP Verification before Checkout"
          description="Blocks the checkout button for customer unless customer verifies through OTP, If customer bypasses the OTP verification then COD Payment method will be hidden.">
            <Card title='Enable OTP Verification' sectioned   actions={[
            {
              content: 'Stepwise guide to Setup OTP Verification before Checkout?',
              external: true,
              url: "https://www.notion.so/codking/0feef35c0ec64875a1ecb9ec24de92e3?v=9ecb40d565f84b1a9e7e8c2d1656fc6f&p=2c904c06c21941e8b9b854f3441f757e&pm=s",
            },
            {
              content: 'Need help, Chat with us Now',
              onAction: () => window.$crisp.push(['do', 'chat:open'])
            }
      

    ]}>
            <Checkbox
                    label={
                      <span
                        dangerouslySetInnerHTML={{
                          __html: 'Activate OTP confirmation before checkout',
                        }}
                      />
                    }
                    helpText='Asks customer to enter OTP (One time password) send to their mobile via SMS on click of Buy Now and Checkout Buttons.'
                    checked={setting.enablePreOrderOtp}
                    onChange={handleSettingChange('enablePreOrderOtp')}
                  />
                  <Card sectioned title='Step 1'>
                    <Stack vertical>
                <Select
                label="Select your Cash On Delivery payment method"
                options= {paymentMethods?.paymentMethods?.map((payment_method) => ({
                  value: payment_method.value,
                  label: payment_method.label,
                }))}
                
                helpText=
                {<span
                dangerouslySetInnerHTML={{
                  __html: 'Select your payment method on the dropdown below to apply OTP verification - This payment method will be hidden if customer skips verification.'
                }}
              />}
                onChange={handleSettingChange('paymentMethodName')}
                value={setting.paymentMethodName}
              />
                <FormLayout.Group>
                <Checkbox
                  label={
                    <span
                      dangerouslySetInnerHTML={{
                        __html: "Select Cash on Delivery Shipping Method, this would hide the Shipping method if OTP verification is skipped in case skip button is enabled.",
                      }}
                    />
                  }
                  helpText="Hides the shipping method containing keyword"
                  checked={setting.hideShippingMethod}
                  onChange={handleSettingChange("hideShippingMethod")}
                  />
                  <TextField
                      label={"Keyword or tag which is used in the name of your shipping rate" }
                      value={setting.codFeeShippingKeyword}
                      disabled={!setting.hideShippingMethod}
                      onChange={handleSettingChange('codFeeShippingKeyword')}
                      helpText='Ensure to add this keyword in the name of Shipping rate.'
                    />
                  </FormLayout.Group>
                  </Stack>
              </Card>
              <Card sectioned title='Step 2'>
                   Enable the OTP box in theme (Ensure to click on below link and click on Save)  
                  <br/>
                  <Link  external
                  url={`https://${shop.shopify_domain}/admin/themes/current/editor?context=apps&template=cart&activateAppId=99553eb5-bf07-4ce0-9263-7e5f10cab22c/app-embed`
                 }>Enable in theme</Link>
                </Card>
            
                <Card sectioned title='Step 3'>
          
          
                  Selected countries will show up in country code drop down to customers.
                  <br/>
                  {(selectedCountries!='') &&  
                  <Tag>
                    {selectedCountries}
                  </Tag>}
                  <br/>
                  <Popover
                  
                  active={popoverActive}
                  activator={activator}
                  onClose={togglePopoverActive}>
                    <Scrollable shadow style={{height: '300px'}} focusable>
                    <OptionList
                    
                      title="Select Countries"
                      onChange={handleChange('countryCodeList')}
                      options={countries}
                      selected={(selectedCountries!='' && selectedCountries!=undefined && selectedCountries!=null)  ? selectedCountries.split(','):[]}
                      //selected={[]}
                      allowMultiple
                    />
                    </Scrollable>
                    
                </Popover>
                </Card>
                
                {/* <Card sectioned title='Step 4'>

                Ensure to disable the dynamic checkout - Need help chat with us.
                <br/>
                  <Link  external
                  url={`https://codking.notion.site/0feef35c0ec64875a1ecb9ec24de92e3?v=9ecb40d565f84b1a9e7e8c2d1656fc6f&p=b57bf1a72e0b450ea9774cfc92c20275&pm=s&pvs=31`
                 }>Follow simple steps to disable dynamic checkout</Link>            
                
                </Card> */}
              </Card>
          </Layout.AnnotatedSection>

          <Layout.AnnotatedSection
          id="design"
          title="Customize OTP Form User Interface"
          description="Setup the form messages based"
        >
            <Card sectioned>
              <FormLayout>

                <TextField
                      label='Heading of the OTP verification box'
                      value={setting.preHeading}
                      onChange={handleSettingChange("preHeading")}
                      placeholder='Login/Signup to Checkout'
                      multiline={1}
                      helpText={
                        <>This will be shown as heading of the box on the top</>
                      }
                  />
                  <TextField
                      label='Subheading'
                      value={setting.preSubHeading}
                      onChange={handleSettingChange("preSubHeading")}
                      placeholder='Confirm your mobile number to proceed to checkout'
                      multiline={1}
                      helpText={
                        <>Subheading of OTP box</>
                      }
                  />
                  <TextField
                      label='Send Code Button label'
                      value={setting.preSendButtonLabel}
                      onChange={handleSettingChange("preSendButtonLabel")}
                      placeholder='Send Code'
                      multiline={1}
                      helpText={
                        <>Send code button label</>
                      }
                  />
                  <TextField
                      label='Verfy Code Button label'
                      value={setting.preVerifyButtonLabel}
                      onChange={handleSettingChange("preVerifyButtonLabel")}
                      placeholder='Verify Code'
                      multiline={1}
                      helpText={
                        <>Verify code button label</>
                      }
                  />
                  <FormLayout.Group title='Primary Button UI Styling - Send and Verify Button'>

                    <HexColorPicker
                    color={setting.prePrimaryButtonColor || "#666666"}
                    label="Primary Button Color"
                    onChange={handleSettingChange("prePrimaryButtonColor")}
                    />

                    <HexColorPicker
                    color={setting.prePrimaryButtonFontColor || "#666666"}
                    label="Primary Button Font Color"
                    onChange={handleSettingChange("prePrimaryButtonFontColor")}
                    />
                </FormLayout.Group>
                  <TextField
                      label='Invalid OTP message'
                      value={setting.preInvalidOtpMsg}
                      onChange={handleSettingChange("preInvalidOtpMsg")}
                      placeholder='Invalid OTP'
                      multiline={1}
                      helpText={
                        <>Verify code button text</>
                      }
                  />
                  <TextField
                      label='Success message'
                      value={setting.preSuccessMessage}
                      onChange={handleSettingChange("preSuccessMessage")}
                      placeholder='Phone number verified - Proceed to checkout'
                      multiline={1}
                      helpText={
                        <>Message to be shown on successful verification</>
                      }
                  />
                  <Checkbox
                    label={
                      <span
                        dangerouslySetInnerHTML={{
                          __html: 'Show Skip Button',
                        }}
                      />
                    }
                    
                    checked={setting.preShowSkipBtn}
                    onChange={handleSettingChange('preShowSkipBtn')}
                  />
                  <TextField
                      label='Skip OTP Verification Button Text'
                      value={setting.preSkipBtnText}
                      onChange={handleSettingChange("preSkipBtnText")}
                      placeholder='Skip and place Non-COD Order'
                      multiline={1}
                      helpText={
                        <>Button label to place Non COD Order</>
                      }
                  />
                    
                    <TextField
                      label='Message to shown on successful verification while redirecting customer'
                      value={setting.preRedirectText}
                      onChange={handleSettingChange("preRedirectText")}
                      placeholder='Verified - You will be redirected to checkout page in a few seconds.'
                      multiline={1}
                      helpText={
                        <>Message to shown on successful verification while redirecting customer</>
                      }
                  />



                  <FormLayout.Group title="Secondary Button Styling (Skip Button)">
                    <HexColorPicker
                        color={setting.preSecondaryButtonColor || "#666666"}
                        label="Secondary Button Color"
                        onChange={handleSettingChange("preSecondaryButtonColor")}
                      />

                    <HexColorPicker
                        color={setting.preSecondaryButtonFontColor || "#666666"}
                        label="Secondary Button Font Color"
                        onChange={handleSettingChange("preSecondaryButtonFontColor")}
                    />

                  </FormLayout.Group>
                  {whatsappEnabledCountry[0] &&
                  <>
                  <Checkbox
                    label={
                      <span
                        dangerouslySetInnerHTML={{
                          __html: 'Enable Whatsapp button',
                        }}
                      />
                    }
                    helpText='Adds an option to receive OTP on Whatsapp'
                    checked={setting.preWhatsappButton}
                    onChange={handleSettingChange('preWhatsappButton')}
                  />
                  
                  <TextField
                      label='Text on button to send code on Whatsapp'
                      value={setting.preWhatsappButtonText}
                      onChange={handleSettingChange("preWhatsappButtonText")}
                      placeholder='Get code on Whatsapp'
                      multiline={1}
                      helpText={
                        <>Button Text to receive code on Whatsapp</>
                      }
                  />
                  </>
                  }
              </FormLayout>
              </Card>
          </Layout.AnnotatedSection>          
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

export default PreOrderSetting;
