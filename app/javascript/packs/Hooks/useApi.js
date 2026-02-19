import { makeUseAxios } from 'axios-hooks'
import LRU from 'lru-cache'
import Axios from 'axios'
import { camelizeKeys, decamelizeKeys } from 'humps'
import { getSessionToken } from '@shopify/app-bridge-utils'

const axios = Axios.create({
  baseURL: `https://${process.env.APP_HOST}`
})

// intercept all requests on this axios instance
axios.interceptors.request.use(
  function (config) {
    return getSessionToken(window.app)  // requires an App Bridge instance
      .then((token) => {
        // append your request headers with an authenticated token
        config.headers['Authorization'] = `Bearer ${token}`;
        return config;
      });
  }
);

axios.interceptors.request.use(request => {
  request.data = decamelizeKeys(request.data)
  return request;
});

axios.interceptors.response.use(response => {
  response.data = camelizeKeys(response.data)
  return response;
});

const cache = new LRU({ max: 10 })


const useAxios = makeUseAxios({
  axios, cache
})

export default useAxios;
