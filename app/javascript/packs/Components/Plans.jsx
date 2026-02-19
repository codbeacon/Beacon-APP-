import React, { useState, useContext } from 'react';
import { StoreContext } from '../Context/Store';
import { Layout, Button, Badge, Icon, Card, DisplayText, TextStyle, Link } from '@shopify/polaris';
import {Redirect} from '@shopify/app-bridge/actions'
import Api from '../Services/Api'
import I18n from '../i18n-lang'
import SinglePlan, { IconText } from './SinglePlan';

import {
  CircleTickOutlineMinor, MobileAcceptMajor, ConnectMinor
} from '@shopify/polaris-icons'

const defaultIcon = <Icon
  source={MobileAcceptMajor}
  color='highlight'
/>

const FeatureLink = ({
  url, onClick, icon = defaultIcon, text, external = false
}) => {
  return (
    <div>
    <div style={{
      cursor: 'pointer',
      display: 'flex', gap: '0 1.6rem',
      alignItems: 'center', justifyContent: 'start'
    }}>
      <span>
        {icon}
      </span>
      <Link
        url={url}
        onClick={onClick}
        external={external}>
          {text}
      </Link>
   
    </div>
    <div style={{
      fontSize: '12px',
      display: 'flex', gap: '0 1.6rem',
      alignItems: 'center', justifyContent: 'start'
    }}>
    <br/>
    <i>
      Don't stress about any hidden fees. You'll only be charged up to $300 (max limit) through Shopify Invoice for messages you send after enabling messaging. Still have questions <Link external onClick={() => window.$crisp.push(["do", "chat:open"])}>Chat with us</Link>
    </i>
    </div>
    
       </div>
  );
};

const freeFeatures = [
  'Order verification via OTP',
  'Abandoned Cart Recovery Messages via SMS and Whatsapp',
  'Order confirmation and fulfilment notifications',
  'Unlimited Orders',
  'Support 1-1 Setup',
]

const proFeatures = [
  'Order verification via OTP',
  'Abandoned Cart Recovery Messages via SMS and Whatsapp',
  'Order confirmation and fulfilment notifications',
  'COD Fees - Add additional fees for COD orders',
  'Setup rules to Show or hide COD payment method',
  'Unlimited Orders',
  'Pro Support 1-1 Setup',
]

const customFeatures4 = 
  [
    'Order verification via OTP',
    'Abandoned Cart Recovery Messages via SMS and Whatsapp',
    'Order confirmation and fulfilment notifications',
    'COD Fees - Add additional fees for COD orders',
    'Setup rules to Show or hide COD payment method',
    'Branded SMS with custom template',
    'Local SMS gateway integration',
    'Unlimited Orders',
    'Enterprise Support 1-1 Setup'
  ]


const Plans = () => {
  const {
    setting: [setting],
    shop: [shop],
    visiblePlans,
    twilioPricing,
    tab: [, setTab],
    isPrepaidEnabled
  } = useContext(StoreContext);
  const prepaidTabIncrement = isPrepaidEnabled?1:0;

  const customFeatures = [
    <FeatureLink
      icon={<Icon
        source={ConnectMinor}
        color='critical'
      />}
      onClick={() => {
        if (shop.charge_id) {
          setTab(6+prepaidTabIncrement)
        } else {
          setTab(0)
          //window.open('https://busy-decision-cb2.notion.site/Steps-to-configure-your-own-Twilio-account-in-COD-King-d54bc669787e4426ad8f36e28f8ff25f')
        }
      }}
      text={`Network provider integration Support`}
      external
    />,
    <IconText icon={<Icon
      source={MobileAcceptMajor}
      color="highlight" />
    }>
      {I18n.t('admin.sms_cost_extra')}
    </IconText>,
    I18n.t('admin.feature_4'),
  ]
  
  const multiplier = shop.charge_multiplier && shop.charge_multiplier > 0 ? shop.charge_multiplier : 1;
  


  return (
    <div style={{padding: 15}}>

   
        {
          visiblePlans?.map((plan, index) => {
            const features = customFeatures.concat(
              I18n.t('admin.upto_x_orders', {count: plan.max_sms || '-'}),
              I18n.t('admin.sms_cost_extra')
            )
            return <SinglePlan
              key={plan.id}
              planKey={plan.name}
              planName={plan.name}
              recommended={plan.recommended}
              features={
                visiblePlans.length - 1 === index
                  ? features.concat(
                      <FeatureLink
                        onClick={() => window.$crisp.push(['do', 'chat:open'])}
                        external={true}
                        text={I18n.t('admin.need_more_sms')} />
                    )
                  : features
              }
              price={plan.price}
              strikePrice={plan.strike_price}
              maxOrders={plan.max_sms}
            />
          })
        }
        {

          !visiblePlans &&
            <>
            <Layout>
              
              <SinglePlan
                planKey='Free'
                planName={I18n.t('admin.free_plan')}
                features={[
                  twilioPricing && twilioPricing.sms_price && (
                  <FeatureLink
                    url={`https://${process.env.APP_HOST}/pricing?multiplier=${multiplier}`}
                    external={true}
                    text={twilioPricing.country=='IN'? multiplier + '₹ Per Message': I18n.t('admin.price_for_country', {
                      price: (twilioPricing.sms_price * multiplier ).toFixed(3) || '-',
                      country: twilioPricing.country
                    })}
                  />)
                ].concat(freeFeatures)}
                price={0}
                maxOrders={shop.max_orders || 100}
              />
                <SinglePlan
                planKey='Pro'
                planName={'Pro'}
                features={[
                twilioPricing && (twilioPricing.sms_price*.85) && (
                    <FeatureLink
                    url={`https://${process.env.APP_HOST}/pricing?multiplier=${multiplier}`}
                    external={true}
                    text={twilioPricing.country=='IN'?0.85 * multiplier +'₹ Per SMS': I18n.t('admin.price_for_country', {
                      price: ((twilioPricing.sms_price*.85 * multiplier).toFixed(3)) || '-',
                      country: twilioPricing.country
                    })}
                  />)
                ].concat(proFeatures)}
                price={7.99}
                strikePrice={25}
                maxOrders={shop.max_orders || 100}
              />
              {/* <SinglePlan
                planKey='Light'
                planName={'Light'}
                features={customFeatures2}
                price={10}
                strikePrice={20}
              />
              <SinglePlan
                planKey='Plus'
                planName={'Plus'}
                features={customFeatures3}
                price={20}
                strikePrice={40}
                recommended={true}
              /> */}
              <SinglePlan
                planKey='Premium'
                planName={'Enterprise'}
                features={[
                  twilioPricing && (twilioPricing.sms_price*.70*multiplier) && (
                    <FeatureLink
                    url={`https://${process.env.APP_HOST}/pricing?multiplier=${multiplier}`}
                    external={true}
                    text={twilioPricing.country=='IN'?0.70*multiplier + '₹ Per SMS': I18n.t('admin.price_for_country', {
                      price: (twilioPricing.sms_price*.7*multiplier).toFixed(3) || '-',
                      country: twilioPricing.country
                    })}
                  />)
                ].concat(customFeatures4)}
                price={39}
                strikePrice={59}
              />
            </Layout>
            </>
        }

      { <Layout>
        <br/>
      
        <div>
        <TextStyle variation='subdued'>
          * All charges are billed in USD.
          <br/>* Recurring charges, including monthly or usage-based charges, are billed every 30 days.
        </TextStyle>
        </div></Layout> }
    </div>
  )
}

export default Plans
