// selectors.js

export const SELECTORS = {
  BUY_NOW: [
    'button[name="buy"]',
    "button.buy-now",
    '.quick-buy button[name="buy"]',
    ".quick-buy button.buy-now",
    ".shopify-payment-button__button",
    "div.wallet-button-fade-in button.shopify-payment-button__button",
    "button[class*='shopify-payment-button__button']",
    "button[class*='shopify-payment-button__button--unbranded']",
    "button[class*='shopify-payment-button']",
    "button[class*='shopify-buy-it-now-button']",
    "button[class*='buy-it-now']",
    "button[class*='shop-now-btn']",
    "button[class*='buy-now-btn']",
    "button[class*='pay-now-btn']",
    // Add any other "Buy Now" specific selectors
  ],
  CART_DRAWER: [
    ".cart-drawer-checkout",
    ".cart-drawer-buy-now",
    "#CartDrawer-Checkout",
    "#mu-checkout-button",
    ".button-checkout",
    "#cart-sidebar-checkout",
    ".cart--checkout__button",
  ],
  CART_CHECKOUT: [
    "input[name='checkout']",
    "button[name='checkout']",
    "button[id='cart-checkout']",
    "button[id='cart-sidebar-checkout']",
    "button[class='mr-popup-offer-actions__checkout-button']",
    "div[class~='shopify-payment-button']",
    "a[class~='cart-checkout-button']",
  ],
  // Additional button types can be added here, e.g.,:
  // ADD_TO_CART: [ ... ],

  // QUICK_BUY: [ ... ]
};

export const addToCartButton =
  "#ProductSubmitButton-template--15894308520143__main";

export const CART_DRAWER_LAYOUT = [
  ".cart-drawer",
  "#halo-cart-sidebar",
  ".halo-cart-sidebar",
  "#cart-drawer-container",
  "#shopify-section-cart-drawer",
  "#mini-cart-drawer",
];

export const EXCEPTION_STORES = [
  "f72c9b-3.myshopify.com",
  "02eeb7.myshopify.com",
  "84e571-e4.myshopify.com",
];
