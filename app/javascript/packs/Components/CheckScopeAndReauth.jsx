import React, { useEffect } from 'react';
import {Redirect} from '@shopify/app-bridge/actions'

const CheckScopeAndReauth = ({ scopeRefreshUrl }) => {

  useEffect(() => {
    if (scopeRefreshUrl) {
      const redirect = Redirect.create(window.app);
      redirect.dispatch(Redirect.Action.REMOTE, {
        url: scopeRefreshUrl,
        newContext: false
      });
    }
  }, [scopeRefreshUrl, window.app, Redirect]);

  return null
}

export default CheckScopeAndReauth;