import React, {useContext} from 'react';
import {
  Card, TextField, FormLayout
} from "@shopify/polaris";
import { StoreContext } from "../../Context/Store";
import RevealTextField from '../RevealTextField';
import I18n from "../../i18n-lang";

const ChatApi = ({}) => {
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
      title={I18n.t('admin.x_configuration', { brand: 'Chat API' })}
      sectioned
      actions={[{
        content: I18n.t('admin.create_x_account', { brand: 'Chat API' }),
        external: true,
        url: 'https://chat-api.com/en/'
      }]}>
      <FormLayout>
        <FormLayout.Group>
          <TextField
            label='Instance ID'
            value={setting.providerSenderId}
            onChange={handleSettingChange('providerSenderId')}
            placeholder='12345'
          />
          <RevealTextField
            label='Token'
            value={setting.providerApiKey}
            onChange={handleSettingChange('providerApiKey')}
            placeholder='r0asdas01313sdas0asdasas13asa'
            type='password'
          />
        </FormLayout.Group>
      </FormLayout>
    </Card>
  )
};

export default ChatApi;