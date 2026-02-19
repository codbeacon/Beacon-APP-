// Run this example by adding <%%= javascript_pack_tag 'hello_erb' %> to the head of your layout file,
// like app/views/layouts/application.html.erb. Don't forget to uncomment erb tag after adding it to your layout file.
import React from "react";
import ReactDOM from "react-dom";
import AppScript from "./Components/AppScript";
import axios from "axios";
import CODFormScriptContainer from "./Components/CODFormScript";

const NODE_ID = "codk-otp-widget-box";
const NODE_HIDDEN_CLASS = "codk-otp-widget-box-hide";

let selectedButton = "";
let selectedSelector = "";
let selectedUrlSelectors = [];

const urlSelectors = {
  "/cart": [
    {
      buttons: [
        "input[name='checkout']",
        "button[name='checkout']",
        "button[id='cart-checkout']",
        "button[id='cart-sidebar-checkout']",
        "button[class='mr-popup-offer-actions__checkout-button']",
        "div[class~='shopify-payment-button']",
        "a[class~='cart-checkout-button']",
      ],
      selectors: [
        "div[class~='shopify-payment-button']",
        "a[href='/checkout']",
        "button[name='checkout']",
        "input[name='checkout']",
        "button[id='cart-checkout']",
        "button[id='cart-sidebar-checkout']",
        "button[class='mr-popup-offer-actions__checkout-button']",
        "#checkout",
        "#dynamic-checkout-cart",
        "#checkout-main button[type='submit']",
        "[data-step-footer] button[type='submit']",
        ".step__footer button[type='submit']",
        ".edit_checkout #continue_button",
        ".cart__submit",
        ".birdchime-disable-node",
      ],
    },
  ],
  // "/product": [  //disabled product checkout popup
  //   {
  //     buttons: [
  //       ".shopify-payment-button__button",
  //       "div.wallet-button-fade-in button.shopify-payment-button__button",
  //       "button[class*='shopify-payment-button__button']",
  //       "button[class*='shopify-payment-button__button--unbranded']",
  //       "button[class*='shopify-payment-button']",
  //       "button[class*='shopify-buy-it-now-button']",
  //       "button[class*='buy-it-now']",
  //       "button[class*='shop-now-btn']",
  //       "button[class*='buy-now-btn']",
  //       "button[class*='pay-now-btn']",
  //     ],
  //     selectors: [
  //       ".shopify-payment-button__button",
  //       ".wallet-button-fade-in .shopify-payment-button__button",
  //       "div.wallet-button-fade-in button.shopify-payment-button__button",
  //       "button[class*='shopify-payment-button__button']",
  //       "button[class*='shopify-payment-button__button--unbranded']",
  //       "button[class*='shopify-payment-button']",
  //       "button[class*='shopify-buy-it-now-button']",
  //       "button[class*='buy-it-now']",
  //       "button[class*='shop-now-btn']",
  //       "button[class*='buy-now-btn']",
  //       "button[class*='pay-now-btn']",
  //     ]
  //   }
  // ]
};

const isCheckoutOrOrderPage = () => {
  return (
    window.location.href.includes("checkouts") ||
    window.location.href.includes("orders")
  );
};

const getSelectedUrlSelectors = () => {
  const currentUrl = window.location.href;
  for (const urlPattern in urlSelectors) {
    if (currentUrl.includes(urlPattern)) {
      return urlSelectors[urlPattern];
    }
  }
  return [];
};

const localeKey = "cod-king:locale";

const CreateMainNode = () => {
  let node = document.createElement("div");
  node.id = NODE_ID;
  return node;
};

const enableCheckOutFn = () => {
  selectedSelector = selectedUrlSelectors[0].selectors.join(",");
  console.log("Enable Checkout function called111");
  document.querySelectorAll(selectedSelector)?.forEach((node) => {
    node?.removeEventListener("click", window.CODKingBlockEventListener, true);
    node?.removeEventListener("click", window.CODKingEventListener, true);
    node.removeEventListener(
      "click",
      window.BirdchimeCheckoutEventListener,
      true
    );
    node?.classList.remove("birdchime-disable-node");
    node?.removeAttribute("disabled");

    if (node.style) {
      node.style.pointerEvents = "auto";
      node.style.opacity = 1;
    }
  });
};

