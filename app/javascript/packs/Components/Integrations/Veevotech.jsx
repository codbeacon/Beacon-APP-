import React, {useContext} from 'react';
import {
  Card, TextField, FormLayout
} from "@shopify/polaris";
import { StoreContext } from "../../Context/Store";
import RevealTextField from '../RevealTextField';
import I18n from "../../i18n-lang";

const Veevotech = ({}) => {
  const {
    setting: [setting, setSetting],
    twilioPricing,
    contextualBar: [contextualBar, setContextualBar],
  } = useContext(StoreContext);


  const handleSettingChange = (key) => (value) => {
    setSetting({
      ...setting,
      [key]: value
    })
    !contextualBar && setContextualBar(true)
  };


  return (
    <Card
      title={I18n.t('admin.x_configuration', { brand: 'Veevotech' })}
      sectioned
      actions={[{
        content: I18n.t('admin.create_x_account', { brand: 'Veevotech' }),
        external: true,
        url: 'https://veevotech.com/vt_sms_api'
      }]}>
      <FormLayout>
        <FormLayout.Group>
          <RevealTextField
            label='API Key'
            value={setting.providerApiKey}
            onChange={handleSettingChange('providerApiKey')}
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

export default Veevotech;