import React, { useState, useEffect, useCallback } from "react";
// import "./css/OTPWidget.css";
import {
  fetchMachineDetails,
  manageBuyNowSkipButton,
  sendOtpRequest,
  verifyOtpRequest,
} from "../services/otpService"; // Adjust the path if necessary
import {
  getMachineId,
  populateCallingCodeList,
  isValidNumber,
  getCountryCode,
  getSessionValue,
  validatePhoneNumber,
  setSessionValue,
} from "../utilities/otpUtils";
import { useAppContext } from "../context/AppContext";
import OtpForm from "./OtpForm.js";

import {
  DID_NOT_RECEIVE_OTP_TEXT,
  CHANGE_LINK_TEXT,
  RESEND_LINK_TEXT,
  OTP_SENT_TEXT,
  CODK_MAX_RETRY_TEXT,
  OTP_VERIFIED_TEXT,
  SERVER_ERROR_TEXT,
} from "../utilities/otpUtils";
import { IS_BUY_NOW_BUTTON } from "../services/domUtils.js";

const OTPWidget = ({ onClose }) => {
  // const { isOtpVerified, settings, setIsOtpVerified } = useAppContext();
  const { settings, selectedCountry, valid, phone } = useAppContext();
  const [step, setStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(otpWaitTimeInCodKSettings || 60);
  const [isLoading, setIsLoading] = useState(false);
  const [ip, setIp] = useState("");
  const [countryCallingCode, setCountryCallingCode] = useState("+91");
  const [callingCodeList, setCallingCodeList] = useState([]);
  const [countryCode, setCountryCode] = useState("IN");
  const [showResendLink, setShowResendLink] = useState(true);
  const [showServerErrorText, setShowServerErrorText] = useState(false);

  const [showMaxRetryLimitReachedTxt, setShowMaxRetryLimitReachedTxt] =
    useState(false);
  const [resendAttempts, setResendAttempts] = useState(0);
  const session = getSessionValue("verifiedNumberData");
  const domain =
    window.Shopify.shop == "shopelinph.myshopify.com" ||
    window.Shopify.shop == "seektheuniq.myshopify.com";
  //settingCall
  const {
    enablePreOrderOtp = false,
    otpWaitTimeInCodKSettings = 60,
    maxTriesInCodKSettings = 3,
    countryCodeList,
    wrongOtpText,
    verifyBtnText,
    heading,
    subHeading,
    sendBtnText,
    skipBtnText,
    redirectText,
    showSkipBtn,
    prePrimaryButtonColor,
    preSecondaryButtonColor,
    prePrimaryButtonFontColor,
    preSecondaryButtonFontColor,
    preWhatsappButton,
    preWhatsappButtonText,
  } = settings;

  // Perform actions after adding line attribute
  useEffect(() => {
    let interval;
    if (timer > 0 && step === 2) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer, step]);

  useEffect(() => {
    const getMachineDetails = async () => {
      const result = await fetchMachineDetails();
      setSessionValue("defaultCountry", (result?.data?.country).toLowerCase());
      setIp(result?.data?.ip);
    };
    getMachineDetails();
    const result = populateCallingCodeList(countryCodeList);
    setCallingCodeList(result);
    setCountryCallingCode(result[0].value);
    setCountryCode(result[0].name);
  }, []);

  const handlePhoneSubmit = async (mode) => {
    if (!valid) {
      setError("Please enter a valid 10-digit phone number.");
    } else {
      setError("");
      setIsLoading(true);
      setShowServerErrorText(false);
      const countryFilteredcode = (selectedCountry?.countryCode || "")
        .toString()
        .toUpperCase();
      setCountryCode(countryFilteredcode);
      setCountryCallingCode(selectedCountry?.dialCode);
      setPhoneNumber(phone);
      console.log(
        "selectedCountryssss",
        countryCallingCode,
        selectedCountry?.dialCode,
        phone
      );
      try {
        //   Call the sendApiCall function with necessary parameters
        const result = await sendOtpRequest({
          countryCode: countryFilteredcode,
          phoneNumber: phone,
          countryCallingCode: selectedCountry?.dialCode,
          ipAddress: ip,
          deviceId: getMachineId(),
          shop: window.Shopify.shop,
          mode: mode,
        });
        if (result.status === 200 && result.data.status === "Success") {
          step === 1 && setStep(2);
          setTimer(otpWaitTimeInCodKSettings || 60); // Reset OTP timer
        } else {
          setError("Failed to send OTP. Please try again.");
        }
      } catch (error) {
        console.log("Failed to send OTP. Please try again.", error);
        setError("Failed to send OTP. Please try again.", error);
        setShowServerErrorText(true);
      } finally {
        setIsLoading(false);
      }
    }
    // setPhone(value);
    // setValid(validatePhoneNumber(value));
  };

  const widgetState = {
    setIsLoading,
    setStep,
    setError,
    setShowServerErrorText,
  };
  const handleOtpSubmit = (mode) => {
    setIsLoading(true);
    verifyOtpRequest({
      countryCode: countryCode,
      phoneNumber: phoneNumber,
      countryCallingCode: countryCallingCode,
      ipAddress: ip,
      deviceId: getMachineId(),
      shop: window.Shopify.shop,
      otp: otp,
      mode: mode,
      widgetState: widgetState,
    }).catch((error) => {
      console.error("Error in handleOtpSubmit:", error);
      setIsLoading(false);
    });
  };
  const onSkipButtonClick = (e) => {
    setIsLoading(true);
    if (IS_BUY_NOW_BUTTON) {
      manageBuyNowSkipButton();
      setIsLoading(false);
    } else {
      window.location = "/checkout";
      setIsLoading(false);
    }
  };
  const handleResendOtp = async () => {
    const effectiveMaxTries =
      maxTriesInCodKSettings == null ? 3 : maxTriesInCodKSettings;
    console.log("maxTriesInCodKSettings", effectiveMaxTries);

    if (resendAttempts >= Number(effectiveMaxTries)) {
      setShowMaxRetryLimitReachedTxt(true); // Show max retry limit reached message
      setShowResendLink(false); // Hide resend link
      console.log("Maximum resend attempts reached");
      return;
    }

    if (timer === 0) {
      setIsLoading(true);
      try {
        await handlePhoneSubmit("SMS");
        setResendAttempts((prevAttempts) => prevAttempts + 1);
        console.log(`Resend attempt: ${resendAttempts + 1}`);
      } catch (error) {
        console.error("Error while resending OTP:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const onChangePhonNoBtnClick = (e) => {
    setPhoneNumber("");
    setError("");
    setOtp("");
    setStep(1);
  };
  const handlePhoneInputChange = (e) => {
    setPhoneNumber(e.target.value);
  };

  return (
    <>
      <OtpForm
        step={step}
        heading={heading}
        subHeading={subHeading}
        session={session}
        // isOtpVerified={isOtpVerified}
        countryCodeList={countryCodeList}
        redirectText={redirectText}
        showMaxRetryLimitReachedTxt={showMaxRetryLimitReachedTxt}
        CODK_MAX_RETRY_TEXT={CODK_MAX_RETRY_TEXT}
        countryCallingCode={countryCallingCode}
        // onCountryCallingCodeChange={onCountryCallingCodeChange}
        phoneNumber={phoneNumber}
        setPhoneNumber={setPhoneNumber}
        handlePhoneSubmit={handlePhoneSubmit}
        error={error}
        isLoading={isLoading}
        onClose={onClose}
        prePrimaryButtonColor={prePrimaryButtonColor}
        prePrimaryButtonFontColor={prePrimaryButtonFontColor}
        sendBtnText={sendBtnText}
        preSecondaryButtonColor={preSecondaryButtonColor}
        preSecondaryButtonFontColor={preSecondaryButtonFontColor}
        skipBtnText={skipBtnText}
        otp={otp}
        setOtp={setOtp}
        handleResendOtp={handleResendOtp}
        verifyBtnText={verifyBtnText}
        DID_NOT_RECEIVE_OTP_TEXT={DID_NOT_RECEIVE_OTP_TEXT}
        timer={timer}
        showResendLink={showResendLink}
        // onResendOtpBtnClick={onResendOtpBtnClick}
        RESEND_LINK_TEXT={RESEND_LINK_TEXT}
        handleOtpSubmit={handleOtpSubmit}
        onChangePhonNoBtnClick={onChangePhonNoBtnClick}
        callingCodeList={callingCodeList}
        OTP_VERIFIED_TEXT={OTP_VERIFIED_TEXT}
        onSkipButtonClick={onSkipButtonClick}
        showSkipBtn={showSkipBtn}
        showServerErrorText={showServerErrorText}
        handlePhoneInputChange={handlePhoneInputChange}
        preWhatsappButton={preWhatsappButton}
        preWhatsappButtonText={preWhatsappButtonText}
        SERVER_ERROR_TEXT={SERVER_ERROR_TEXT}
        setError={setError}
      />
    </>
  );
};

export default OTPWidget;
