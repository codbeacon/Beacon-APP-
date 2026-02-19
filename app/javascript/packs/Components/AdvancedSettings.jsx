import React, { useState, useCallback, useContext } from "react";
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
import { CircleInformationMajor, CashDollarMajor, SmileyJoyMajor } from "@shopify/polaris-icons";
import I18n from "../i18n-lang";
import useApi from '../Hooks/useApi'
import Twilio from './Integrations/Twilio';
import Wavecell from './Integrations/Wavecell';
import ChatApi from './Integrations/ChatApi';
import SmsShare from './Integrations/Smsshare';
import Veevotech from './Integrations/Veevotech';
import BrandedSms from './Integrations/Brandedsms';
import Ismart from './Integrations/Ismart';
import Winsms from './Integrations/Winsms';
import Esms from './Integrations/Esms';
import PalPigeon from './Integrations/PalPigeon';
import Movider from "./Integrations/Movider";

const providers = [
  {label: 'None', value: ''},
  {label: 'Twilio (Global)', value: 'SmsServices::TwilioSmsService'},
  {label: 'Wavecell (Global)', value: 'SmsServices::WavecellSmsService'},
  {label: 'Chat API (Whatsapp Global)', value: 'WhatsappServices::ChatapiWhatsappService'},
  {label: 'ProWebSms (Smshare) (Global)', value: 'SmsServices::SmsshareSmsService'},
  {label: 'Veevotech (Pakistan)', value: 'SmsServices::VeevotechSmsService'},
  {label: 'Branded SMS (Pakistan)', value: 'SmsServices::BrandedSmsService'},
  {label: 'iSmart (Oman)', value: 'SmsServices::IsmartSmsService'},
  {label: 'Winsmspro (Tunisia)', value: 'SmsServices::WinsmsproSmsService'},
  {label: 'eSMS (Vietnam)', value: 'SmsServices::ESmsService'},
  {label: 'PalPigeon (Turkey)', value: 'SmsServices::PalPigeonSmsService'},
  {label: 'Movider (Philippines)', value: 'SmsServices::MoviderSmsService'},
];

const integrationsMap = {
  'SmsServices::TwilioSmsService': <Twilio />,
  'SmsServices::WavecellSmsService': <Wavecell />,
  'WhatsappServices::ChatapiWhatsappService': <ChatApi />,
  'SmsServices::SmsshareSmsService': <SmsShare />,
  'SmsServices::VeevotechSmsService': <Veevotech />,
  'SmsServices::BrandedSmsService': <BrandedSms />,
  'SmsServices::IsmartSmsService': <Ismart />,
  'SmsServices::WinsmsproSmsService': <Winsms />,
  'SmsServices::ESmsService': <Esms />,
  'SmsServices::PalPigeonSmsService': <PalPigeon />,
  'SmsServices::MoviderSmsService': <Movider />,
}

const AdvancedSettings = () => {
  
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
    setSetting({
      ...setting,
      [key]: value,
    });
    !contextualBar && setContextualBar(true);
  };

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
      <Form onSubmit={handleSubmit}>
        <Layout>
          <Layout.Section oneHalf>
            <Card sectioned title={I18n.t('admin.otp_settings')}>
            <Link
                    onClick={() => {
                      setTab(1)
                  0}}
                    >
                    Basic OTP Setup
                  </Link>
                  <br/>
              <FormLayout>
                <FormLayout.Group>
                  <TextField
                    label={I18n.t('admin.max_retries')}
                    value={setting.maxRetries ? '' + setting.maxRetries : '5'}
                    onChange={handleSettingChange('maxRetries')}
                    placeholder={5}
                    type='number'
                    min={1}
                    max={5}
                    step={1}
                    helpText='Maximum limit is 5'
                  />
                  <TextField
                    label='Wait time between 2 retries'
                    value={setting.otpWaitTime ? '' + setting.otpWaitTime : '30'}
                    onChange={handleSettingChange('otpWaitTime')}
                    placeholder={30}
                    type='number'
                    helpText='Wait time between 2 OTPs - The Resend button will be disabled till this number of seconds.'
                    min={10}
                    max={180}
                    step={10}
                  />
                  <TextField
                    label={I18n.t('admin.otp_fallback_text')}
                    value={setting.otpFallbackText}
                    placeholder='In case you dont receive OTP, Reach out to support@example.com with your Order ID'
                    onChange={handleSettingChange('otpFallbackText')}
                    helpText='This text will be shown on top OTP box - Mention any message that you want to convey to customers, if they dont receive OTP.'
                    multiline={2}
                  />
                </FormLayout.Group>
              </FormLayout>
            </Card>
            <Card sectioned title={I18n.t('admin.link_settings')}>
              <FormLayout>
                <FormLayout.Group>
                  <Checkbox
                    label={I18n.t('admin.auto_verify')}
                    checked={setting.autoVerify}
                    onChange={handleSettingChange('autoVerify')}
                    helpText={I18n.t('admin.auto_verify_help')}
                  />
                  <Checkbox
                    label={I18n.t('admin.show_cancel_button')}
                    checked={setting.showCancelButton}
                    onChange={handleSettingChange('showCancelButton')}
                    help={I18n.t('admin.show_cancel_button_help')}
                  />
                </FormLayout.Group>
              </FormLayout>
            </Card>
            
            <Card sectioned title='Custom Script'>
              <FormLayout>
                <FormLayout.Group>
                <TextField
                    label='Custom Javascript - Executes post Verification'
                    value={setting.customScript}
                    onChange={handleSettingChange("customScript")}
                    placeholder='console.log("hello");'
                    multiline={5}
                    helpText={
                       <>This Javascript will be executed when the phone number is verified through OTP (Only once). Generally add your analytics related script. Test your script <a href='https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval' target="_blank">here</a> </>
                    }
                  />
                </FormLayout.Group>
              </FormLayout>
            </Card>


          </Layout.Section>
          <Layout.Section oneHalf>
            <Card
              sectioned
              title={I18n.t('admin.network_provider_integration')}
              actions={[{
                content: I18n.t('admin.need_help'),
                onAction: () => window.$crisp.push(['do', 'chat:open'])
              }]}>
              <FormLayout>
                <FormLayout.Group>
                  <Select
                    label={I18n.t('admin.network_provider')}
                    options={providers}
                    onChange={handleSettingChange('provider')}
                    value={setting.provider}
                  />
                </FormLayout.Group>
                <FormLayout.Group>
                  <div style={{display: 'flex', justifyContent: 'flex-start'}}>
                    <TextStyle variation='strong'>
                      {I18n.t('admin.integration_cost_reduce')}
                    </TextStyle>
                    <Icon
                      source={SmileyJoyMajor}
                      color="highlight" />
                  </div>
                </FormLayout.Group>
                {integrationsMap[setting.provider]}
              </FormLayout>
            </Card>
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

export default AdvancedSettings;
