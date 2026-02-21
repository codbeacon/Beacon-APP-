// Run this example by adding <%= javascript_packs_with_chunks_tag 'hello_react' %> to the head of your layout file,
// like app/views/layouts/application.html.erb. All it does is render <div>Hello React</div> at the bottom
// of the page.

import React from 'react'
import ReactDOM from 'react-dom'
import PropTypes from 'prop-types'
import enTranslations from '@shopify/polaris/locales/en.json';
import { AppProvider } from '@shopify/polaris';
import Logo from './Assets/logo2';
import Home from './Pages/Home'
import StoreProvicer from './Context/Store';

import '@shopify/polaris/dist/styles.css';
import './Components/apple-theme.css';

// Web Vitals - Only log in development mode (auto-detected)
if (process.env.NODE_ENV === 'development') {
  import('web-vitals').then(({ onLCP, onINP, onCLS }) => {
    console.log("Print CWV");
    onCLS(console.log);
    onINP(console.log);
    onLCP(console.log);
    console.log("Print CWV Ends...");
  });
}

const theme = {
  logo: {
    width: 40,
    topBarSource: Logo,
    // url: 'http://jadedpixel.com',
    accessibilityLabel: 'Wish Connect',
    contextualSaveBarSource: Logo,
  },
};

const Hello = props => {
  return (
    <AppProvider theme={theme} i18n={enTranslations}>
      <StoreProvicer {...props}>
        {/* Tabs code starts from here */}
        <Home />
      </StoreProvicer>
    </AppProvider>
  )
} 


// Render component with data  
document.addEventListener('DOMContentLoaded', () => {  
  const node = document.getElementById('hello-react')  
  const data = JSON.parse(node.getAttribute('data'))
  ReactDOM.render(<Hello {...data} />, node)  
})