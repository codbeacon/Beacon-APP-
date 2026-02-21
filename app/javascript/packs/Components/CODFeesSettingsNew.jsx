import React, { useState, useCallback, useContext, Suspense,useEffect } from "react";
import Api from "../Services/Api";
import { camelizeKeys } from "humps";
import axios from "axios";
import { StoreContext } from "../Context/Store";
import Fast from "../Assets/fast"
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
  Page,
  Select,
  Tooltip,
  Collapsible,
  Stack,
  Icon,
  TextContainer,
  TextStyle,
  Heading,
  Subheading,
  List,
  CalloutCard,
  ContextualSaveBar,
  ResourceList,
  Badge,
  Spinner,
  RadioButton,
  ButtonGroup,
  DescriptionList,
  Label,
} from "@shopify/polaris";
import { CircleInformationMajor } from "@shopify/polaris-icons";
import {
  MobileAcceptMajor,
  CircleTickMajor
} from '@shopify/polaris-icons'
import TestOtp from "./TestOtp";
import I18n from "../i18n-lang";
// import isGSM from '../Lib/IsGSM';

const RecommendedCODFeeCheckout = React.lazy(() => import(
    /* webpackMode: "lazy", webpackChunkName: "cod-fee-loader" */
  './RecommendedCODFeeCheckout'));
//import RecommendedCODFeeCheckout from "./RecommendedCODFeeCheckout";
import useApi from "../Hooks/useApi";

