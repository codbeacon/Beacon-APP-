import axios from "axios";
import { IS_BUY_NOW_BUTTON } from "../services/domUtils";
import { setSessionValue } from "../utilities/otpUtils";
import { syncSessionWithCart } from "../utilities/syncSessionWithCart";
const OTP_VERIFIED = "OTP_VERIFIED";

// Fetches settings for OTP from the server
export const fetchSettings = async () => {
  try {
    const response = await axios.get(
      `https://${process.env.APP_HOST}/script/settings?domain=${window.Shopify.shop}`
    );
    return response;
  } catch (error) {
    console.error("Error fetching settings:", error);
    throw error;
  }
};

// Fetches machine details (IP address)
export const fetchMachineDetails = async () => {
  try {
    const response = await axios.get("https://ipapi.co/json/");
    return response;
  } catch (error) {
    console.error("Error fetching machine details:", error);
    throw error;
  }
};

// Fetches cart attributes to check OTP verification status
export const getCartAttributes = async () => {
  try {
    const response = await axios.get(`${window.Shopify.routes.root}cart.js`);
    return response;
  } catch (error) {
    console.error("Error fetching cart attributes:", error);
    throw error;
  }
};

// Sends OTP to the user's phone number
export const sendOtpRequest = async ({
  countryCode,
  phoneNumber,
  countryCallingCode,
  ipAddress,
  deviceId,
  mode = "SMS",
}) => {
  try {
    const response = await axios.post(
      `https://${process.env.APP_HOST}/order_confirmations/pre_order_otp`,
      {
        country_code: countryCode,
        phone: phoneNumber,
        ip_address: ipAddress,
        device_id: deviceId,
        shop: window.Shopify.shop,
        mode: mode,
      }
    );
    return response;
  } catch (error) {
    console.error("Error sending OTP:", error);
    throw error;
  }
};

export const verifyOtpRequest = ({
  countryCode,
  countryCallingCode,
  phoneNumber,
  ipAddress,
  deviceId,
  otp,
  mode,
  widgetState,
}) => {
  // const phoneStr = String(countryCallingCode) + String(phoneNumber);
  // const cleanedPhoneNumber = phoneStr.replace("+", "");
  // Step 1: Verify OTP
  return fetch(
    `https://${process.env.APP_HOST}/order_confirmations/pre_order_otp_verify`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        country_code: countryCode,
        phone: phoneNumber,
        ip_address: ipAddress,
        device_id: deviceId,
        shop: window.Shopify.shop,
        otp: otp,
        mode: mode,
      }),
    }
  )
    .then((response) => response.json())
    .then((data) => {
      if (data.verification) {
        if (IS_BUY_NOW_BUTTON) {
          const variantSelect = document.querySelector('[name="id"]');
          const quantityInput = document.querySelector('[name="quantity"]');
          const variantID = variantSelect.value;
          const quantity = quantityInput
            ? parseInt(quantityInput.value, 10)
            : 1;

          // Step 2: Manage cart for Buy Now button
          return manageCart(
            variantID,
            quantity,
            phoneNumber,
            true,
            widgetState
          );
        } else {
          // Step 2: Add cart attribute for regular flow
          return addCartAttribute(phoneNumber, data.verification, widgetState);
        }
      } else {
        widgetState.setIsLoading(false);
        widgetState.setError("Failed to verify OTP. Please try again.");
      }
    })
    .catch((error) => {
      console.error("Error verifying OTP:", error);
      widgetState.setIsLoading(false);
      widgetState.setError("Failed to verify OTP. Please try again.");
      widgetState.setShowServerErrorText(true);
      throw error;
    });
};

export const manageBuyNowSkipButton = () => {
  if (IS_BUY_NOW_BUTTON) {
    const variantSelect = document.querySelector('[name="id"]');
    const quantityInput = document.querySelector('[name="quantity"]');
    const variantID = variantSelect ? variantSelect.value : null;
    const quantity = quantityInput ? parseInt(quantityInput.value, 10) : 1;

    if (!variantID) {
      console.error("No variant selected");
      return;
    }

    // Step 1: Clear the cart
    clearCart()
      .then(() => {
        // Step 2: Add the item to the cart
        let formData = {
          items: [
            {
              id: variantID,
              quantity: quantity,
            },
          ],
        };

        return fetch(window.Shopify.routes.root + "cart/add.js", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        });
      })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        // Step 3: Redirect to checkout
        setTimeout(() => {
          window.location.href = "/checkout";
        }, 100); // Slight delay before redirecting
      })
      .catch((error) => {
        console.error("Error:", error);
      });
  }
};

