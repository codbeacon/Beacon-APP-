import React, {useContext, useState} from 'react';
import {
  Card, TextField, FormLayout, Button, Banner
} from "@shopify/polaris";
import { StoreContext } from "../../Context/Store";
import RevealTextField from '../RevealTextField';
import useApi from '../../Hooks/useApi'
import I18n from "../../i18n-lang";

const Smsshare = ({}) => {
  const {
    setting: [setting, setSetting],
    twilioPricing,
    contextualBar: [contextualBar, setContextualBar],
  } = useContext(StoreContext);

  const [setup, setSetup] = useState({
    login: '',
    password: '',
  });

  const [setupError, setSetupError] = useState('');

  const [{ loading, error }, requestAccessToken] = useApi({
    url: `https://${process.env.APP_HOST}/settings/get_sms_share_token`,
    method: 'POST',
    data: setup
  }, {manual: true})

  const handleSetupChange = (key) => (value) => {
    setSetup({
      ...setup,
      [key]: value
    })
  };

  const handleSettingChange = (key) => (value) => {
    setSetting({
      ...setting,
      [key]: value
    })
    !contextualBar && setContextualBar(true)
  };

  const onRequestAccessToken = () => {
    requestAccessToken().then(resp => {
      if (resp.status === 200 && resp?.data?.token) {
        // setSetup({login: '', password: ''})
        setSetting({
          ...setting,
          providerApiKey: resp.data.token
        })
        !contextualBar && setContextualBar(true)
      } else {
        setSetupError(resp.data.error)
      }
    }).catch(error => {
      setSetupError(error)
    })
  }

  return (
    <Card
      title={I18n.t('admin.x_configuration', { brand: 'ProWebSms (smshare)' })}
      sectioned
      actions={[{
        content: I18n.t('admin.create_x_account', { brand: 'ProWebSms (smshare)' }),
        external: true,
        url: 'https://www.prowebsms.com/'
      }]}>
      {
        (error || setupError) &&
        <>
        <Banner
          title={I18n.t('admin.bulk_processing_error')}
          status="critical"
        >
          <p>
            { setupError || I18n.t('admin.something_went_wrong')}
          </p>
        </Banner>
        <br/>
        </>
      }
      <FormLayout>
        <FormLayout.Group>
          <TextField
            label='Login ID'
            value={setup.login}
            onChange={handleSetupChange('login')}
          />
          <RevealTextField
            label='Password'
            value={setup.password}
            onChange={handleSetupChange('password')}
            type='password'
          />
          <Button loading={loading} onClick={onRequestAccessToken}>
            {I18n.t('admin.get_access_token')}
          </Button>
        </FormLayout.Group>
        <FormLayout.Group>
          <TextField
            label='Access Token'
            value={setting.providerApiKey}
            onChange={handleSettingChange('providerApiKey')}
            placeholder='1f0asdas01313sdas0asdasas13asa'
            type='text'
          />
          <TextField
            label='Gateway UUID (optional)'
            value={setting.providerSenderId}
            onChange={handleSettingChange('providerSenderId')}
            placeholder='1f0asdas01313sdas0asdasas13asa'
            type='text'
          />
        </FormLayout.Group>
      </FormLayout>
    </Card>
  )
};

export default Smsshare;