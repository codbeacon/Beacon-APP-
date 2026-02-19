import React, { useState } from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/material.css";
import { getSessionValue, validatePhoneNumber } from "../utilities/otpUtils";
import { useAppContext } from "../context/AppContext";
export default function PhoneInputBox({ handlePhoneSubmitSms }) {
  const { phone, valid, countries, setSelectedCountry, setPhone, setValid } =
    useAppContext();
  const countryArray = getSessionValue("countryArray");
  const defaultCountry = getSessionValue("defaultCountry");
  console.log("defaultCountry", countryArray[0]);
  const handleChange = (value, country) => {
    setSelectedCountry(country);
    setPhone(value);
    setValid(validatePhoneNumber(value));
  };
  return (
    <>
      <style>
        {`
          .react-tel-input .selected-flag .arrow {
            display: block !important;
          }
        `}
      </style>
      <PhoneInput
      country={countryArray[0]}
      value={phone}
      onChange={handleChange}
      onlyCountries={countryArray || ["in"]}
      countryCodeEditable={false}
      enableSearch={true}
      autoFormat={true}
      autocompleteSearch={true}
      onEnterKeyPress={() => handlePhoneSubmitSms()}
      searchPlaceholder="Search countries..."
      inputProps={{
        required: true,
        style: {
          width: "100%",
          height: "60px",
          fontSize: "16px",
          borderRadius: "4px",
          border: "1px solid #d1d5db",
          paddingLeft: "15%",
        },
      }}
      containerStyle={{
        width: "100%",
      }}
      dropdownStyle={{
        width: "250px",
        paddingLeft: "5%",
        paddingRight: "5%",
      }}
      buttonStyle={{
        border: "none",
        background: "none",
      }}
    />
    </>
  );
}
