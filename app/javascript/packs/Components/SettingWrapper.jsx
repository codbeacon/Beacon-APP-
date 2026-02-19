import React, { useState, useCallback, useContext } from "react";
import Api from "../Services/Api";
import { camelizeKeys } from "humps";
import { StoreContext } from "../Context/Store";
import {
  Toast,
  Layout,
  Card,
  Form,
  ChoiceList,
  Button,
  ContextualSaveBar,
  CalloutCard,
  FormLayout,
  Page,
  Collapsible,
} from "@shopify/polaris";

import I18n from "../i18n-lang";
import useApi from '../Hooks/useApi'
import countries from "./Country";
import Settings from "./../Components/Settings"
import PreOrderSetting from "./../Components/PreOrderSetting"
import Cart from "../Assets/cart"
import Thankyou from "../Assets/order"



const SettingWrapper = () => {
  
  const {
    banner: [banner, setBanner],
    contextualBar: [contextualBar, setContextualBar],
    plan: [plan, setPlan],
    shop: [shop, setShop],
    setting: [setting, setSetting],
    tab: [tab, setTab],
    crispUrl,
    twilioPricing
  } = useContext(StoreContext);
  const [{ data: apiData, loading, error }, saveSettings] = useApi({
    url: `https://${process.env.APP_HOST}/settings`,
    method: 'POST'
  }, {manual: true})
  
  const handleSettingChange = (key) => (value) => {
    if(key=='enablePreOrderOtp'){
      value = value[0]
      setPreOrderOtp(value)
    }
    setSetting({
      ...setting,
      [key]: value,
    });
    !contextualBar && setContextualBar(true);
  };


  const recommendationClick = (value) => {
    if (value=='pre'){
      setShowPreEnabled(true)
      setShowPostEnabled(false)
    }else{
      setShowPostEnabled(true)
      setShowPreEnabled(false)
    }
    setShowRecommendation(false)
  };
  
  const [showRecommendation, setShowRecommendation] = useState(false);
  const [showPreEnabled, setShowPreEnabled] = useState(false);
  const [showPostEnabled, setShowPostEnabled] = useState(false);
  const [resendToast, setResendToast] = useState(false);
  const [errorResponseTxt, setErrorResponseTxt] = useState('');
  const toggleResendctive = useCallback(() => setResendToast((resendToast) => !resendToast), []);
  const resendToastMarkup = resendToast ? (
    <Toast content={errorResponseTxt} onDismiss={toggleResendctive} />
  ) : null;
  
  const toggleShowRecommendation = useCallback(
    () => setShowRecommendation((showRecommendation) => !showRecommendation),
    [],
  );

  const [enablePreOrderOtp, setPreOrderOtp] = useState(setting?.enablePreOrderOtp+'');
  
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

  const handleSubmit = async () => {
    Api.post("/settings", setting)
      .then((response) => {
        setContextualBar(false);
        setBanner({
          active: true,
          status: "success",
          text: I18n.t("admin.settings_saved"),
        });
      })
      .catch((error) => {
        setErrorResponseTxt(error?.response?.data || 'Something went wrong, please try again.');
        setResendToast(true);
      })
      .then(() => {
        // always executed
      });
  };


  
  return (
    <>
    {resendToastMarkup}
    <Card>
    {/* onClick={setShowRecommendation(true)} */}
    {!showRecommendation && 
    <Page
        backAction={{content: 'Settings', url: '#'}}
        
        //title={(showPreEnabled)?'Setup OTP Verification on Cart Page': ({showPostEnabled}? 'Setup OTP verificaiton Post Order' : (enablePreOrderOtp=='true' || enablePreOrderOtp==true)?'Setup OTP Verification on Cart Page': 'Setup OTP verificaiton Post Order' )}
        title={(showPreEnabled || ((enablePreOrderOtp=='true' || enablePreOrderOtp==true) && !showPostEnabled ))?'OTP Verification Setup before Checkout - Pre Order':'OTP Verification Setup - Post Order' }
        primaryAction={
          <Button primary={true} onClick={toggleShowRecommendation}>
          {'View Other OTP placement Options'}
        </Button>
        }
    >
    </Page>
    }
    </Card>
    <Collapsible
       open={showRecommendation}
       id="basic-collapsible"
       transition={{duration: '500ms', timingFunction: 'ease-in-out'}}
       expandOnPrint
    >
      <FormLayout.Group>
        <CalloutCard
              title="OTP Verification Post Order"
              illustration={Thankyou}
              primaryAction={{
                primary: true,
                content: 'Setup after order placement (Recommended)',
                onAction: () => {recommendationClick('post')},
              }}
              // secondaryAction={{
              //   primary: false,
              //   content: 'Watch Video',
              //   external:true,
              //   url:'https://youtu.be/OIYtQF4ZRHQ',
              // }}

            >
           <p><u>Setup OTP Verification on Thankyou Page</u></p>
           <p><b>Important Points</b></p>
           <p>✔ Let the user place the order first so no interference with checkout process.</p>
           <p>✔ OTP verification only for COD Orders.</p>
           <p>✔ Complete control with Merchants before Shipping.</p>
           <p>✔ Adds tag Verified,Pending on Order.</p>

            </CalloutCard>

            <CalloutCard
              title="Add OTP verification before Checkout - Pre Order"
              illustration={Cart}
              primaryAction={{
                primary: true,
                content: 'Setup OTP before Checkout',
                onAction: () => {recommendationClick('pre')},
              }}
              // secondaryAction={{
              //   primary: false,
              //   content: 'Watch Video',
              //   external:true,
              //   url:'https://youtu.be/OIYtQF4ZRHQ',
              // }}

            >
            <p><u>Setup OTP Verification on before Checkout</u></p>
           <p><b>Important Points</b></p>
           <p>✔ Does not allow user to place order without OTP verification.</p>
           <p>✔ Customers can place prepaid orders.</p>
           <p>✔ Applicable for all orders.</p>
           <p>✔ Recommended only if high number of fake orders are getting placed.</p>
            </CalloutCard>

            </FormLayout.Group>
            </Collapsible>

            <Card.Section>
      <Form onSubmit={handleSubmit}>
        <Layout>
   
          {/* <Layout.Section>

          <ChoiceList
            title="Select where you want to add OTP Verification"
            choices={[
              {label: 'Enable OTP on Thankyou Page (OTP verification happens AFTER order is placed. Does not block customer to place order.)', value: 'false'},
              {label: 'Enable OTP on Cart Page (OTP verification happens BEFORE order is placed. Blocks the user to place order.)', value: 'true'},
            ]}
            selected={enablePreOrderOtp+''}
            onChange={handleSettingChange('enablePreOrderOtp')}
          />
            
          </Layout.Section> */}
          {!showRecommendation &&
          <Layout.Section>


            {(showPreEnabled || ((enablePreOrderOtp=='true' || enablePreOrderOtp==true) && !showPostEnabled ))?<PreOrderSetting/>:<Settings/> }
            { contextualBar && (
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
          </Layout.Section>
          }
        </Layout>
    
      </Form>
    </Card.Section>
    </>

  );
};

export default SettingWrapper;
