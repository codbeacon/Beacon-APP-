import React, { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import {
  CART_DRAWER_LAYOUT,
  EXCEPTION_STORES,
  SELECTORS,
} from "../utilities/selectors";
import { injectCustomCode, checkBuyNow } from "../services/domUtils";
import OTPManager from "./OTPManager"; // Assuming OTPManager handles the modal display
import { getSessionValue } from "../utilities/otpUtils";
import { hideSpinner } from "../utilities/spinner";

const ButtonManager = () => {
  const session = getSessionValue("verifiedNumberData");
  const [showModal, setShowModal] = useState(false);
  const [isExceptionStore, setIsExceptionStore] = useState(false);
  const isOtpVerified = !!(session && session.isOTPVerified); //This uses the double negation (!!) to convert any falsy value (including null and undefined) to false. If session.isOTPVerified is truthy, it will remain true

  // Function to open the modal
  const openModal = () => {
    setShowModal(true);
  };

  // Function to close the modal
  const closeModal = () => {
    setShowModal(false);
  };

  const handleBlockButton = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  if (window.CODKingBlockEventListener == undefined) {
    window.CODKingBlockEventListener = handleBlockButton;
  }
  // Function to attach event listeners to buttons
  const attachEventListeners = (button) => {
    if (!button.hasAttribute("data-event-listener-attached")) {
      button.addEventListener("click", window.CODKingBlockEventListener, true);
      button.addEventListener("click", window.popupEventListener, true);
      button.setAttribute("data-event-listener-attached", "true");
      console.log("Event listener added to a button.");
    }
  };

  const removeEventListeners = () => {
    Object.keys(SELECTORS).forEach((key) => {
      const selectors = SELECTORS[key];
      selectors.forEach((selector) => {
        document.querySelectorAll(selector).forEach((button) => {
          button.removeEventListener(
            "click",
            window.CODKingBlockEventListener,
            true
          );
          button.removeEventListener("click", window.popupEventListener, true);
          button.removeAttribute("data-event-listener-attached");
        });
      });
    });
  };

  // Function to removeExisitingListeners using SELECTORS
  const removeExisitingListeners = () => {
    const cartDrawerSelectors = SELECTORS.CART_DRAWER;
    cartDrawerSelectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((button) => {
        console.log("button cart drawer", button);
        button.removeAttribute("onclick");
        button.removeAttribute("href");
      });
    });
    console.log("exception store detected from codk");
  };
  const checkExceptioStore = () => {
    // Check for exception store and set the state if true
    if (EXCEPTION_STORES.includes(window.Shopify.shop) === true) {
      console.log("exception store detected from codk");
      removeExisitingListeners();
    }
  };

  // Function to handle button clicks
  const handleOtpVerificationAndAction = (e) => {
    if (session && Object.keys(session).length > 0) {
      // Allow normal button functionality if OTP is verified
      console.log("OTP is verified. Proceeding with the action.");
      removeEventListeners();
    } else {
      checkBuyNow(e.currentTarget);
      injectCustomCode(openModal); // Inject custom code or display a modal
    }
  };
  //defining otpVerification fucntions as a window object
  window.popupEventListener = handleOtpVerificationAndAction;
  // Function to observe buttons and attach event listeners when they become enabled
  const observeButtons = () => {
    Object.keys(SELECTORS).forEach((key) => {
      const selectors = SELECTORS[key];
      selectors.forEach((selector) => {
        document.querySelectorAll(selector).forEach((button) => {
          if (!button.disabled) {
            selector == "CART_DRAWER" && checkExceptioStore();
            attachEventListeners(button);
            hideSpinner();
          } else {
            // Observe when the button becomes enabled
            const observer = new MutationObserver((mutationsList, observer) => {
              mutationsList.forEach((mutation) => {
                if (mutation.attributeName === "disabled" && !button.disabled) {
                  selector == "CART_DRAWER" && checkExceptioStore();
                  attachEventListeners(button);
                  observer.disconnect(); // Stop observing once the listener is added
                  hideSpinner();
                }
              });
            });
            observer.observe(button, { attributes: true });
          }
        });
      });
    });
  };

  // const observeCartDrawer = () => {
  //   const cartDrawer = document.querySelector(".cart-drawer"); // Update the selector based on your cart drawer structure
  //   if (cartDrawer && isOtpVerified === false) {
  //     const observer = new MutationObserver(() => {
  //       observeButtons(); // Re-attach event listeners whenever the cart drawer content changes
  //     });
  //     observer.observe(cartDrawer, { childList: true, subtree: true });
  //   }
  // };

  const observeCartDrawer = () => {
    CART_DRAWER_LAYOUT.forEach((selector) => {
      const cartDrawer = document.querySelector(selector);
      if (cartDrawer && isOtpVerified === false) {
        const observer = new MutationObserver(() => {
          observeButtons(); // Re-attach event listeners whenever the cart drawer content changes
        });
        observer.observe(cartDrawer, { childList: true, subtree: true });
      }
    });
  };

  // Attach event listeners or observe buttons on mount
  useEffect(() => {
    if (isOtpVerified === true) {
      removeEventListeners();
      hideSpinner();
    } else {
      observeButtons();

      observeCartDrawer();
    }
    // Clean up event listeners on unmount
    return () => {
      console.log("not doing remove event listener on cart drawer cleanup");
      // removeEventListeners();
    };
  }, []);

  return (
    <>
      {showModal && (
        <OTPManager showModal={showModal} handleCloseModal={closeModal} />
      )}
    </>
  );
};

export default ButtonManager;
