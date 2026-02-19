//OTPManager.js
import React, { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import axios from "axios";
import ModalContainer from "./ModalContainer"; // Assume you have a ModalContainer component to display modals
import OTPWidget from "./OTPWidget";
import { getSessionValue, settingsMap } from "../utilities/otpUtils";
import { hideSpinner, showSpinner } from "../utilities/spinner";
import { syncSessionWithCart } from "../utilities/syncSessionWithCart";
import ButtonManager from "./ButtonManager";
import { syncSessionWithSettings } from "../utilities/syncSessionWithSettings";

const OTPManager = ({ showModal, handleCloseModal }) => {
  const { setSettings, setOtpCheckComplete } = useAppContext();
  const session = getSessionValue("verifiedNumberData");
  const isOtpVerified = !!(session && session.isOTPVerified); //This uses the double negation (!!) to convert any falsy value (including null and undefined) to false. If session.isOTPVerified is truthy, it will remain true
  const [isPreOrderOtpEnabled, setIsPreOrderOtpEnabled] = useState(false);

  const initializeSettings = async () => {
    try {
      const enablePreOrderOtp = await syncSessionWithSettings(setSettings);

      setIsPreOrderOtpEnabled((prevState) => {
        console.log("Previous isPreOrderOtpEnabled:", prevState);
        console.log("New isPreOrderOtpEnabled:", enablePreOrderOtp);
        return enablePreOrderOtp;
      });
    } catch (error) {
      console.error("Error syncing session with settings:", error);
    }
  };
  useEffect(() => {
    initializeSettings();

    try {
      syncSessionWithCart();
      console.log("sync cart ");
    } catch (error) {
      console.error("Error syncing session with cart:", error);
    }
  }, []);

  return (
    <>
      {isPreOrderOtpEnabled && <ButtonManager />}
      {/* Conditionally render ButtonManager */}
      {isOtpVerified === false && showModal && (
        <ModalContainer onClose={handleCloseModal}>
          {/* Your OTP form or verification logic goes here */}
          <OTPWidget onClose={handleCloseModal} />
        </ModalContainer>
      )}
    </>
  );
};

export default OTPManager;
