import React, { useState, useContext, useEffect } from 'react';
import { StoreContext } from '../Context/Store';
import { Layout, Button, Badge, Card, DisplayText, TextStyle, Link, Tooltip } from '@shopify/polaris';
import {Redirect} from '@shopify/app-bridge/actions'
import I18n from '../i18n-lang'
import Api from '../Services/Api'
import { MobileAcceptMajor } from '@shopify/polaris-icons'
import './apple-theme.css';

export const IconText = ({ children, icon = MobileAcceptMajor}) => {
  return (
    <div style={{
      display: 'flex', gap: '0 1.6rem',
      alignItems: 'center', justifyContent: 'start'
    }}>
      <span>
        {icon}
      </span>
      {children}
    </div>
  )
};

export const Price = ({ strikePrice, price = 19.99, recommended = false}) => {
  return (
    <span style={{
      display: 'flex',
      alignItems: 'center',
    }}>
      { strikePrice && (
        <>
          <del style={{
            display: 'flex',
            alignItems: 'center',
            marginRight: 10,
            gap: '0 0.2rem'
          }}>
            <TextStyle variation='subdued'>$</TextStyle>
            <DisplayText size='medium'>{strikePrice}</DisplayText>
          </del>
        </>
      )}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0 0.3rem'
      }}>
        <TextStyle variation='subdued'>$</TextStyle>
        <DisplayText size='medium'>{price}</DisplayText>
        <TextStyle variation='subdued'> /m</TextStyle>
        { recommended &&
          <Badge status="success">Most Popular</Badge>
        }
      </div>
    </span>
  )
};

// Apple-style price component
const ApplePrice = ({ strikePrice, price = 19.99 }) => {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'center',
      gap: '4px',
      marginBottom: '8px'
    }}>
      {strikePrice && (
        <span style={{
          fontSize: '18px',
          color: '#86868B',
          textDecoration: 'line-through',
          marginRight: '8px'
        }}>
          ${strikePrice}
        </span>
      )}
      <span style={{ fontSize: '24px', fontWeight: '600', color: '#86868B' }}>$</span>
      <span style={{ fontSize: '48px', fontWeight: '700', color: '#1D1D1F' }}>{price}</span>
      <span style={{ fontSize: '16px', color: '#86868B' }}>/month</span>
    </div>
  );
};

