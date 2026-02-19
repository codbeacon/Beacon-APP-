import React, {useEffect, useContext} from 'react';
import {
  Card, TextField, FormLayout
} from "@shopify/polaris";
import { StoreContext } from "../../Context/Store";
import RevealTextField from '../RevealTextField';
import I18n from "../../i18n-lang";

const BrandedSMS = ({}) => {
  const {
    setting: [setting, setSetting],
    twilioPricing,
    contextualBar: [contextualBar, setContextualBar],
  } = useContext(StoreContext);


  const sid = setting.providerApiKey?.split(':')[0];
  const token = setting.providerApiKey?.split(':')[1];

  const handleSettingChange = (key) => (value) => {
    if (key === 'sid') {
      setSetting({
        ...setting,
        providerApiKey: `${value}:${token}`
      })
    } else if (key === 'token') {
      setSetting({
        ...setting,
        providerApiKey: `${sid}:${value}`
      })
    } else {
      setSetting({
        ...setting,
        [key]: value
      })
    }
    !contextualBar && setContextualBar(true)
  };

  useEffect(() => {
    if (setting.providerApiKey === ':') {
      setSetting({
        ...setting,
        providerApiKey: ''
      })
    }
  }, [setting.providerApiKey]);


  return (
    <Card
      title={I18n.t('admin.x_configuration', { brand: 'Branded SMS' })}
      sectioned
      actions={[{
        content: I18n.t('admin.create_x_account', { brand: 'Branded SMS' }),
        external: true,
        url: 'https://brandedsmspakistan.com'
      }]}>
      <FormLayout>
        <FormLayout.Group>
          <TextField
            label='Email'
            value={sid}
            onChange={handleSettingChange('sid')}
            placeholder='abc@xyz.com'
          />
          <RevealTextField
            label='API Key'
            value={token}
            onChange={handleSettingChange('token')}
            placeholder='1f0asdas01313sdas0asdasas13asa'
            type='password'
          />
          <TextField
            label='Sender ID'
            value={setting.providerSenderId}
            onChange={handleSettingChange('providerSenderId')}
            placeholder='8583'
          />
        </FormLayout.Group>
      </FormLayout>
    </Card>
  )
};

export default BrandedSMS;