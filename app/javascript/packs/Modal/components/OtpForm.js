import React, { useState, useRef, useEffect } from "react";
import CountryCode from "../../Components/CountryCode"; // Ensure this path is correct based on your project structure
// import "./css/OtpForm.css"; // Assuming you have a CSS file for styling
import OtpInput from "react-otp-input";

// Edit icon SVG (replacing react-icons to reduce bundle size)
const EditIcon = () => (
  <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor">
    <path d="M14.846 1.403l3.752 3.753.625-.626a2.653 2.653 0 0 0-3.752-3.752l-.625.625zm2.029 5.472l-3.752-3.753L1.218 15.028 0 19.998l4.97-1.217L16.875 6.875z"/>
  </svg>
);
import VerifiedLottiePlayer from "./assets/VerifiedLottiePlayer";
import PhoneInput from "react-phone-input-2";
import PhoneInputBox from "./PhoneInputBox";
import { useAppContext } from "../context/AppContext";
const OtpForm = ({
  heading,
  subHeading,
  // isOtpVerified,
  redirectText,
  showMaxRetryLimitReachedTxt,
  CODK_MAX_RETRY_TEXT,
  countryCallingCode,
  onCountryCallingCodeChange,
  phoneNumber,
  handlePhoneSubmit,
  error,
  isLoading,
  onClose,
  sendBtnText,
  skipBtnText,
  otp,
  setOtp,
  handleOtpSubmit,
  handleResendOtp,
  verifyBtnText,
  DID_NOT_RECEIVE_OTP_TEXT,
  timer,
  showResendLink,
  RESEND_LINK_TEXT,
  step,
  onChangePhonNoBtnClick,
  callingCodeList,
  OTP_VERIFIED_TEXT,
  prePrimaryButtonColor,
  prePrimaryButtonFontColor,
  preSecondaryButtonColor,
  preSecondaryButtonFontColor,
  onSkipButtonClick,
  showSkipBtn,
  showServerErrorText,
  handlePhoneInputChange,
  preWhatsappButton,
  preWhatsappButtonText,
  // onResendOtpBtnClick,
  SERVER_ERROR_TEXT,
  session,
  setPhoneNumber,
  countryCodeList,
  setError,
}) => {
  const { phone } = useAppContext();
  const [isSmsLoading, setIsSmsLoading] = useState(false);
  const [isWhatsappLoading, setIsWhatsappLoading] = useState(false);
  const [isSkipLoading, setIsSkipLoading] = useState(false);
  const isOtpVerified = !!(session && session.isOTPVerified); //This uses the double negation (!!) to convert any falsy value (including null and undefined) to false. If session.isOTPVerified is truthy, it will remain true

  useEffect(() => {
    // Dynamically inject styles to remove spinners from input[type="number"]
    const style = document.createElement("style");
    style.innerHTML = `
      input[type="number"]::-webkit-inner-spin-button,
      input[type="number"]::-webkit-outer-spin-button {
        -webkit-appearance: none;
        margin: 0;
      }
      input[type="number"] {
        -moz-appearance: textfield; /* Firefox */
        appearance: none; /* General for all browsers */
      }
    `;
    document.head.appendChild(style);

    // Cleanup the injected style when the component unmounts
    return () => {
      document.head.removeChild(style);
    };
  }, []);
  const handlePhoneSubmitSms = async () => {
    setIsSmsLoading(true);
    try {
      await handlePhoneSubmit("SMS");
    } catch (error) {
      console.error("Error submitting SMS:", error);
      // Handle the error as needed (e.g., show an error message to the user)
    } finally {
      setIsSmsLoading(false);
    }
  };

  const handlePhoneSubmitWhatsapp = async () => {
    setIsWhatsappLoading(true);

    try {
      await handlePhoneSubmit("WHATSAPP");
    } catch (error) {
      setIsWhatsappLoading(false);
      console.error("Error submitting WhatsApp:", error);
      // Handle the error as needed (e.g., show an error message to the user)
    } finally {
      setIsWhatsappLoading(false);
    }
  };

  const handleSkip = async () => {
    setIsSkipLoading(true);
    try {
      await onSkipButtonClick();
    } catch (error) {
      setIsSkipLoading(false);
      console.error("Error skipping:", error);
      // Handle the error as needed (e.g., show an error message to the user)
    } finally {
      setIsSkipLoading(false);
    }
  };

  return (
    <>
      <div
        style={{
          background: "white",
          padding: "40px",
          borderRadius: "12px",
          boxShadow: "0 10px 40px rgba(0, 0, 0, 0.2)",
          maxWidth: "480px",
          width: "100%",
          position: "relative",
          textAlign: "center",
          margin: "auto",
          zIndex: 999999,
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            background: "transparent",
            border: "none",
            fontSize: "26px",
            cursor: "pointer",
            color: "#495057",
            transition: "color 0.3s ease, transform 0.2s ease",
          }}
        >
          &times;
        </button>

        {step === 1 && (
          <div>
            <div
              style={{
                fontSize: "20px",
                fontWeight: "600",
                color: "#343a40",
                marginBottom: "20px",
              }}
            >
              {heading}
            </div>
            <div style={{ marginBottom: "30px" }}>
              {subHeading && (
                <p
                  style={{
                    fontSize: "14px",
                    color: "#495057",
                    marginBottom: "25px",
                  }}
                >
                  {subHeading}
                </p>
              )}
              {isOtpVerified && redirectText && <p>{redirectText}</p>}
              {showMaxRetryLimitReachedTxt && <p>{CODK_MAX_RETRY_TEXT}</p>}
              <PhoneInputBox handlePhoneSubmitSms={handlePhoneSubmitSms} />
              {error && (
                <p
                  style={{
                    color: "red",
                    marginBottom: "20px",
                    fontSize: "14px",
                  }}
                >
                  {error}
                </p>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <button
                onClick={() => handlePhoneSubmitSms()}
                disabled={isLoading}
                style={{
                  padding: "15px 0",
                  backgroundColor: prePrimaryButtonColor || "#007bff",
                  color: prePrimaryButtonFontColor || "white",
                  boxShadow: "0 5px 15px rgba(82, 82, 84, 0.207)",
                  fontSize: "16px",
                  fontWeight: "600",
                  letterSpacing: "0.5px",
                  borderRadius: "8px",
                  marginBottom: "15px",
                  cursor: "pointer",
                  transition:
                    "background-color 0.3s ease, box-shadow 0.3s ease, transform 0.2s ease",
                }}
              >
                {isSmsLoading
                  ? "Sending..."
                  : sendBtnText + " →" || "Get OTP →"}
              </button>

              {preWhatsappButton && (
                <button
                  onClick={() => {
                    if (phone.length >= 9) {
                      handlePhoneSubmitWhatsapp();
                    } else {
                      setError("Please enter a valid phone number");
                    }
                  }}
                  disabled={isLoading}
                  style={{
                    padding: "15px 0",
                    backgroundColor: prePrimaryButtonColor || "#007bff",
                    color: prePrimaryButtonFontColor || "white",
                    boxShadow: "0 5px 15px rgba(82, 82, 84, 0.207)",
                    fontSize: "16px",
                    fontWeight: "600",
                    letterSpacing: "0.5px",
                    borderRadius: "8px",
                    marginBottom: "15px",
                    cursor: "pointer",
                    transition:
                      "background-color 0.3s ease, box-shadow 0.3s ease, transform 0.2s ease",
                  }}
                >
                  {isWhatsappLoading
                    ? "Sending..."
                    : preWhatsappButtonText + " →" || "Get WhatsApp OTP →"}
                </button>
              )}

              {showSkipBtn && (
                <button
                  onClick={handleSkip}
                  disabled={isLoading}
                  style={{
                    padding: "15px 0",
                    backgroundColor: preSecondaryButtonColor || "#f8f9fa",
                    color: preSecondaryButtonFontColor || "#6c757d",
                    fontSize: "16px",
                    fontWeight: "600",
                    letterSpacing: "0.5px",
                    borderRadius: "8px",
                    marginBottom: "15px",
                    cursor: "pointer",
                    transition:
                      "background-color 0.3s ease, box-shadow 0.3s ease, transform 0.2s ease",
                  }}
                >
                  {isSkipLoading
                    ? "Skipping..."
                    : skipBtnText + " →" || "Cancel →"}
                </button>
              )}
            </div>
          </div>
        )}
        {step == 2 && (
          <div>
            <div
              style={{
                fontSize: "20px",
                fontWeight: "600",
                color: "#343a40",
                marginBottom: "20px",
              }}
            >
              Verify Mobile Number
            </div>
            <div style={{ marginBottom: "30px" }}>
              <p
                style={{
                  fontSize: "16px",
                  color: "#495057",
                  marginBottom: "25px",
                }}
              >
                Enter the code sent to{" "}
                <b>
                  +{phoneNumber}
                  <span
                    style={{ cursor: "pointer", color: "blue" }}
                    onClick={onChangePhonNoBtnClick}
                  >
                    &nbsp; <EditIcon />
                  </span>
                </b>
              </p>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <OtpInput
                  value={otp}
                  onChange={setOtp}
                  numInputs={4}
                  inputType="number"
                  renderSeparator={<span> </span>}
                  renderInput={(props) => (
                    <input
                      {...props}
                      style={{
                        width: "70px",
                        height: "70px",
                        border: "1px solid #ced4da",
                        borderRadius: "6px",
                        fontSize: "16px",
                        textAlign: "center",
                        color: "#495057",
                        margin: "0 8px",
                        transition:
                          "border-color 0.3s ease, box-shadow 0.3s ease",
                        outline: "none",
                      }}
                    />
                  )}
                  shouldAutoFocus
                />
              </div>
            </div>
            <div style={{ marginTop: "30px" }}>
              {error && (
                <p
                  style={{
                    color: "red",
                    fontSize: "16px",
                    animation: "fadeIn 0.5s ease",
                  }}
                >
                  {error}
                </p>
              )}
              {showServerErrorText && (
                <p
                  style={{
                    color: "red",
                    fontSize: "16px",
                    animation: "fadeIn 0.5s ease",
                  }}
                >
                  {SERVER_ERROR_TEXT}
                </p>
              )}
              <div
                style={{
                  fontSize: "14px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  color: "#34373a",
                }}
              >
                <p>
                  {DID_NOT_RECEIVE_OTP_TEXT || "Didn't receive the OTP?"} Retry
                  in 00:
                  {timer < 10 ? `0${timer}` : timer} &nbsp;
                </p>
                <p>
                  {showResendLink && (
                    <span
                      style={{ cursor: "pointer" }}
                      onClick={handleResendOtp}
                    >
                      {RESEND_LINK_TEXT || "Resend"}
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={() => handleOtpSubmit("SMS")}
                disabled={isLoading}
                style={{
                  width: "100%",
                  padding: "15px",
                  fontSize: "16px",
                  backgroundColor: prePrimaryButtonColor || "#f8f9fa",
                  color: prePrimaryButtonFontColor || "#6c757d",
                  borderRadius: "6px",
                  cursor: "pointer",
                  transition: "background-color 0.3s ease",
                  border: "none",
                }}
              >
                {isLoading
                  ? "Verifying..."
                  : verifyBtnText + " →" || "Continue →"}
              </button>
            </div>
          </div>
        )}

        {step == 3 && (
          <>
            <VerifiedLottiePlayer />
            <div
              style={{
                fontSize: "16px",
                color: "green",
                fontWeight: "bold",
              }}
            >
              {OTP_VERIFIED_TEXT}
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default OtpForm;