const SinglePlanNewDesign = ({
  features, planName, planKey,
  price = 10, strikePrice,
  recommended = false,
  maxOrders,
  planBriefTxt,
  multiplier,
  addSpace = false,
  text,
}) => {
  const MSG_TEXT_ARRAY = text.split('per Message in');
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState(maxOrders);
  const {
    shop: [shop, setShop],
    plan: [plan, setPlan],
    setting: [setting, setSetting],
    tab: [tab, setTab],
    tabs: [tabs, setTabs],
  } = useContext(StoreContext);

  const isCurrentPlan = plan.name === planKey && shop.charge_id;
  const isProPlan = planKey === 'Pro';

  useEffect( () => {
    Api.get('/plans/opted_plan')
    .then(response => {
      if (response?.data) {
        setPlan(response?.data);
      }
    }).catch(e => {
        return;
    });
  },[]);

  const onPlanSelect = (name) => () => {
    setLoading(true);
    Api.post('/plans/upgrade', { name, orders })
      .then(response => {
        const redirect = Redirect.create(window.app);
        redirect.dispatch(Redirect.Action.REMOTE, {
          url: response.data.confirmationUrl,
          newContext: false
        });
      })
      .catch(error => {
        // console.log(error);
      })
      .then(() => {
        setLoading(false);
        setPlan('')
        setShop({
          ...shop,
          charge_id: ''
        })
      });
  };

  const onCancel = (name) => () => {
    setLoading(true);
    Api.post('/plans/cancel', { name })
      .then(response => {
        setPlan(response.data);
        setSetting({
          ...setting,
          syncMusic: false
        })
        setTab(0);
      })
      .catch(error => {
        // console.log(error);
      })
      .then(() => {
        setLoading(false);
      });
  };

  // Card style based on state
  const cardStyle = {
    background: '#FFFFFF',
    borderRadius: '16px',
    boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
    border: isCurrentPlan ? '2px solid #34C759' : isProPlan ? '2px solid #007AFF' : '2px solid transparent',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    position: 'relative',
    overflow: 'visible',
    marginTop: isProPlan || isCurrentPlan ? '16px' : '0'
  };

  return (
    <Layout.Section oneThird>
      <div
        style={cardStyle}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 12px rgba(0, 0, 0, 0.08)';
        }}
      >
        {/* Badge */}
        {isCurrentPlan && (
          <div style={{
            position: 'absolute',
            top: '-12px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#34C759',
            color: 'white',
            fontSize: '11px',
            fontWeight: '600',
            padding: '6px 16px',
            borderRadius: '20px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            whiteSpace: 'nowrap',
            zIndex: 10
          }}>
            Current Plan
          </div>
        )}
        {!isCurrentPlan && isProPlan && (
          <div style={{
            position: 'absolute',
            top: '-12px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, #007AFF, #5856D6)',
            color: 'white',
            fontSize: '11px',
            fontWeight: '600',
            padding: '6px 16px',
            borderRadius: '20px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            whiteSpace: 'nowrap',
            zIndex: 10
          }}>
            Most Popular
          </div>
        )}

        <Card>
          <Card.Section>
            {/* Plan Name */}
            <div style={{ textAlign: 'center', marginBottom: '8px' }}>
              <h2 style={{
                fontSize: '32px',
                fontWeight: '600',
                color: '#1D1D1F',
                margin: '16px 0 8px'
              }}>
                {planName}
              </h2>
            </div>

            {/* Description */}
            <p style={{
              fontSize: '15px',
              color: '#86868B',
              textAlign: 'center',
              lineHeight: '1.5',
              marginBottom: '20px',
              minHeight: '45px'
            }}>
              {planBriefTxt}
            </p>

            {/* Price */}
            <ApplePrice price={price} strikePrice={strikePrice} />

            {/* Divider */}
            <div style={{
              width: '100%',
              height: '1px',
              background: '#E5E5EA',
              margin: '24px 0'
            }} />

            {/* Message pricing feature */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 0'
            }}>
              <span style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: '#34C759',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                flexShrink: 0
              }}>
                ✓
              </span>
              <span style={{ fontSize: '14px', color: '#1D1D1F' }}>
                <strong>{MSG_TEXT_ARRAY[0].charAt(0)}{MSG_TEXT_ARRAY[0].substring(1)}</strong> per message in {MSG_TEXT_ARRAY[2]} {MSG_TEXT_ARRAY[1]}
              </span>
            </div>

            {/* Rate chart link */}
            <div style={{ textAlign: 'center', marginTop: '12px' }}>
              <Link
                url={`https://${process.env.APP_HOST}/pricing?multiplier=${multiplier}`}
                external={true}>
                View rate chart →
              </Link>
            </div>
          </Card.Section>

          {/* Action buttons */}
          {isCurrentPlan && (
            <Card.Section>
              <div style={{ textAlign: 'center' }}>
                <Button loading={loading} onClick={onCancel(planKey)}>
                  Cancel Subscription
                </Button>
              </div>
            </Card.Section>
          )}
          {!isCurrentPlan && (
            <Card.Section>
              <div style={{ textAlign: 'center' }}>
                <Tooltip content={'Subscribe to this plan'}>
                  <button
                    disabled={price < 0 || loading}
                    onClick={onPlanSelect(planKey)}
                    style={{
                      background: '#007AFF',
                      color: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      padding: '14px 32px',
                      fontSize: '15px',
                      fontWeight: '600',
                      cursor: price < 0 ? 'not-allowed' : 'pointer',
                      opacity: price < 0 || loading ? 0.5 : 1,
                      transition: 'background-color 0.2s ease, transform 0.2s ease',
                      width: '100%'
                    }}
                    onMouseEnter={(e) => {
                      if (price >= 0 && !loading) {
                        e.currentTarget.style.background = '#0056CC';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#007AFF';
                    }}
                  >
                    {loading ? 'Loading...' : (planName.includes('Free') ? 'Select Plan' : I18n.t('admin.subscribe'))}
                  </button>
                </Tooltip>
              </div>
            </Card.Section>
          )}
        </Card>
      </div>
    </Layout.Section>
  )
}

export default SinglePlanNewDesign;
