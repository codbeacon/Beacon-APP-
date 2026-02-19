// domUtils.js
import { SELECTORS } from "../utilities/selectors";

// import { checkShopifyBuyNowButtons } from "../../Utils/buyNowManager";

function isShopifyBuyNowButton(buttonElement) {
  // Check if the button element exists
  if (!buttonElement) {
    return false;
  }

  const productButtonSelectors = SELECTORS.BUY_NOW;
  // Check if the button element matches any of the selectors
  const isBuyNowButton = productButtonSelectors.some((selector) => {
    return buttonElement.matches(selector);
  });

  // Check if the button has the specific class related to Shopify Buy it now button
  const isBuyNowClass =
    buttonElement.classList.contains("shopify-payment-button__button") &&
    buttonElement.classList.contains(
      "shopify-payment-button__button--unbranded"
    );

  // Check if the button is inside a Shopify Buy Now container
  const parentElement = buttonElement.closest("shopify-buy-it-now-button");

  // Check if the button's parent contains certain attributes related to Shopify Buy Now
  const hasBuyNowAttributes =
    parentElement &&
    parentElement.hasAttribute("access-token") &&
    parentElement.hasAttribute("buyer-country") &&
    parentElement.hasAttribute("buyer-currency");

  // Combine checks to determine if it's a Shopify Buy it now button
  return isBuyNowButton && isBuyNowClass && hasBuyNowAttributes;
}

export function checkShopifyBuyNowButtons(event) {
  const parentElement = event; // The element where the event was triggered

  // Check if the parent element has the specific data attribute or other identifiers
  if (parentElement.getAttribute("data-shopify") === "payment-button") {
    // Now find the button within this parent element
    const buttonElement = parentElement.querySelector(
      "button.shopify-payment-button__button--unbranded"
    );

    if (buttonElement && isShopifyBuyNowButton(buttonElement)) {
      console.log('This is a Shopify "Buy it now" button:');
      return true;
    }
  } else {
    // Handle cases where the event was triggered on a child element, not the parent
    const buttonElement = parentElement.querySelector(
      "button.shopify-payment-button__button--unbranded"
    );

    if (buttonElement && isShopifyBuyNowButton(buttonElement)) {
      console.log('This is a Shopify "Buy it now" button:', buttonElement);
      return true;
    }
  }

  console.log('This is NOT a Shopify "Buy it now" button.');
  return false;
}

// Function to inject custom code (e.g., show a modal)
export const injectCustomCode = (openModal) => {
  // Implement logic to show a modal
  console.log("Injecting custom code and opening modal.");

  openModal(); // Call the function to open the modal
};
export let IS_BUY_NOW_BUTTON = false;
export const checkBuyNow = (clickedButton) => {
  IS_BUY_NOW_BUTTON = checkShopifyBuyNowButtons(clickedButton);
};
