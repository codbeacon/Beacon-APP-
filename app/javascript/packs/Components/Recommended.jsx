import React, {useState, useContext, useEffect} from 'react';
import { Card, Button, Link, Banner, List, CalloutCard, FormLayout } from '@shopify/polaris';
import useClippy from 'use-clippy';
import I18n from '../i18n-lang'
import { StoreContext } from "../Context/Store";
import Fast from "../Assets/fast"

const scriptUrl = `http://${process.env.APP_HOST}/script.js`

const scriptData = `<!-- CODBeacon ${I18n.t('admin.starts')} -->
  <script>
    (function () {
      try {
        if (!window.Shopify.Checkout && !window.Shopify.checkout) return;
        document.body.style.opacity = 0;
        var script = document.createElement('script');
        script.src = '${scriptUrl}';
        script.async = false;
        var head = document.getElementsByTagName('head')[0];
        head.insertBefore(script, head.firstChild);
      } catch(e) {
        document.body.style.opacity = 1;
      }
    })();
  </script>
<!-- CODBeacon ${I18n.t('admin.ends')} -->`;

const Recommended = () => {
  const {
    shop: [shop],
  } = useContext(StoreContext);
  const [copied, setCopied] = useState();
  const [clipboard, setClipboard] = useClippy();

  const copyToClipboard = () => {
    setClipboard(scriptData)
    setCopied(true)
  };

  useEffect(() => {
    let timeout = ''
    if (copied) {
      timeout = setTimeout(() => {
        setCopied(false)
      }, 3000);
    }
    return () => clearTimeout(timeout)
  }, [copied, setTimeout, clearTimeout])

  
  return (
    <>
    <FormLayout.Group>
    <CalloutCard
              title="Reduce time to load OTP box"
              illustration={Fast}
              primaryAction={{
                primary: true,
                content: 'Open Checkout Settings',
                external: true,
                url:`https://${shop.shopify_domain}/admin/settings/checkout`,
              }}
              secondaryAction={{
                primary: false,
                content: 'Watch Quick Video',
                external:true,
                url:'https://github.com/amandeep009/resources/blob/0ff0920723a438b06165efdf27be7407f545810d/load_otp_fast.gif',
              }}

            >
            
           <p><b><u> One time - Simple Steps</u></b></p>
           <p> 1. <b>Copy </b> the script on right panel. <b>→</b>	</p>
           <p> 2. Click on - <b> Open Checkout Settings</b> button below.</p>
           <p> 3. Scroll down and Paste the below text in <b>Additional scripts text box.</b></p>
          <p>Dont see the additional script box, <b><a href="https://codking.notion.site/Reenabling-the-additional-scripts-box-to-paste-COD-King-OTP-verification-Script-37b9331afa5946cfb141e51ad0e42ce4" target="_blank">Enable it back </a></b></p>
           <p>✔ This reduces the time to load the OTP and helps to make your store faster.</p>
           
            </CalloutCard>
    <Card sectioned title='Copy and Paste the below Script' 
    actions={[
      {
        content: 'Where to Paste below Script?',
        external: true,
        url: "https://www.notion.so/codking/How-To-Setup-OTP-Verification-for-COD-Orders-d0969e70a7e8401da5e1f79e7e42648b?pvs=4#a24d8525dbd64070be6f04e7bd04e29a",
      },
      
      {
        content: 'Learn how to re-enable the Additional Script box?',
        external: true,
        url: "https://codking.notion.site/Reenabling-the-additional-scripts-box-to-paste-COD-King-OTP-verification-Script-37b9331afa5946cfb141e51ad0e42ce4",
      }

    ]}
    >
      <pre style={{
        background: '#f5f5f5',
        padding: 15,
        lineHeight: 1,
        borderRadius: 3,
        display: 'inline-block',
        position: 'relative',
        wordWrap: 'break-word',
        maxWidth: '100%',
        overflowY: 'hidden'
      }}>
        {scriptData}
        <div style={{position: 'absolute', right: 0, bottom: 0}}>
          <Button primary onClick={copyToClipboard} disabled={copied}>
            { copied ? I18n.t('admin.copied') : I18n.t('admin.copy')}
          </Button>
        </div>
      </pre>
      {/* <Link external onClick={() => window.$crisp.push(["do", "chat:open"])}>Get free help from our expert - Chat with us Now</Link> */}
    </Card>
    </FormLayout.Group>
    </>
  )

}

export default Recommended