const disableCheckoutFn = () => {
  console.log("Disable checkout function called");
};

const preventDefaultCheckout = (event) => {
  event.preventDefault();
  event.stopPropagation();
};

const createOTPWidgetNode = () => {
  console.log(
    "window.CODKingBlockEventListener script" + window.CODKingBlockEventListener
  );
  selectedButton = selectedUrlSelectors[0].buttons.join(",");
  if (window.CODKingBlockEventListener == undefined) {
    window.CODKingBlockEventListener = preventDefaultCheckout;
  }
  let node = document.querySelector(`#${NODE_ID}`);

  axios.get(`${window.Shopify.routes.root}cart.js`).then((response) => {
    console.log("response", response);
    if (response.status === 200) {
      console.log("codKA" + response.data.attributes.isCodkOtpVerifed);
      console.log("codKA2" + response.data.attributes._otpVerifiedPhoneNumber);
      if (
        response.data.attributes.isCodkOtpVerifed ||
        (response.data?.attributes?._otpVerifiedPhoneNumber !== undefined &&
          response.data?.attributes?._otpVerifiedPhoneNumber.trim() !== "")
      ) {
        console.log("Enable checkout-1111");
        enableCheckOutFn();
        //ReactDOM.render(<SuccessMessage/>,node)
        return;
      } else {
        console.log("Not verified yet...Fetching settings.", response);
        axios
          .get(
            `https://${process.env.APP_HOST}/script/settings?domain=${window.Shopify.shop}`
          )
          .then((response) => {
            if (response.status === 200) {
              const enable_pre_order_otp = response?.data?.enable_pre_order_otp;
              const checkoutBtns = document.querySelectorAll(selectedButton);
              if (!enable_pre_order_otp || enable_pre_order_otp == false) {
                enableCheckOutFn();
                return;
              }
              if (enable_pre_order_otp) {
                if (node?.classList?.contains(NODE_HIDDEN_CLASS)) {
                  //Already added...
                  return false;
                }
                // create DOM node programmatically.
                if (!node) {
                  node = CreateMainNode();
                  if (checkoutBtns.length < 1) {
                    return false;
                  }
                  // insert newly created node as Modal
                  var isAdded = false;
                  document.body.insertAdjacentElement("beforeend", node);
                  checkoutBtns.forEach((btn) => {
                    btn.addEventListener(
                      "click",
                      window.CODKingBlockEventListener,
                      true
                    );
                    console.log("ClickAdded" + isAdded);
                  });
                }
                ReactDOM.render(
                  <CODFormScriptContainer
                    enableCheckOutFn={enableCheckOutFn}
                    disableCheckoutFn={disableCheckoutFn}
                    checkoutBtns={checkoutBtns}
                  />,
                  node
                );
              }
            }
          })
          .catch((e) => {
            console.log("Error in reading settings - script_react" + e);
          });
      }
    } else {
      console.log("Error in reading cart - script_react" + resp);
    }
  });
};

const InitAppScript = () => {
  if (!window?.COD_KING_INITIALIZED) {
    window.COD_KING_INITIALIZED = true;
    if (isCheckoutOrOrderPage()) {
      const node = document.createElement("div");
      node.id = "birdchime-cod-box";
      // document.body.appendChild(node);
      const mainContent = document
        .querySelector(".main__content")
        .prepend(node);
      // mainContent.querySelector('.step').hidden= true
      ReactDOM.render(<AppScript />, node);
    } else if (getSelectedUrlSelectors().length > 0) {
      selectedUrlSelectors = getSelectedUrlSelectors();
      console.log("selectedUrlSelectors[0][0][0]", selectedUrlSelectors[0]);
      createOTPWidgetNode();
    } else {
      const storageLocale = window?.localStorage?.getItem(localeKey);
      const documentLocale =
        document?.documentElement?.getAttribute("lang")?.substring(0, 2) ||
        "en";
      if (storageLocale !== documentLocale) {
        window?.localStorage?.setItem(localeKey, documentLocale);
      }
    }
  }
};

InitAppScript();
