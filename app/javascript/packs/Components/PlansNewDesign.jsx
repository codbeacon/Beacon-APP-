import React, { useState, useContext } from 'react';
import { StoreContext } from '../Context/Store';
import { Layout, Button, Icon, Card, Link, DataTable, TextContainer, Heading } from '@shopify/polaris';
import I18n from '../i18n-lang'
import SinglePlanNewDesign, { IconText } from './SinglePlanNewDesign';
import SinglePlan from './SinglePlan';
import './plans.css';

import {
  MobileAcceptMajor, ConnectMinor,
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
      </div>
    </div>
  );
};

const ChevronUpIcon = () => {
  return (
    <span className="Polaris-Icon">
      <span className="Polaris-VisuallyHidden"></span>
      <svg viewBox="0 0 20 20" className="Polaris-Icon__Svg" focusable="false" aria-hidden="true">
        <path d="M15 8l-5 5-5-5h10z"></path>
      </svg>
    </span>
  )
};

const ChevronDownIcon = () => {
  return (
    <span className="Polaris-Icon">
      <span className="Polaris-VisuallyHidden"></span>
      <svg viewBox="0 0 20 20" className="Polaris-Icon__Svg" focusable="false" aria-hidden="true">
        <path d="M15 12l-5-5-5 5h10z"></path>
      </svg>
    </span>
  )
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


const PlansNewDesign = () => {
  const {
    setting: [setting],
    shop: [shop],
    visiblePlans,
    twilioPricing,
    tab: [, setTab],
    isPrepaidEnabled
  } = useContext(StoreContext);
  const prepaidTabIncrement = isPrepaidEnabled?1:0;

  const [showComparison, setShowComparison] = useState(true);

  const handleToggleComparison = () => {
    setShowComparison(!showComparison);
  };

  const comparisonTable = (
    <DataTable
      columnContentTypes={[
        'text',
        'text',
        'text',
        'text',
      ]}
      headings={[
        'Features',
        'Free',
        'Pro',
        'Enterprise',
      ]}
      rows={[
        ['Order verification via OTP', '✔️', '✔️', '✔️'],
        ['Abandoned Cart Recovery Messages via SMS and Whatsapp', '✔️', '✔️', '✔️'],
        ['Order confirmation and fulfillment notifications', '✔️', '✔️', '✔️'],
        ['Unlimited Orders', '✔️', '✔️', '✔️'],
        ['COD Fees - Add additional fees for COD orders', '❌', '✔️', '✔️'],
        ['Setup rules to Show or hide COD payment method', '❌', '✔️', '✔️'],
        ['Branded SMS with custom template', '❌', '❌', '✔️'],
        ['Local SMS gateway integration', '❌', '❌', '✔️'],
        ['Support Team', '✔️', '✔️', '✔️'],
      ]}
      headerRow={{
        style: { backgroundColor: 'rgb(247, 247, 247)' },
      }}
    />
  );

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
        <div className='plans-ctr'>
          <div className='plans-ctr-hdr'>
            <div className='plans-ctr-hdr-txt Polaris-DisplayText--sizeLarge'>Plans</div>
            <div className='plans-ctr-hdr-sub-txt Polaris-TextStyle--variationSubdued'>Choose the plan that works best for you</div>
          </div>
          <div className='plans-ctr-content'>
            <Layout>
              <SinglePlanNewDesign
                planKey='Free'
                planName={I18n.t('admin.free_plan')}
                price={0}
                multiplier={multiplier}
                planBriefTxt={`Explore our app's features with the free Plan`}
                addSpace={true}
                text={twilioPricing.country_code=='IN'? `₹ ${multiplier} per Message in ${twilioPricing.country} `: I18n.t('admin.price_for_country', {
                  price: (twilioPricing.sms_price * multiplier ).toFixed(3) || '-',
                  country: twilioPricing.country
                })}
              />
              <SinglePlanNewDesign
                planKey='Pro'
                planName={'Pro'}
                price={7.99}
                strikePrice={25}
                multiplier={multiplier}
                planBriefTxt={'Ideal for businesses with less number of orders'}
                addSpace={true}
                text={twilioPricing.country_code=='IN'? '₹ ' + 0.85 * multiplier + `per Message in ${twilioPricing.country} `: I18n.t('admin.price_for_country', {
                  price: (twilioPricing.sms_price * .85 * multiplier ).toFixed(3) || '-',
                  country: twilioPricing.country
                })}
              />
              <SinglePlanNewDesign
                planKey='Premium'
                planName={'Enterprise'}
                price={39}
                strikePrice={59}
                multiplier={multiplier}
                planBriefTxt={'Ideal for growing businesses, striving to build their brand'}
                text={twilioPricing.country_code=='IN'? '₹ ' + 0.70 * multiplier + `per Message in ${twilioPricing.country} `: I18n.t('admin.price_for_country', {
                  price: (twilioPricing.sms_price * .70 * multiplier ).toFixed(3) || '-',
                  country: twilioPricing.country
                })}
              />
            </Layout>
          </div>

          <div style={{ textAlign: 'center', margin: '20px' }}>
            <Button onClick={handleToggleComparison} primary={!showComparison}>
              <span style={{ display: 'flex', alignItems: 'center' }}>
                {showComparison ? 'Hide Comparison' : 'Compare Plans'}
                &nbsp;
                {showComparison ? <ChevronDownIcon/> : <ChevronUpIcon/>}
              </span>
            </Button>
            {showComparison && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
                  <Heading>Plans Comparison</Heading>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
                  <TextContainer>
                    <p>Compare the features of each plan to choose the best plan for your business.</p>
                  </TextContainer>
                </div>
                {comparisonTable}
              </div>
            )}
          </div>

          <div style={{textAlign: 'center'}}>
            <div style={{width: '50%', margin: '2rem auto'}}>
              <Card>
                <Card.Section>
                  <div style={{ marginBottom: '1rem' }}>
                    <p className="Polaris-DisplayText Polaris-DisplayText--sizeMedium">Looking for more?</p>
                  </div>
                  <span className="Polaris-TextStyle--variationSubdued">Don't stress about any hidden fees.<br/> You'll only be charged up to $300 (max limit) through Shopify Invoice for messages you send after enabling messaging.</span>
                  <br/>
                  <br/>
                  <span className="Polaris-TextStyle--variationSubdued">If you have any specific requirements, we can help you with a custom plan.</span>
                  <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                    <Button external onClick={() => window.$crisp.push(["do", "chat:open"])} fullWidth>
                      Chat with us
                    </Button>
                  </div>
                </Card.Section>
              </Card>
            </div>
          </div>
        </div>
      }
    </div>
  )
}

export default PlansNewDesign
