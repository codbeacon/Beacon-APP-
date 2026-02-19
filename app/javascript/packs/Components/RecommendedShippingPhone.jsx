import React, {useState, useContext, useEffect} from 'react';
import { Card, Button, Link, Banner, List, CalloutCard, FormLayout } from '@shopify/polaris';
import I18n from '../i18n-lang'
import { StoreContext } from "../Context/Store";
import Mobile from "../Assets/mobile"


const RecommendedShippingPhone = () => {
  const {
    shop: [shop],
  } = useContext(StoreContext);
  return (
    
      
      <CalloutCard
              title="Make the phone number field a required field during checkout."
              illustration={Mobile}
              primaryAction={{
                primary: true,
                content: 'Open Checkout Settings',
                url:`https://${shop.shopify_domain}/admin/settings/checkout`,
              }}
              secondaryAction={{
                primary: false,
                content: 'Quick Video (10 Seconds)',
                external:true,
                url:'https://github.com/amandeep009/resources/blob/6f0c3497e145668bff4641f3802ed93b87762435/phoneNumberMandatory.gif?raw=true',
              }}
            >
            
           <p><b><u> Follow below steps</u></b></p>
           <p> 1. Click on <b>Open Checkout Settings.</b></p>
           <p> 2. Scroll down on <b>Customer Information.</b></p>
           <p> 3. Ensure <b>Shipping Phone Number</b> is Required.</p>
        </CalloutCard>
  )

}

export default RecommendedShippingPhone
