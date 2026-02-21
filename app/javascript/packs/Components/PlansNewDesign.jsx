import React, { useState, useContext } from 'react';
import { StoreContext } from '../Context/Store';
import { Layout, Button, Icon, Card, Link, DataTable, TextContainer, Heading } from '@shopify/polaris';
import I18n from '../i18n-lang'
import SinglePlanNewDesign, { IconText } from './SinglePlanNewDesign';
import SinglePlan from './SinglePlan';
import './plans.css';
import './apple-theme.css';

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
    <div style={{
      background: '#FFFFFF',
      borderRadius: '16px',
      boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
      overflow: 'hidden',
      marginTop: '24px'
    }}>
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
          ['Order verification via OTP', '✓', '✓', '✓'],
          ['Abandoned Cart Recovery Messages', '✓', '✓', '✓'],
          ['Order confirmation notifications', '✓', '✓', '✓'],
          ['Unlimited Orders', '✓', '✓', '✓'],
          ['COD Fees', '—', '✓', '✓'],
          ['Show/Hide COD rules', '—', '✓', '✓'],
          ['Branded SMS templates', '—', '—', '✓'],
          ['Local SMS gateway', '—', '—', '✓'],
          ['Support Team', '✓', '✓', '✓'],
        ]}
        headerRow={{
          style: { backgroundColor: '#F5F5F7' },
        }}
      />
    </div>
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
    <div className="apple-theme-wrapper" style={{ padding: '40px 24px' }}>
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
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h1 style={{
              fontSize: '40px',
              fontWeight: '600',
              color: '#1D1D1F',
              marginBottom: '12px'
            }}>
              Plans
            </h1>
            <p style={{
              fontSize: '18px',
              color: '#86868B'
            }}>
              Choose the plan that works best for you
            </p>
          </div>

          {/* Plan Cards */}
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

          {/* Compare Plans Button */}
          <div style={{ textAlign: 'center', margin: '40px 0' }}>
            <button
              onClick={handleToggleComparison}
              style={{
                background: showComparison ? '#F5F5F7' : '#007AFF',
                color: showComparison ? '#1D1D1F' : 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '14px 28px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s ease'
              }}
            >
              {showComparison ? 'Hide Comparison' : 'Compare Plans'}
              {showComparison ? <ChevronDownIcon/> : <ChevronUpIcon/>}
            </button>

            {showComparison && (
              <div style={{ marginTop: '32px' }}>
                <h2 style={{
                  fontSize: '24px',
                  fontWeight: '600',
                  color: '#1D1D1F',
                  marginBottom: '8px'
                }}>
                  Plans Comparison
                </h2>
                <p style={{
                  fontSize: '15px',
                  color: '#86868B',
                  marginBottom: '24px'
                }}>
                  Compare the features of each plan to choose the best plan for your business.
                </p>
                {comparisonTable}
              </div>
            )}
          </div>

          {/* Looking for more card */}
          <div style={{ textAlign: 'center' }}>
            <div style={{
              maxWidth: '500px',
              margin: '40px auto',
              background: '#FFFFFF',
              borderRadius: '16px',
              boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
              padding: '32px'
            }}>
              <h3 style={{
                fontSize: '24px',
                fontWeight: '600',
                color: '#1D1D1F',
                marginBottom: '16px'
              }}>
                Looking for more?
              </h3>
              <p style={{
                fontSize: '15px',
                color: '#86868B',
                lineHeight: '1.6',
                marginBottom: '24px'
              }}>
                Don't stress about any hidden fees. You'll only be charged up to $300 (max limit) through Shopify Invoice for messages you send after enabling messaging.
                <br/><br/>
                If you have any specific requirements, we can help you with a custom plan.
              </p>
              <button
                onClick={() => window.$crisp.push(["do", "chat:open"])}
                style={{
                  background: '#F5F5F7',
                  color: '#007AFF',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px 32px',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  width: '100%',
                  transition: 'background-color 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#E8E8ED'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#F5F5F7'}
              >
                Chat with us
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  )
}

export default PlansNewDesign
