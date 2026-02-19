// this function will sync the session storage with the seiing
// fist its checked the session . set with setting call or not ..
// if now ,then do setting call and set the session storage with the settings call
// if yes then do nothing

import { getSessionValue } from "./otpUtils";
import { showSpinner } from "./spinner";
import axios from "axios";
import { hideSpinner } from "../utilities/spinner";
import { settingsMap, setSessionValue } from "../utilities/otpUtils";

const fetchSettings = async () => {
  showSpinner();
  try {
    const response = await axios.get(
      `https://${process.env.APP_HOST}/script/settings?domain=${window.Shopify.shop}`
    );
    const newSettings = Object.fromEntries(
      Object.entries(settingsMap).map(([apiKey, stateKey]) => [
        stateKey,
        response.data[apiKey],
      ])
    );
    console.log("setting called from api");
    setSessionValue("settingSession", newSettings);

    let countryArray = generateCountryArray(newSettings?.countryCodeList);
    setSessionValue("countryArray", countryArray);
    // const [countries, setCountries] = useState(countryArray || ["in"]);
    hideSpinner();
    const enablePreOrderOtp = !!response?.data?.enable_pre_order_otp; //!! (Double Negation): This is a common JavaScript idiom to convert a value to a boolean.

    enablePreOrderOtp === false ? hideSpinner() : null;
    return newSettings;
  } catch (error) {
    console.error("Error fetching settings:", error);
    hideSpinner();
  }
};
export async function syncSessionWithSettings(setSettings) {
  const settingSession = getSessionValue("settingSession");
  if (settingSession) {
    console.log("settingSession", settingSession);
    setSettings((prevState) => ({
      ...prevState,
      ...settingSession,
    }));
    setSettings(settingSession);
    const enablePreOrderOtp = !!settingSession.enablePreOrderOtp;
    console.log("enablePreOrderOtp", enablePreOrderOtp);
    let countryArray = generateCountryArray(settingSession?.countryCodeList);
    setSessionValue("countryArray", countryArray);
    return enablePreOrderOtp;
    // enablePreOrderOtp;  make this from here and return the boolean value
  } else {
    const settings = await fetchSettings();
    setSettings((prevState) => ({
      ...prevState,
      ...settings,
    }));
    const enablePreOrderOtp =
      settings && settings.enablePreOrderOtp !== undefined
        ? !!settings.enablePreOrderOtp
        : false; //!! (Double Negation): This is a common JavaScript idiom to convert a value to a boolean.
    console.log("settings from fetch", settings, enablePreOrderOtp);
    return enablePreOrderOtp;
  }
}
export function generateCountryArray(countryCodeList) {
  return countryCodeList
    ? typeof countryCodeList === "string"
      ? countryCodeList.toLowerCase().split(",")
      : countryCodeList.map((item) => item.toLowerCase())
    : [];
}