export const addCartAttribute = (
  codkCartOtpVerifiedPhoneNo,
  isCodkOtpVerifed,
  widgetState
) => {
  // Step 1: Add cart attribute
  return executePost({
    attributes: {
      _otpVerifiedPhoneNumber: codkCartOtpVerifiedPhoneNo,
    },
  })
    .then((response) => {
      if (response.ok) {
        return response.json();
      } else {
        throw new Error("Error adding cart attribute");
      }
    })
    .then((responseData) => {
      console.log("Cart attribute added..Adding line attribute");
      // Step 2: Add line attribute
      return addLineAttribute(
        codkCartOtpVerifiedPhoneNo,
        isCodkOtpVerifed,
        responseData,
        widgetState
      );
    })
    .catch((error) => {
      console.log("Error adding cart attribute:", error);
    });
};

export const executePost = (data) => {
  return fetch(`${window.Shopify.routes.root}cart/update.js`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Requested-With": "XMLHttpRequest",
    },
    body: JSON.stringify(data),
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Error updating cart: ${response.statusText}`);
      }
      return response;
    })
    .catch((error) => {
      console.error("Error updating cart:", error);
      throw error;
    });
};

export const addLineAttribute = (
  codkCartOtpVerifiedPhoneNo,
  isCodkOtpVerifed,
  attrsResp,
  widgetState
) => {
  const payload = {
    line: attrsResp.items.findIndex((item) => !item.gift_card) + 1,
    quantity: attrsResp.items[0]?.quantity,
    properties: {
      ...attrsResp.items[0]?.properties,
      _otpVerifiedPhoneNumber: codkCartOtpVerifiedPhoneNo,
    },
  };
  const { setStep, setIsLoading, setError, setShowServerErrorText } =
    widgetState;
  // Step 1: Add line attribute
  return (
    fetch(`${window.Shopify.routes.root}cart/change.js`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((response) => response.json())

      // Step 2: Redirect to checkout
      .then((data) => {
        console.log("Line attribute added..");
        setStep(3);
        setIsLoading(false);
        const verifiedNumber = {
          otpVerifiedPhoneNumber: codkCartOtpVerifiedPhoneNo,
          isOTPVerified: true,
        };
        setSessionValue("verifiedNumberData", verifiedNumber);
        setTimeout(() => {
          // setIsOtpVerified(true);
          // window.otpVerified = true;

          window.location.href = "/checkout";
        }, 2000);
      })
      .catch((error) => {
        setIsLoading(false);
        setError("Failed to verify OTP. Please try again.", error);
        console.log("Error adding line attribute:", error);
      })
  );
};

export async function getCart() {
  return fetch(window.Shopify.routes.root + "cart.js", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Error fetching the cart");
      }
      return response.json(); // Returns the cart object
    })
    .then((data) => {
      return data; // Return the cart data for further use
    })
    .catch((error) => {
      console.error("Error:", error);
    });
}
async function clearCart() {
  return fetch(window.Shopify.routes.root + "cart/clear.js", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Error clearing the cart");
      }
      return response.json();
    })
    .then((data) => {
      syncSessionWithCart();
    })
    .catch((error) => {
      console.error("Error:", error);
    });
}

function addToCartForBuyNow(
  variantID,
  quantity,
  codkCartOtpVerifiedPhoneNo,
  isCodkOtpVerifed,
  widgetState
) {
  let formData = {
    items: [
      {
        id: variantID,
        quantity: quantity,
      },
    ],
  };
  return fetch(window.Shopify.routes.root + "cart/add.js", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      return addCartAttribute(codkCartOtpVerifiedPhoneNo, true, widgetState);
    })
    .then(() => {
      return OTP_VERIFIED;
    })
    .catch((error) => {
      console.error("Error:", error);
      throw error; // Re-throw the error for the calling code to handle
    });
}

export function manageCart(
  variantID,
  quantity,
  codkCartOtpVerifiedPhoneNo,
  isCodkOtpVerifed,
  widgetState
) {
  return getCart()
    .then((cart) => {
      return clearCart();
    })
    .then(() => {
      return addToCartForBuyNow(
        variantID,
        quantity,
        codkCartOtpVerifiedPhoneNo,
        isCodkOtpVerifed,
        widgetState
      );
    })
    .then((addToCartResult) => {
      return addToCartResult; // Return the result of addToCartForBuyNow
    })
    .catch((error) => {
      console.error("Error:", error);
      throw error; // Propagate the error to the calling code if needed
    });
}
