import React, { useCallback, useContext, useEffect } from "react";
import { Frame, Page, Card, Tabs, Badge } from "@shopify/polaris";
import { StoreContext } from "../Context/Store";
import GettingStarted from "../Components/GettingStarted";
import UpsellBanner from "../Components/UpsellBanner";
import I18n from '../i18n-lang'
import CheckScopeAndReauth from '../Components/CheckScopeAndReauth'
import { useQueryString } from '../Hooks/useQueryString';

const Home = () => {
  const {
    shop: [shop, setShop],
    tabs,
    tabsList,
    tab: [tab, setTab],
    scopeRefreshUrl,
    setting: [setting, setSetting],
  } = useContext(StoreContext);
  const urlIds = useQueryString('ids[]', [])
  const qTab = useQueryString('qTab', 'summary')

  const handleTabChange = useCallback((index) => setTab(index), []);





  useEffect(() => {
    if (!shop.charge_id){
      setTab(tabs.findIndex(t => t.id === 'subscription'))
    }
    // else if(!(setting.sms || setting.cod_fee_enabled || setting.abandoned_cart_enabled || setting.enable_pre_order_otp || setting.enable_shipping_cod_fees)){
    //   window.location.href = window.location.href+'/?qTab=onboarding';
    // }
    else if (qTab.length > 0) {
      setTab(tabs.findIndex(t => t.id === qTab))
    }else {
      setTab(0)
    }

  }, []);

  
  //console.log('Window' + window.location)

  return (
    <Frame>
      <Page fullWidth>
        <CheckScopeAndReauth scopeRefreshUrl={scopeRefreshUrl} />
        {/* <GettingStarted /> */}
        <Card>
          <Tabs tabs={tabs} selected={tab} onSelect={handleTabChange}>
            {tabsList[tab]}
          </Tabs>
        </Card>
        
      </Page>
    </Frame>
  );
};

export default Home;
