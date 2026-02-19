import React, { useState, useContext,useCallback } from 'react';
import { StoreContext } from '../Context/Store';
import { Layout, Button, Badge, Icon, Card, DisplayText, Toast,InlineError, TextStyle, Link, ChoiceList, RangeSlider, Tooltip } from '@shopify/polaris';
import {Redirect} from '@shopify/app-bridge/actions'
import I18n from '../i18n-lang'
import Api from '../Services/Api'
import {
  CircleTickOutlineMinor, MobileAcceptMajor, ConnectMinor
} from '@shopify/polaris-icons'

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

const Price = ({ strikePrice, price = 19.99, recommended = false}) => {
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

const SinglePlan = ({
  features, planName, planKey,
  price = 10, strikePrice,
  recommended = false,
  maxOrders,
}) => {
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState(maxOrders);
  const {
    shop: [shop, setShop],
    plan: [plan, setPlan],
    setting: [setting, setSetting],
    tab: [tab, setTab],
  } = useContext(StoreContext);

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

  const onRangeChange = (val) => {
    setOrders(val < 10 ? 10 : val)
    setShop({
      ...shop,
      charge_id: ''
    });
  };

  const needsProvider =  (planKey !== 'Free' && planKey !== 'Pro')   && (!setting.provider || !setting.providerApiKey);

  return (
    <Layout.Section oneThird>
      <Card>
        <Card.Section>
          {(price >= 0) && (<Price price={price} strikePrice={strikePrice} recommended={recommended} />)}
          <TextStyle variation='subdued'>
            {planName}
          </TextStyle>
        </Card.Section>
        { features.map((feature, index) => (
          <Card.Section key={index}>
            {
              // feature 
              
              typeof feature === 'object'
              ? feature
              : <IconText
                icon={<Icon
                  source={MobileAcceptMajor}
                  color="highlight" />
                }>
                  {feature}
              </IconText>
            }
          </Card.Section>
        ))}
        {/* <Card>
          //TODO - Add video here...
        </Card> */}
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

export default SinglePlan;