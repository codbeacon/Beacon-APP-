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
import { RefreshMajor } from '@shopify/polaris-icons';

import I18n from "../i18n-lang";
import useApi from '../Hooks/useApi'
import EnableWhatsAppComp from './EnableWhatsAppComp'


const OrderNotification = () => {
  const {
    banner: [banner, setBanner],
    contextualBar: [contextualBar, setContextualBar],
    plan: [plan, setPlan],
    shop: [shop, setShop],
    setting: [setting, setSetting],
    templateFocus: [templateFocus, setTemplateFocus],
    tab: [tab, setTab],
    crispUrl,
    twilioPricing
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

  const whatsappEnabledCountry = useState(process.env.WHATSAPP_COUNTRIES.split(',').includes(shop.country_code));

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

  const [{data, loading: settingsLoading}, refetchSettings] = useApi({
    url: '/settings/setting',
    method: 'get'
  }, {manual: true})

  const refreshSettings = () => {
    refetchSettings().then(resp => {
      if (resp.status === 200) {
        setSetting(resp.data.setting);
      }
    }).catch(error => {})
  }

  useEffect( () => {
    /*
      This code will update the setting data on click of order notification tab
    */
    refreshSettings();
  },[]);

  return (
    <>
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

            {/* <Card sectioned title='Activate Order Update Messages'> */}
              
              <FormLayout.Group>
                <FormLayout.Group>
                  <Card sectioned title='Enable SMS Notification'>
                    <FormLayout.Group>
                      <Checkbox
                          label={
                            <span
                              dangerouslySetInnerHTML={{
                                __html: 'Activate  Order Confirmation SMS',
                              }}
                            />
                          }
                          helpText='Sends SMS notification when customer places order. If OTP verification is enabled then this message is sent after OTP verification is done. Improves user engagement and builds trust for your store.'
                          checked={setting.confirmationSmsEnabled}
                          onChange={handleSettingChange('confirmationSmsEnabled')}
                        />                  
                        <TextField
                        disabled={ true}
                        onBlur={() => setTemplateFocus(false)}
                        focused={templateFocus}
                        label='SMS Preview'
                        value={setting.orderConfirmationTemplate}
                        //onChange={handleSettingChange("abandonedTemplate")}
                        placeholder={process.env.CONFIRMATION_TEMPLATE}
                        multiline={2}
                        maxLength={140}
                        showCharacterCount
                        helpText={
                          <>Modifying SMS template may need approval from government. <Link external onClick={() => window.$crisp.push(["do", "chat:open"])}>Chat with us</Link> for editing template.</>
                        }
                      />
                    </FormLayout.Group>
                    
                    {/* start */}
                    <FormLayout.Group>
                    <Checkbox
                        label={
                          <span
                            dangerouslySetInnerHTML={{
                              __html: 'Activate Order Fulfilment Message',
                            }}
                          />
                        }
                        helpText='Sends SMS notification when the order is marked fulfiled in Shopify (Either Manually or through automation).'
                        checked={setting.enableFulfilmentMessage}
                        onChange={handleSettingChange('enableFulfilmentMessage')}
                      />
                        <TextField
                        disabled={ true}
                        onBlur={() => setTemplateFocus(false)}
                        focused={templateFocus}
                        label='SMS Preview'
                        value={setting.fulfilmentTemplate}
                        //onChange={handleSettingChange("abandonedTemplate")}
                        placeholder='Thanks for your order number {{number}} with {{store}}, your order is now being shipped.'
                        multiline={2}
                        maxLength={140}
                        showCharacterCount
                        helpText={
                          <>Modifying SMS template may need approval from government. <Link external onClick={() => window.$crisp.push(["do", "chat:open"])}>Chat with us</Link> for editing template.</>
                        }
                      />

                    </FormLayout.Group>
                    {/* end */}
                  </Card>

                <Card sectioned title='Enable WhatsApp Notification'>
                  <div>
                    <div style={{ textAlign: 'right' }}>
                        <Button
                          disabled={settingsLoading}
                          icon={RefreshMajor}
                          onClick={refreshSettings}>
                            {I18n.t('admin.refresh')}
                        </Button>
                    </div>
                    <EnableWhatsAppComp />
                  </div>

                 <div style={{ marginTop: 20 }}></div>

                  {/* start */}
                  {whatsappEnabledCountry[0] &&  
                  (<FormLayout.Group>
                    <Checkbox
                      label={
                        <span
                          dangerouslySetInnerHTML={{
                            __html: 'Send Whatsapp message on Order Placement',
                          }}
                        />
                      }
                      helpText={<>Sends Whatsapp message to customer after placing the order. This helps in building customer trust and reduce the duplicate orders.</>}
                      checked={setting.confirmationWhatsapp}
                      onChange={handleSettingChange('confirmationWhatsapp')}
                      disabled={setting.whatsappApprovalStatus !== 'approved'}
                    />
                    <img src='https://cdn.shopify.com/s/files/1/0743/3119/3628/files/x4SVNU.png?v=1701069271' width='100%' />
                    </FormLayout.Group>)
                  }
                  {/* end */}

                  {whatsappEnabledCountry[0] &&  
                    (<FormLayout.Group>
                      <Checkbox
                        label={
                          <span
                            dangerouslySetInnerHTML={{
                              __html: 'Send Whatsapp message on Order Fulfilment',
                            }}
                          />
                        }
                        helpText={<>Sends Whatsapp message to customer after order is marked as fulfiled in Shopify either manually or through any automation.</>}
                        checked={setting.fulfilmentWhatsapp}
                        onChange={handleSettingChange('fulfilmentWhatsapp')}
                        disabled={setting.whatsappApprovalStatus !== 'approved'}
                      />
                      <img src='https://cdn.shopify.com/s/files/1/0743/3119/3628/files/b.png?v=1701082382' width='100%' />
                      </FormLayout.Group>)
                    }
                </Card>
              </FormLayout.Group>
             </FormLayout.Group>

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
    </>
  )
};

export default OrderNotification;