const CODFeesSettingsNew = () => {
  const {
    loading: [loading, setLoading],
    plan: [plan, setPlan],
    shop: [shop],
    setting: [setting, setSetting],
    tab: [tab, setTab],
    templateFocus: [templateFocus, setTemplateFocus],
    crispUrl,
    twilioPricing,
    isPrepaidEnabled
  } = useContext(StoreContext);
  const [justChanged, setJustChanged] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const prepaidTabIncrement = isPrepaidEnabled?1:0;
  const [banner, setBanner] = useState({
    status: "warning",
    title: I18n.t("admin.complete_setup"),
    message: (
      <div
        dangerouslySetInnerHTML={{ __html: I18n.t("admin.complete_setup_msg") }}
      />
    ),
    action: {
      content: I18n.t("admin.view_plans"),
      onAction: () => setTab(4+prepaidTabIncrement),
    },
  });



  const shippingUrl = `https://${shop.shopify_domain}/admin/settings/shipping`

  const [{ data: paymentMethods, ploading, perror }, getPaymentMethods] = useApi({
    url: `https://${process.env.APP_HOST}/settings/payment_methods`,
    method: 'GET',
  }, {manual: true})


  const load = () => {
    getPaymentMethods().then(resp => {
      console.log('Loaded getPaymentMethods')
    }).catch()
  }

  useEffect(() => { 
    if(paymentMethods==undefined){
      load()
    }

  }, [paymentMethods]);

  const handleSettingChange = (key) => (value) => {
    if(key === "isPercentage" ){
      value = (value==='true')
     }
    setSetting({
      ...setting,
      [key]: value,
    });
    // }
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

  return (
   <FormLayout>
    {!setting.locked && setting.enableShippingCodFees===true && (plan.name=='Free' || !shop.charge_id) && (
        <>
          <Banner
            status='warning'
            title='COD fees feature running in test mode'
          >
            <div dangerouslySetInnerHTML={{
              __html: 'You need to upgrade your plan to pro or higher to enable COD fees in your store. The feature will be auto disabled after 10 Orders'
            }} />

            <div style={{ marginBottom: 10 }} onClick={() => setTab(7+prepaidTabIncrement)}>
                        <Button>Upgrade Now</Button>
             </div>
          </Banner>
        
          <br />
          </>)
        }

    {setting.lockPaidFeature  && (
        <>
          <Banner
            status='critical'
            title='COD fees feature is locked'
          >
            <div dangerouslySetInnerHTML={{
              __html: 'You need to upgrade your plan to pro or higher to enable COD fees in your store. The feature is currently locked and will not work in desired way.'
            }} />

            <div style={{ marginBottom: 10 }} onClick={() => setTab(7+prepaidTabIncrement)}>
                        <Button>Upgrade Now</Button>
             </div>
          </Banner>
        
          <br />
          </>)
        }    

    <Layout.AnnotatedSection
            title='Payment Method to add Cash on Delivery Fees'
            description='Choose your Cash On Delivery(COD) Payment Method'
            >
    <Card sectioned>
      <Select
            label="Select your Cash On Delivery payment method"
            options= {paymentMethods?.paymentMethods?.map((payment_method) => ({
              value: payment_method.value,
              label: payment_method.label,
            }))}
            
            helpText=
            {<span
            dangerouslySetInnerHTML={{
              __html: 'Select your Cash On Delivery payment method on the dropdown below.If you have not activated Cash on Delivery on your store follow this simple <a href="https://www.notion.so/codking/0feef35c0ec64875a1ecb9ec24de92e3?v=9ecb40d565f84b1a9e7e8c2d1656fc6f&p=b293d42942714eef845f2f7370ee39e4&pm=s" target="_blank">tutorial</a> and then refresh the page.'
            }}
          />}
            onChange={handleSettingChange('paymentMethodName')}
            value={setting.paymentMethodName}
          />
    </Card>
    </Layout.AnnotatedSection>
    
    <Layout.AnnotatedSection
            title='Create your shipping rates for Cash On Delivery'
            description='One time easy to follow setup - Follow Tutorial by watching the Video. Dont hesitate for free setup and consulation.'
            >

            <FormLayout.Group>
            <Card sectioned>
         
           <p><b><u> Follow Simple Steps</u></b></p>
           <p> <li> Open your Shipping <a href={shippingUrl} target="_blank">Settings</a> in Shopify </li>	</p>
           <p> <li>Click on your <b>General Shipping Rates</b> (Right arrow)</li></p>
           <p> <li>Click on the <b>Add Rate Button</b> to add a shipping rate for cash on delivery</li></p>
           <p> <li>Inside the name of your rate put your COD keyword "Cash" (you can change this keyword below)</li></p>
           <p> <li> Set the price of your COD shipping rate and add conditions (If required)</li></p>
           <p> <li> Click on <b>Done and Save</b></li></p>
           <br/>
           <p>Need help Setting it up <Link external onClick={() => window.$crisp.push(["do", "chat:open"])}>Chat with us</Link></p>
           </Card>
           <Card sectioned>
           <Heading>Quick Setup Summary</Heading>
           <br/>
           <List type="number">
             <List.Item>Go to <b>Shopify Admin → Settings → Shipping</b></List.Item>
             <List.Item>Click on your <b>General Shipping Profile</b></List.Item>
             <List.Item>Click <b>Add Rate</b> and name it with your COD keyword (e.g. "Cash")</List.Item>
             <List.Item>Set the COD fee amount and save</List.Item>
             <List.Item>Come back here and enable COD Fees below</List.Item>
           </List>
           <br/>
           <TextStyle variation="subdued">Setup typically takes under 2 minutes.</TextStyle>
           </Card>
           </FormLayout.Group>
           <Card sectioned>
              <TextField
                    label={"Keyword or tag which is used in the name of your shipping rate" }
                    value={setting.codFeeShippingKeyword}
                    onChange={handleSettingChange('codFeeShippingKeyword')}
                    helpText='Ensure to add this keyword in the name of Shipping rate.'
                  />
            </Card>
         <Card sectioned>
         <Checkbox
                    label={
                      <span
                        dangerouslySetInnerHTML={{
                          __html: 'Enable Cash on Delivery Fees'
                        }}
                      />
                    }
                    helpText='This will show only Cash on Delivery Payment method (Selected above) for Shipping method Keywords.'
                    checked={setting.enableShippingCodFees}
                    onChange={handleSettingChange('enableShippingCodFees')}
                  />
         </Card>

    </Layout.AnnotatedSection>

    


      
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
</FormLayout>
  );


};

export default CODFeesSettingsNew;