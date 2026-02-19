import React, { useState, useContext, useEffect } from 'react';
import { StoreContext } from '../Context/Store';
import { Layout, Button, Badge, Card, DisplayText, TextStyle, Link, Tooltip } from '@shopify/polaris';
import {Redirect} from '@shopify/app-bridge/actions'
import I18n from '../i18n-lang'
import Api from '../Services/Api'
import { MobileAcceptMajor } from '@shopify/polaris-icons'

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

const FeaturePrice = ({ strikePrice, price = 19.99, recommended = false}) => {
  return (
    <>
      <span style={{
        display: 'flex',
        alignItems: 'center',
      }}>
        { strikePrice && (
          <>
            <del style={{ display: 'flex', alignItems: 'center', marginRight: '10px', gap: '0px 0.2rem', color: 'rgb(134, 134, 134)' }}>
              <span className="Polaris-TextStyle--variationSubdued">$</span>
              <span className="Polaris-DisplayText Polaris-DisplayText--sizeMedium">{strikePrice}</span>
            </del>
          </>
        )}
        <span style={{ display: 'flex', alignItems: 'center' }}>
          <li style={{ display: 'flex', alignItems: 'center', gap: '0px 0.3rem' }}>
            <span className="Polaris-TextStyle--variationSubdued">$</span>
            <span style={{ color: 'rgb(0, 128, 96)' }}>
              <span className="Polaris-DisplayText Polaris-DisplayText--sizeLarge">{price}</span>
            </span>
            <span className="Polaris-TextStyle--variationSubdued"> /m</span>
            { recommended && 
              <Badge status="success">Most Popular</Badge>
            }
          </li>
        </span>
      </span>
    </>
  )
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

  useEffect( () => {
    /*
      This is to refresh the plan in the subscription tab when user selects a new plan
      This code will update the plan data on click of subscription tab
    */
    ///=== API CALL START ===///
    Api.get('/plans/opted_plan')
    .then(response => {
      if (response?.data) {
        setPlan(response?.data);
      }
    }).catch(e => {
        return;
    });
    ///=== API CALL END ===///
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
        // always executed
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
        // always executed
        setLoading(false);
      });
  };

  return (
    <Layout.Section oneThird>
      <Card>
        <Card.Section>
          <h2 className='pln-card-hdr Polaris-DisplayText--sizeMedium'>{planName}</h2>
          <p className='pln-card-content Polaris-TextStyle--variationSubdued'>{planBriefTxt}{addSpace ? <span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span> : ''}</p>
          <p><FeaturePrice price={price} strikePrice={strikePrice} recommended={false} /></p>
          <p style={{ marginTop: '2rem', borderTop: '1px solid rgb(225, 227, 229)', marginBottom: '2rem' }}></p>
          <p style={{ display: 'flex', gap: '0px 0.6rem', alignItems: 'center', justifyContent: 'start' }}>
            <span>
              <svg viewBox="0 0 20 20" color="highlight">
                <path d="M10 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8zm0-14c-3.309 0-6 2.691-6 6s2.691 6 6 6 6-2.691 6-6-2.691-6-6-6zm-1 9a.997.997 0 0 1-.707-.293l-2-2a1 1 0 1 1 1.414-1.414L9 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414l-4 4A.996.996 0 0 1 9 13z"></path>
              </svg>
            </span>
            <span className="Polaris-TextStyle--variationSubdued"><b>{MSG_TEXT_ARRAY[0].charAt(0)} {MSG_TEXT_ARRAY[0].substring(1, MSG_TEXT_ARRAY[0].length)}</b> per message in {MSG_TEXT_ARRAY[2]} {MSG_TEXT_ARRAY[1]}</span>
            <span>
              <Link
                url={`https://${process.env.APP_HOST}/pricing?multiplier=${multiplier}`}
                external={true}>
                  Rate chart
              </Link>
            </span>
          </p>
        </Card.Section>
        {
          plan.name === planKey && shop.charge_id && (
            <Card.Section>
              <div style={{textAlign: 'center'}}>
                <Button loading={loading} onClick={onCancel(planKey)}>
                  Cancel
                </Button>
              </div>
            </Card.Section>
          )
        }
        {
          (!shop.charge_id || plan.name !== planKey) && (
            <Card.Section>
              <div style={{textAlign: 'center'}}>
                <Tooltip content={'Subscribe'}>
                <Button disabled={
                  (price<0) 
                } primary onClick={onPlanSelect(planKey)}>
                   {planName.includes('Free')?'Select Plan': I18n.t('admin.subscribe')}
                </Button>
                </Tooltip>
              </div>
            </Card.Section>
          )
        }
      </Card>
    </Layout.Section>
  )
}

export default SinglePlanNewDesign;
