import React, { useState, useCallback, useContext, Suspense } from "react";
import Api from "../Services/Api";
import { camelizeKeys } from "humps";
import axios from "axios";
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
  ContextualSaveBar,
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
import Splitter from "twilio-split-sms";
const RecommendedCODFeeCheckout = React.lazy(() => import(
    /* webpackMode: "lazy", webpackChunkName: "cod-fee-loader" */
  './RecommendedCODFeeCheckout'));
//import RecommendedCODFeeCheckout from "./RecommendedCODFeeCheckout";
import EmailSetup from "./EmailSetup";
import useApi from "../Hooks/useApi";

const CODFeesSettings = () => {
  const {
    loading: [loading, setLoading],
    plan: [plan, setPlan],
    shop: [shop, setShop],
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
  
  const options = [
    {label: 'Fixed amount', value: false},
    {label: 'Percentage of order amount', value: true}
  ];

  const [openSetting, setOpenSetting] = useState(true);
  const handleSettingToggle = useCallback(() => setOpenSetting((openSetting) => !openSetting), []);

  const [openCheckout, setOpenCheckout] = useState(false);
  const handleCheckoutToggle = useCallback(() => setOpenCheckout((openCheckout) => !openCheckout), []);


  const [openEmail, setOpenEmail] = useState(false);
  const handleEmailToggle = useCallback(() => setOpenEmail((openEmail) => !openEmail), []);

  const [openTesting, setOpenTesting] = useState(false);
  const handleTestingToggle = useCallback(() => setOpenTesting((openTesting) => !openTesting), []);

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
  const [wizardStep, setWizardStep] = useState(1);

  const handleNextButton = (step) => (value) => {    
    setWizardStep(step)
  }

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
    <Card.Section>
 
      <Layout>
        <Layout.Section>
          {}
          {setting.locked && (
            <>
              <Banner
                status="warning"
                title={I18n.t("admin.react_out_locked_title")}
              >
                <div
                  dangerouslySetInnerHTML={{
                    __html: I18n.t("admin.react_out_locked_desc"),
                  }}
                />
              </Banner>
              <br />
            </>
          )}

        
        {!setting.locked && setting.codFeeEnabled===true && (plan.name=='Free' || !shop.charge_id) && (
        <>
          <Banner
            status='warning'
            title='COD fees feature running in test mode'
          >
            <div dangerouslySetInnerHTML={{
              __html: 'You need to upgrade your plan to pro or higher to enable COD fees in your store. The feature will be disabled after 3 Orders'
            }} />

            <div style={{ marginBottom: 10 }} onClick={() => setTab(7+prepaidTabIncrement)}>
                        <Button>Upgrade Now</Button>
             </div>
          </Banner>
        
          <br />
          </>)
        }
      <ButtonGroup segmented>
      <Button size={wizardStep==1?'medium':'slim'}  outline onClick={handleNextButton(1)}>1 - Activate COD Fees</Button>
      <Button size={wizardStep==2?'medium':'slim'}  outline onClick={handleNextButton(2)}>2 - Configure COD Fees Email</Button>
    </ButtonGroup>

        {wizardStep ==1 && (
        <Card sectioned>
        <Stack vertical>
        <FormLayout>
          <FormLayout.Group>
          {/* <Button
            onClick={handleSettingToggle}
            ariaExpanded={openSetting}
            ariaControls="basic-collapsible"
            disclosure='down'
          >
            Step 1 - Configure COD fees
          </Button > 
          <Stack>
            <Badge status={setting.codFeeEnabled===true?"success":"critical"}>{setting.codFeeEnabled===true?'Completed':'InComplete'}</Badge>
          </Stack>
          <Icon
            source={CircleTickMajor}
            color={setting.codFeeEnabled?"success":"subdued"}
          />  */}
          
          </FormLayout.Group>
          </FormLayout>
          {/* <Collapsible
            open={openSetting}
            id="basic-collapsible"
            transition={{duration: '500ms', timingFunction: 'ease-in-out'}}
            expandOnPrint
          > */}
            {/* <br/> */}
            <Form onSubmit={handleSubmit}>
              <FormLayout>
                <FormLayout.Group>
                  <Checkbox
                    label={
                      <span
                        dangerouslySetInnerHTML={{
                          __html: I18n.t("admin.activate_cod_fees"),
                        }}
                      />
                    }
                    checked={setting.codFeeEnabled}
                    onChange={handleSettingChange("codFeeEnabled")}
                  />
                  <p>
                  <Link url="https://romantic-science-5df.notion.site/Adding-COD-fees-Instructions-to-use-e56d7ed93e7448d38a09ad226eb1eb4a" external> Setup Instructions</Link>
                  </p>
                </FormLayout.Group>
              
                    
                    <FormLayout.Group>
                  
                    
                    <Card sectioned title='COD Fees Amount Configuration'>
                      <Stack vertical>
                      <Select
                          label="Fee Type"
                          options={options}
                          onChange={handleSettingChange('isPercentage')}
                          value={setting.isPercentage}
                        />
                    
                      <TextField
                        onBlur={() => setTemplateFocus(false)}
                        focused={templateFocus}
                        label={"Fee amount in "+ (setting.isPercentage? "% of order amount":shop.currency)} 
                        value={setting.codFees}
                        onChange={handleSettingChange("codFees")}
                        placeholder="5"
                        type="number"
                        helpText={
                          <span>
                            {I18n.t("admin.cod_fees_help")} 
                          </span>
                        }
                      />
                      </Stack>
                    </Card>  
                    
                    <Card sectioned  title='Customize Payment Name and Instruction'>
                    <Stack vertical>
                    <TextField
                    onBlur={() => setTemplateFocus(false)}
                    focused={templateFocus}
                    label='Payment name in Checkout Page for Cash on Delivery'
                    value={setting.codLabel}
                    onChange={handleSettingChange("codLabel")}
                    placeholder={"Cash on delivery - Extra " + setting.codFees +" "+ shop.currency}
                    showCharacterCount
                    maxLength={100}
                    helpText={
                      <span>
                        This will be shown to customers on Checkout Page. For Example - <i><b>"Cash On Delivery - Extra 50 Rupees"</b></i>
                      </span>
                    }
                  />                        
                  <TextField
                    onBlur={() => setTemplateFocus(false)}
                    focused={templateFocus}
                    label={I18n.t("admin.cod_instruction")}
                    value={setting.codInstrutction}
                    onChange={handleSettingChange("codInstrutction")}
                    placeholder="Please pay additional COD fees while collecting the order"
                    showCharacterCount
                    multiline={2}
                    maxLength={150}
                    helpText={
                      <span>
                        {I18n.t("admin.cod_instruction_help")} 
                      </span>
                    }
                  />
                  </Stack>
                    </Card>
                    <Card title='FREQUENTLY ASKED QUESTIONS?' sectioned>
                      <Stack vertical>
                        <b>Question. How does COD fees work?</b>
                        <p><b>Answer.</b><i> The app identifies if order is COD and add a product as line item in Order based on configuration i.e. set under "COD Fees Amount Configuration".</i></p>

                        <b>Question. COD fees name is added in Checkout, but could not see the amount on the right in Checkout Page?</b>
                        <p><b>Answer.</b><i>This is because renaming of payment method is supported by Shopify but other <b>Checkout component is not customizable unless you are in Shopify Plus Plan</b>.
                        Make the Payment Name explanatory so that your customers are aware that fees amount will be added in the order.
                        Customers can see the amount in Thankyou page (Order status page).</i>
                        </p>
                      </Stack>

                    </Card>
                    </FormLayout.Group>
              
                  {/* <iframe width="90%" height="350" src="https://www.youtube.com/embed/fx-oMAU-78I">
                  </iframe> */}
                  
                  {/* <Layout.Section secondary>
                  <img src="https://github.com/amandeep009/resources/blob/main/codFeePreview.png?raw=true" alt='' style={{width: '100%', borderRadius: 3}} />
                  </Layout.Section> */}
              
                  
              



              </FormLayout>

            </Form>
                  
          {/* </Collapsible> */}
          </Stack>
          </Card>
        )}
          {wizardStep==2 && <EmailSetup setting={setting} />}

        {/* <Card sectioned>
        <Stack vertical>
        <FormLayout>
         
          <FormLayout.Group>
          <Button
            onClick={handleCheckoutToggle}
            ariaExpanded={openCheckout}
            ariaControls="basic-collapsible"
            disclosure='down'
          >
            Step 2 - Configure Checkout Page
          </Button>
          <Stack>
            <Badge status={setting.isCodFeeCheckoutDone===true?"success":"critical"} >{setting.isCodFeeCheckoutDone===true?'Completed':'InComplete'}</Badge>
          </Stack>
          <Icon
            source={CircleTickMajor}
            color={setting.isCodFeeCheckoutDone?"success":"subdued"}
          /> 
          
          </FormLayout.Group>
          </FormLayout>
          <Collapsible
            open={openCheckout}
            id="basic-collapsible"
            transition={{duration: '500ms', timingFunction: 'ease-in-out'}}
            expandOnPrint
          >
            <br/>
            
          <Checkbox
                    label={
                      <span
                        dangerouslySetInnerHTML={{
                          __html: 'Mark as <b>Complete</b>.',
                        }}
                      />
                    }
                    checked={setting.isCodFeeCheckoutDone}
                    onChange={handleSettingChange('isCodFeeCheckoutDone')}
                  />
                  <br/>
                  <br/>
                  <div>
              <Suspense fallback={<div style={{height: '100px'}}>  
              <Spinner accessibilityLabel="cod fees" size="large" />;
              </div>}>
              <RecommendedCODFeeCheckout/>
              </Suspense>
            </div>
            
          </Collapsible>
          </Stack>
          </Card> */}

        {/* <Card sectioned>
        <Stack vertical>
        <FormLayout>
          <FormLayout.Group>
          <Button
            onClick={handleEmailToggle}
            ariaExpanded={openEmail}
            ariaControls="basic-collapsible"
            disclosure='down'
          >
            Step 2 - Add COD Fees in Order Email
          </Button>
          <Stack>
            <Badge status={setting.isCodFeeEmailDone===true?"success":"critical"} >{setting.isCodFeeEmailDone===true?'Completed':'InComplete'}</Badge>
          </Stack>
          <Icon
            source={CircleTickMajor}
            color={setting.isCodFeeEmailDone?"success":"subdued"}
          /> 
          
          </FormLayout.Group>
          </FormLayout>
          <Collapsible
            open={openEmail}
            id="basic-collapsible"
            transition={{duration: '500ms', timingFunction: 'ease-in-out'}}
            expandOnPrint
          >
            <br/>
          <Checkbox
                    label={
                      <span
                        dangerouslySetInnerHTML={{
                          __html: 'Mark as <b>Complete</b>.',
                        }}
                      />
                    }
                    checked={setting.isCodFeeEmailDone}
                    onChange={handleSettingChange('isCodFeeEmailDone')}
                  />
                  <br/>
                  <br/>
            <EmailSetup setting={setting} />
          </Collapsible>
          </Stack>
          </Card> */}

        {/* <Card sectioned>
        <FormLayout >
          <Button
            onClick={handleTestingToggle}
            ariaExpanded={openTesting}
            ariaControls="basic-collapsible"
            disclosure='down'
          >
            Test on your store
          </Button>
          <br/>
          </FormLayout>
          <Stack distribution="fill">
          <Collapsible
            open={openTesting}
            id="basic-collapsible"
            transition={{duration: '500ms', timingFunction: 'ease-in-out'}}
            expandOnPrint alignment
          > 
            <Stack.Item >
            <TextContainer>
            <Heading>One click test</Heading>
            <p>
            Test it by clicking below button, it will generate a link to test order. This will help you <b>visualize the experience for end customer</b>.
            May take up to <b>3-5 seconds to load OTP box on order page for test order.</b>.
            </p>
            </TextContainer>
            <br/><br/>
             <Tooltip content={(setting.codFeeEnabled && setting.isCodFeeCheckoutDone && setting.isCodFeeEmailDone)?'Usual SMS charges may apply - New users can place upto 3 test orders.':'Please complete all above steps to create test order.'}>
            <Button disabled={!(setting.codFeeEnabled && setting.isCodFeeCheckoutDone && setting.isCodFeeEmailDone)} primary onClick={testApp}>Create test order now</Button> 
            <br/><br/>
            </Tooltip> 
            {testOrderLoading 
            && (
            <Spinner accessibilityLabel="Spinner example" size="large" /> )}
            {orderLink && (
            <>
            <br/>
            <Badge status='success'>Order Created successfully</Badge>
            <br/><br/>
            <Link url={orderLink} external> Click to view OTP Box</Link>
            <br/>
            </>
            )
            }
            </Stack.Item>
            <br/> 
          </Collapsible>
          </Stack>
          </Card> */}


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
        </Layout.Section>
      </Layout>
    </Card.Section>
  );
};

export default CODFeesSettings;