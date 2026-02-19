import React, { useState, useCallback, useContext,useEffect } from "react";
import Api from "../Services/Api";
import { camelizeKeys } from "humps";
import { StoreContext } from "../Context/Store";
import {
  Layout,
  Card,
  Form,
  FormLayout,
  Popover,
  Scrollable,
  SettingToggle,
  Checkbox,
  Tag,
  Banner,
  RangeSlider,
  TextField,
  ChoiceList,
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



const CODShowHide = () => {
  
  const {
    banner: [banner, setBanner],
    contextualBar: [contextualBar, setContextualBar],
    plan: [plan, setPlan],
    shop: [shop, setShop],
    setting: [setting, setSetting],
    tab: [tab, setTab],
    crispUrl,
    twilioPricing,
    isPrepaidEnabled
  } = useContext(StoreContext);
  const prepaidTabIncrement = isPrepaidEnabled?1:0;

  const [{ data: apiData, loading, error }, saveSettings] = useApi({
    url: `https://${process.env.APP_HOST}/settings`,
    method: 'POST'
  }, {manual: true})


  const [{ data: provinceData, plloading, plerror }, getProvinces] = useApi({
    url: `https://${process.env.APP_HOST}/settings/provinces`,
    method: 'GET',
  }, {manual: true})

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


  const load = () => {
    getProvinces().then(resp => {
      console.log('Loaded provinces')
    }).catch()
  }

  useEffect(() => { 
    if(provinceData==undefined){
      load()
    }

  }, [provinceData]);


  const handleSettingChange = (key) => (value) => {
    setSetting({
      ...setting,
      [key]: value,
    });
    !contextualBar && setContextualBar(true);
  };

  const [selectedCountries, setSelectedCountries] = useState([]);
  const [popoverActive, setPopoverActive] = useState(false);
  const togglePopoverActive = useCallback(
    () => setPopoverActive((popoverActive) => !popoverActive),
    [],
  );
  const activator = (
    <Button onClick={togglePopoverActive} disclosure>
      Select Countries
    </Button>
  );

  const [popoverActiveProvince, setPopoverActiveProvince] = useState(false);
  const togglePopoverActiveProvince = useCallback(
    () => setPopoverActiveProvince((popoverActiveProvince) => !popoverActiveProvince),
    [],
  );
  const activatorProvince = (
    <Button onClick={togglePopoverActiveProvince} disclosure>
      Select Provinces to Show 
    </Button>
  );


  const [popoverActiveProvinceHide, setPopoverActiveProvinceHide] = useState(false);
  const togglePopoverActiveProvinceHide = useCallback(
    () => setPopoverActiveProvinceHide((popoverActiveProvinceHide) => !popoverActiveProvinceHide),
    [],
  );
  const activatorProvinceHide = (
    <Button onClick={togglePopoverActiveProvinceHide} disclosure>
      Select Provinces to Hide 
    </Button>
  );



  const [popoverActive2, setPopoverActive2] = useState(false);
  const togglePopoverActive2 = useCallback(
    () => setPopoverActive2((popoverActive2) => !popoverActive2),
    [],
  );
  const activator2 = (
    <Button onClick={togglePopoverActive2} disclosure>
      Select Delivery Method
    </Button>
  );

  const [selected, setSelected] = useState([]);
  const handleChange = (key) => useCallback((value) => {
    value = value.toString();
    setSelected(value)
    setSetting({
      ...setting,
      [key]: value,
    });
    
    !contextualBar && setContextualBar(true);
  });

  const handleSubmit = async () => {
    const resp = await saveSettings({data: setting})
    if (resp?.status === 200) {
      setContextualBar(false)
      setBanner({
        active: true,
        status: 'success',
        text: I18n.t('admin.settings_saved')
      })
    } else {
      setBanner({
        active: true,
        status: 'warning',
        text: I18n.t('admin.something_went_wrong')
      })
    }
  };

  return (
    <Card.Section>
             {(plan.name=='Free' || !shop.charge_id) && (
        <>
          <Banner
            status='warning'
            title='COD Show/Hide feature running in test mode.'
          >
            <div dangerouslySetInnerHTML={{
              __html: 'You need to upgrade your plan to Paid Plan. This feature will be disabled after 10 Orders'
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
            title='COD Show Hide feature is locked'
          >
            <div dangerouslySetInnerHTML={{
              __html: 'You need to upgrade your plan to pro or higher to enable COD Show Hide in your store. The feature is currently locked and will not work in desired way.'
            }} />

            <div style={{ marginBottom: 10 }} onClick={() => setTab(7+prepaidTabIncrement)}>
                        <Button>Upgrade Now</Button>
             </div>
          </Banner>
        
          <br />
          </>)
        }    


      <Form onSubmit={handleSubmit}>
            <Banner
            status='info'
          >
            <div dangerouslySetInnerHTML={{
              __html: 'Set the below rules to Show or Hide your payment method name like Cash on delivery so that only selected audience (customers) can view the payment method on the Checkout Page.'
            }} />
          </Banner>   
        <Layout>

 
   
            <Layout.AnnotatedSection
            title='Payment method and Shipping Method Name Configuration'
            description='Payment method name and shipping method name to apply below rules to Show or Hide like Cash on Delivery (COD).'
            >
          <Card sectioned>
            <Stack vertical>
          {/* <TextField
            label='Enter the payment method name to apply below rules to Show or Hide'
            value={setting.paymentMethodName}
            onChange={handleSettingChange("paymentMethodName")}
            placeholder='Cash on Delivery'
            helpText={
              <> Enter the name of payment method name (Can get from Checkout page) or <a href='https://petalite-asp-9c6.notion.site/How-to-find-the-Payment-method-name-to-configure-on-COD-King-App-44a034b48fe441739f80c632755d542b?pvs=4' target="_blank">See how to find Payment method name</a> </>
            }
          /> */}
            <Select
            label="Select your Cash On Delivery payment method"
            options= {paymentMethods?.paymentMethods?.map((payment_method) => ({
              value: payment_method.value,
              label: payment_method.label,
            }))}
            
            helpText=
            {<span
            dangerouslySetInnerHTML={{
              __html: 'Select your Cash On Delivery payment method on the dropdown below to apply below rules to Show or hide the payment method during the Shopify Checkout.'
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
                  __html: "Hide Shipping Method on below rules as well",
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
            </Layout.AnnotatedSection>
            {/* <Card sectioned title='Hide COD (Cash on delivery payment method) based on order total'> */}
              <Layout.AnnotatedSection
                title="Hide Payment method based on Cart Value"
                description="Set the range of cart value to Show Payment method, if cart value will be outside this range then payment method will be hidden."
              >
                <Card sectioned>
                <FormLayout.Group>
                  <TextField
                    label={"Min Order total in " + shop.currency }
                    value={setting.minCartTotal}
                    onChange={handleSettingChange('minCartTotal')}
                    placeholder={50}
                    type='number'
                    min={0}
                    step={1}
                    helpText='If order total is less than this value then Payment method will be hidden'
                  />
                  <TextField
                    label='Max Order total'
                    value={setting.maxCartTotal}
                    onChange={handleSettingChange('maxCartTotal')}
                    placeholder={500}
                    type='number'
                    min={0}
                    step={1}
                    helpText='If order total is more than this value then Payment method will be hidden'
                  />
                  
                </FormLayout.Group>
                </Card>
              </Layout.AnnotatedSection>
            {/* </Card> */}
            <Layout.AnnotatedSection 
            title = 'Show or Hide Payment method based on Location'
            description = 'Show payment method (like COD) on selected locations.'>
            <Card  title='Show or hide payment method on limited Countries'>
              <Card.Section>
             
              
                  Show payment method only on selected countries, if none selected then it will be shown in all countries by default.
                  <Popover
                  active={popoverActive}
                  activator={activator}
                  onClose={togglePopoverActive}>
                    <Scrollable shadow style={{height: '300px'}} focusable>
                      <OptionList
                        title="Countries to Enable Payment Method"
                        onChange={handleChange('selectedCountries')}
                        options={countries}
                        selected={(setting.selectedCountries!== undefined && setting.selectedCountries!==null) ? setting?.selectedCountries?.split(','):''}
                        allowMultiple
                      />
                    </Scrollable>
                </Popover>
                <br/>
                {setting.selectedCountries!='' && setting.selectedCountries!==undefined && setting.selectedCountries!==null && setting?.selectedCountries.split(',').length>0 &&  
                  <Tag>
                    Selected Values : {setting.selectedCountries}
                  </Tag>
                  }
             </Card.Section>
            </Card>
            <Card sectioned title='Show or hide payment method on limited Provinces/States'>
              
               <FormLayout.Group>
                <Layout.Section oneHalf>
                  Show in Specific Provinces or States - Rest all states/Provinces will be hidden.
              <Popover
                  active={popoverActiveProvince}
                  activator={activatorProvince}
                  onClose={togglePopoverActiveProvince}>
                    <Scrollable shadow style={{height: '300px'}} focusable>
                      <OptionList
                        
                        title="Provinces to Enable Payment Method"
                        onChange={handleChange('showProvinces')}
                        options={provinceData?.provinces?.map((province) => ({
                          value: province.provinceCode,
                          label: province.countryName + " - " + province.provinceName
                        }))}
                        selected={(setting.showProvinces && setting.showProvinces!== undefined && setting.showProvinves!==null) ? setting?.showProvinces?.split(','):''}
                        allowMultiple
                      />
                    </Scrollable>
                </Popover>
                <br/>
                {setting.showProvinces && setting.showProvinces!='' && setting.showProvinces!==undefined && setting.showProvinces!==null && setting?.showProvinces.split(',').length>0 &&  
                
                <Tag>
                   Selected Values : {setting.showProvinces}
                  </Tag>
                  }
                </Layout.Section>
                <Layout.Section oneHalf>
         
       
            
                  Hide in Specific Provinces or States - Rest all states/Provinces will be Shown.
              <Popover
                  active={popoverActiveProvinceHide}
                  activator={activatorProvinceHide}
                  onClose={togglePopoverActiveProvinceHide}>
                    <Scrollable shadow style={{height: '300px'}} focusable>
                      <OptionList
                        
                        title="Provinces to Hide Payment Method"
                        onChange={handleChange('hideProvinces')}
                        options={provinceData?.provinces?.map((province) => ({
                          value: province.provinceCode,
                          label: province.countryName + " - " + province.provinceName
                        }))}
                        selected={(setting.hideProvinces && setting.hideProvinces!== undefined && setting.hideProvinces!==null) ? setting?.hideProvinces?.split(','):''}
                        allowMultiple
                      />
                    </Scrollable>
                </Popover>
                <br/>
                {setting.hideProvinces && setting.hideProvinces!='' && setting.hideProvinces!==undefined && setting.hideProvinces!==null && setting?.hideProvinces.split(',').length>0 &&  
                  <Tag>
                   Selected Values : {setting.hideProvinces}
                  </Tag>
                  }
                </Layout.Section>
                </FormLayout.Group> 
            </Card>
            <Card title = 'Show Payment method on limited zip codes'>
              <Card.Section>
              <TextField
                    label='Limit zip codes to enable Payment method'
                    value={setting.selectedZips}
                    onChange={handleSettingChange("selectedZips")}
                    placeholder='560001,560002,560010'
                    multiline={5}
                    maxLength={30000}
                    helpText={
                       <> Enter list of zip codes (comma separated) where you want to show Cash on delivery payment method, leave blank if you dont want to filter based on Zip codes </>
                    }
                  />
              </Card.Section>
            </Card>

            <Card title = 'Hide Payment method on below zip codes'>
              <Card.Section>
              <TextField
                    label='Add zip codes to hide payment method method'
                    value={setting.excludedZips}
                    onChange={handleSettingChange("excludedZips")}
                    placeholder='560001,560002,560010'
                    multiline={5}
                    maxLength={30000}
                    helpText={
                       <> Enter list of zip codes (comma separated) where you want to hide payment method(like Cash on delivery), leave blank if you dont want to hide based on Zip codes </>
                    }
                  />
              </Card.Section>
            </Card>
            </Layout.AnnotatedSection>
            <Layout.AnnotatedSection  title="Miscellaneous critierias">
            <Card title="Hide Payment method for following delivery methods">
              <Card.Section>
           
                    <Popover
                  active={popoverActive2}
                  activator={activator2}
                  onClose={togglePopoverActive2}>
                     <Scrollable shadow style={{height: '300px'}} focusable>
                  <OptionList
                    title='Delivery methods to Hide Payment method'
                    options={[
                      {
                        label: 'Local',
                        value: 'LOCAL',
                        helpText: 'The order is delivered using a local delivery service.',
                      },
                      {
                        label: 'Pickup Point',
                        value: 'PICKUP_POINT',
                        helpText:
                          'Local Pickup at point.',
                      },
                      {
                        label: 'Pickup',
                        value: 'PICK_UP',
                        helpText:
                          'The order is picked up by the customer.',
                      },
                      {
                        label: 'Retail',
                        value: 'RETAIL',
                        helpText:
                          'The order is delivered to a retail store.',
                      },
                      {
                        label: 'Shipping',
                        value: 'SHIPPING',
                        helpText:
                          'The order is shipped.',
                      },
                    ]}
                    allowMultiple
                    selected={setting.hideDeliveryMethod==undefined? []:setting?.hideDeliveryMethod?.split(',')}
                    onChange={handleChange('hideDeliveryMethod')}
                  />
                  </Scrollable>
                  </Popover>
              </Card.Section>
            </Card>
             
       
             
            <Card title = 'Hide Payment method on selected Product IDs'>
              <Card.Section>
              <TextField
                    label='Enter product IDs to hide Cash on delivery'
                    value={setting.selectedProductIds}
                    onChange={handleSettingChange("selectedProductIds")}
                    placeholder='8206374764828,8206374764829'
                    multiline={5}
                    maxLength={10000}
                    helpText={
                       <> Enter list of Product IDs (comma separated) where you want to hide payment method, leave blank if you dont want to hide based on Product IDs,  <a href='https://busy-decision-cb2.notion.site/How-to-find-Product-ID-in-Shopify-3f63a577667a4ebba0fccaa7e630483d' target="_blank">See how to find Product IDs</a> </>
                    }
                  />
                  
              </Card.Section>
            </Card>

            <Card title = 'Show Payment method on selected Product IDs'>
              <Card.Section>
              <TextField
                    label='Enter product IDs to Show Cash on delivery'
                    value={setting.showProductIds}
                    onChange={handleSettingChange("showProductIds")}
                    placeholder='8206374764828,8206374764829'
                    multiline={5}
                    maxLength={10000}
                    helpText={
                       <> Enter list of Product IDs (comma separated) where you want to show payment method, leave blank if you dont want to show based on Product IDs,  <a href='https://busy-decision-cb2.notion.site/How-to-find-Product-ID-in-Shopify-3f63a577667a4ebba0fccaa7e630483d' target="_blank">See how to find Product IDs</a> </>
                    }
                  />
                  
              </Card.Section>
            </Card>

            <Card title = 'Hide Payment method on selected Product Variant IDs'>
              <Card.Section>
              <TextField
                    label='Enter product Variant IDs to hide Cash on delivery'
                    value={setting.hideProductVariantIds}
                    onChange={handleSettingChange("hideProductVariantIds")}
                    placeholder='45486422130972,45486422130973'
                    multiline={5}
                    maxLength={30000}
                    helpText={
                       <> Enter list of Product Variant IDs (comma separated) where you want to hide payment method, leave blank if you dont want to hide based on Product Variant IDs</>
                    }
                  />
                  
              </Card.Section>
            </Card>

            <Card title = 'Hide Payment method on selected Phone numbers'>
              <Card.Section>
              <TextField
                    label='Enter Phone numbers to hide Payment method - Black list bad phone numbers'
                    value={setting.phoneNumbers}
                    maxLength={30000}
                    onChange={handleSettingChange("phoneNumbers")}
                    placeholder='9920751234,9351234123'
                    multiline={5}
                    helpText={
                       <> Enter list of Phone numbers (comma separated without country code and no space, example 9999123412) where you want to hide payment method, leave blank if you dont want to hide based on Phone numbers. </>
                    }
                  />
              </Card.Section>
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

export default CODShowHide;
