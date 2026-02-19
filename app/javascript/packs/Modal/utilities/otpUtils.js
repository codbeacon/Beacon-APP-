// otpUtils.js

import CountryCode from "../../Components/CountryCode";

export const MAX_TRY_PHONE_NO_CHANGE = 3;
export const SERVER_ERROR_TEXT =
  "Too many attemps. Please select other payment options.";
export const WRONG_PHONE_TEXT = "Invalid mobile number.";
export const WRONG_CALLING_COUNTRY_CODE_TEXT = "Wrong country code.";
export const DID_NOT_RECEIVE_OTP_TEXT = "Didn't receive the Code?";
export const CHANGE_LINK_TEXT = "Change";
export const RESEND_LINK_TEXT = "Resend";
export const OTP_SENT_TEXT = "Code was sent to";

export const CODK_MAX_RETRY_TEXT = "Maximum retry limit reached";
export const CODK_OTP_CARD_CLASS_DEFAULT = "codk-otpw-container";
export const SLIDE_LEFT_CLASS = "codk-slide-left";
export const SLIDE_RIGHT_CLASS = "codk-slide-right";
export const CODK_OTP_VERIFY_CARD_CLASS = "codk-otpw-verify-card";
export const CODK_OTP_VERIFY_CARD_WRAPPER_CLASS =
  "codk-otpw-verify-card-warapper";
export const CODK_OTP_WRAPPER_CLASS = "codk-otpw-otp";

export const CODK_OTP_VERIFY_BTN_WRAPPER_CLASS = "codk-otpw-verify";
export const CODK_OTP_VERIFY_BTN_CLASS = "codk-otpw-verify-btn-div";
export const OTP_VERIFIED_TEXT =
  "OTP Verified! You're all set. Redirecting to checkout...";

export const settingsMap = {
  enable_pre_order_otp: "enablePreOrderOtp",
  otp_wait_time: "otpWaitTimeInCodKSettings",
  max_retries: "maxTriesInCodKSettings",
  country_code_list: "countryCodeList",
  pre_invalid_otp_msg: "wrongOtpText",
  pre_verify_button_label: "verifyBtnText",
  pre_heading: "heading",
  pre_sub_heading: "subHeading",
  pre_send_button_label: "sendBtnText",
  pre_skip_btn_text: "skipBtnText",
  pre_redirect_text: "redirectText",
  pre_show_skip_btn: "showSkipBtn",
  pre_primary_button_color: "prePrimaryButtonColor",
  pre_secondary_button_color: "preSecondaryButtonColor",
  pre_primary_button_font_color: "prePrimaryButtonFontColor",
  pre_secondary_button_font_color: "preSecondaryButtonFontColor",
  pre_whatsapp_button: "preWhatsappButton",
  pre_whatsapp_button_text: "preWhatsappButtonText",
};

export const resetTimer = (
  setTimer,
  otpWaitTimeInCodKSettings,
  timer,
  forceReset = false
) => {
  const timerSizeInSeconds = otpWaitTimeInCodKSettings
    ? otpWaitTimeInCodKSettings
    : 60;
  if (!timer) {
    setTimer(timerSizeInSeconds);
  }
  if (forceReset) {
    setTimer(timerSizeInSeconds);
  }
};

function uuidv4() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0,
      v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
export function getMachineId() {
  let machineId = localStorage.getItem("MachineId");
  if (!machineId) {
    machineId = uuidv4();
    localStorage.setItem("MachineId", machineId);
  }
  return machineId;
}

// Utility function to get country code from calling code
export const getCountryCode = (countryCallingCode) => {
  const filterCountry = CountryCode.filter(
    (country) => country.label == countryCallingCode
  );
  return filterCountry[0].value;
};

// Utility function to check if a number is valid
export const isValidNumber = (text) => {
  const re = /^[0-9\b]+$/;
  return re.test(text);
};

export const populateCallingCodeList = (text) => {
  const countryCallingCodeArray = text.split(",");
  let result = [];
  countryCallingCodeArray.forEach((item) => {
    const filterCountry = CountryCode.filter(
      (country) => country.value === item
    );
    if (filterCountry && filterCountry.length > 0) {
      result.push({
        name: filterCountry[0].value,
        value: filterCountry[0].label,
        flag: filterCountry[0].flag,
      });
    }
  });
  return result;
};

export function setSessionValue(key, object) {
  try {
    // const verifiedNumber = {   // dummy sample
    //   otpVerifiedPhoneNumber: 1234567890,
    //   isOTPVerified: true,
    // };
    // Convert the object to a JSON string before storing it
    const jsonString = JSON.stringify(object);
    // Store the JSON string in sessionStorage with the provided key
    sessionStorage.setItem(key, jsonString);
  } catch (error) {
    console.error("Error storing verified number in sessionStorage:", error);
  }
}
export function getSessionValue(key) {
  try {
    //key = verifiedNumberData
    // Retrieve the JSON string from sessionStorage
    const jsonString = sessionStorage.getItem(key);
    // If the key does not exist, return null
    if (!jsonString) {
      return null;
    }
    // Parse the JSON string back into an object
    return JSON.parse(jsonString);
  } catch (error) {
    console.error(
      "Error retrieving verified number from sessionStorage:",
      error
    );
    return null;
  }
}

export const validatePhoneNumber = (phoneNumber) => {
  const phoneNumberPattern = /^\+?[1-9]\d{1,14}$/;
  return phoneNumberPattern.test(phoneNumber);
};
