import React, {useEffect, useContext} from 'react';
import {
  Card, TextField, FormLayout
} from "@shopify/polaris";
import { StoreContext } from "../../Context/Store";
import RevealTextField from '../RevealTextField';
import I18n from "../../i18n-lang";

const Wavecell = ({}) => {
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
      title={I18n.t('admin.x_configuration', { brand: 'Wavecell' })}
      sectioned
      actions={[{
        content: I18n.t('admin.create_x_account', { brand: 'Wavecell' }),
        external: true,
        url: 'https://share-referral.8x8.com/mzqSIvC'
      }]}>
      <FormLayout>
        <FormLayout.Group>
          <TextField
            label='Sub Account ID'
            value={sid}
            onChange={handleSettingChange('sid')}
            placeholder='shq_321_otaz'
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
            placeholder='yourbrand'
          />
        </FormLayout.Group>
      </FormLayout>
    </Card>
  )
};

export default Wavecell;