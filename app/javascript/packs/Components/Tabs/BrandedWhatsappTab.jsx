import React, { useState, useContext, useCallback, useEffect } from "react";
import {
  TextField,
  Select,
  Button,
  FormLayout,
  Banner,
  InlineError,
  ContextualSaveBar,
  Card,
  Stack,
} from "@shopify/polaris";
import { DeleteMajor } from "@shopify/polaris-icons";
import { StoreContext } from "../../Context/Store";
import Api from "../../Services/Api";
import I18n from "../../i18n-lang";
import useApi from "../../Hooks/useApi";

const defaultSelect = { label: "Select an option", value: "" };

const BrandedWhatsappTab = (templateEditData) => {
  const [template, setTemplate] = useState(templateEditData);
  console.log("templateId" + JSON.stringify(template));
  const {
    loading: [loading, setLoading],
    plan: [plan, setPlan],
    shop: [shop, setShop],
    setting: [setting, setSetting],
    tab: [tab, setTab],
    templateFocus: [templateFocus, setTemplateFocus],
    crispUrl,
    twilioPricing,
    isPrepaidEnabled,
  } = useContext(StoreContext);

  const [justChanged, setJustChanged] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [formSubmitBanner, setFormSubmitBanner] = useState(false);
  const [messageTypeOptions, setMessageTypeOptions] = useState([
    { label: "OTP", value: "OTP" },
    { label: "Order Confirmation", value: "Order_Confirmation" },
    { label: "Order Fulfilment", value: "Order_Fulfilment" },
    { label: "Abandoned Checkout", value: "Abandoned_Checkout" },
    { label: "COD-Prepaid", value: "COD_Prepaid" },
    {
      label: "First Time Purchase",
      value: "First_Time_Purchase",
    },
  ]);
  const [templateDataExistingList, setTemplateDataExistingList] = useState();

  const languageOptions = [
    { label: "Afrikaans", value: "af" },
    { label: "Albanian", value: "sq" },
    { label: "Arabic", value: "ar" },
    { label: "Azerbaijani", value: "az" },
    { label: "Bengali", value: "bn" },
    { label: "Bulgarian", value: "bg" },
    { label: "Catalan", value: "ca" },
    { label: "Chinese (CHN)", value: "zh_CN" },
    { label: "Chinese (HKG)", value: "zh_HK" },
    { label: "Chinese (TAI)", value: "zh_TW" },
    { label: "Croatian", value: "hr" },
    { label: "Czech", value: "cs" },
    { label: "Danish", value: "da" },
    { label: "Dutch", value: "nl" },
    { label: "English", value: "en" },
    { label: "English (UK)", value: "en_GB" },
    { label: "English (US)", value: "en_US" },
    { label: "Estonian", value: "et" },
    { label: "Filipino", value: "fil" },
    { label: "Finnish", value: "fi" },
    { label: "French", value: "fr" },
    { label: "Georgian", value: "ka" },
    { label: "German", value: "de" },
    { label: "Greek", value: "el" },
    { label: "Gujarati", value: "gu" },
    { label: "Hausa", value: "ha" },
    { label: "Hebrew", value: "he" },
    { label: "Hindi", value: "hi" },
    { label: "Hungarian", value: "hu" },
    { label: "Indonesian", value: "id" },
    { label: "Irish", value: "ga" },
    { label: "Italian", value: "it" },
    { label: "Japanese", value: "ja" },
    { label: "Kannada", value: "kn" },
    { label: "Kazakh", value: "kk" },
    { label: "Kinyarwanda", value: "rw_RW" },
    { label: "Korean", value: "ko" },
    { label: "Kyrgyz (Kyrgyzstan)", value: "ky_KG" },
    { label: "Lao", value: "lo" },
    { label: "Latvian", value: "lv" },
    { label: "Lithuanian", value: "lt" },
    { label: "Macedonian", value: "mk" },
    { label: "Malay", value: "ms" },
    { label: "Malayalam", value: "ml" },
    { label: "Marathi", value: "mr" },
    { label: "Norwegian", value: "nb" },
    { label: "Persian", value: "fa" },
    { label: "Polish", value: "pl" },
    { label: "Portuguese (BR)", value: "pt_BR" },
    { label: "Portuguese (POR)", value: "pt_PT" },
    { label: "Punjabi", value: "pa" },
    { label: "Romanian", value: "ro" },
    { label: "Russian", value: "ru" },
    { label: "Serbian", value: "sr" },
    { label: "Slovak", value: "sk" },
    { label: "Slovenian", value: "sl" },
    { label: "Spanish", value: "es" },
    { label: "Spanish (ARG)", value: "es_AR" },
    { label: "Spanish (SPA)", value: "es_ES" },
    { label: "Spanish (MEX)", value: "es_MX" },
    { label: "Swahili", value: "sw" },
    { label: "Swedish", value: "sv" },
    { label: "Tamil", value: "ta" },
    { label: "Telugu", value: "te" },
    { label: "Thai", value: "th" },
    { label: "Turkish", value: "tr" },
    { label: "Ukrainian", value: "uk" },
    { label: "Urdu", value: "ur" },
    { label: "Uzbek", value: "uz" },
    { label: "Vietnamese", value: "vi" },
    { label: "Zulu", value: "zu" },
  ];

  const [language, setLanguage] =
    (template &&
      template.templateId &&
      useState(template.templateId.language)) ||
    useState("en");

  const handleLanguageChange = (selectedOption) => {
    setLanguage(selectedOption);
    setFormSubmitBanner(true);
  };

  let prepopulatedVariable =
    template && template.templateId && template.templateId.variables;

  const [selectList, setSelectList] = useState(() => {
    if (prepopulatedVariable) {
      console.log("prepopulatedVariable", prepopulatedVariable);

      const prepopulatedVariables = prepopulatedVariable.split(":");
      let selctList = prepopulatedVariables.map((val) => ({
        value: val,
        prepopulatedVariable: val,
      }));
      return selctList;
    }

    return [{ value: "", prepopulatedVariable: "" }];
  });

  const [showMaxAlert, setShowMaxAlert] = useState(false);

  const [templateName, setTemplateName] = useState(
    (template && template.templateId && template.templateId.name) || ""
  );

  const [messageType, setMessageType] = useState(
    (template && template.templateId && template.templateId.type) || "OTP"
  );

  const [{ data: templateData, plloading, plerror }, getTemplateList] = useApi(
    {
      url: `https://${process.env.APP_HOST}/settings/branded_whatsapp_templates/?message_type=${messageType}&shop_id=${shop.id}`,
      method: "GET",
    },
    { manual: true }
  );

  const loadTemplates = () => {
    // debugger;
    let url = `https://${process.env.APP_HOST}/settings/branded_whatsapp_templates/?message_type=${messageType}&shop_id=${shop.id}`;
    console.log(url);
    getTemplateList()
      .then((resp) => {
        console.log("Loaded template Data", resp, resp?.data?.data);
        setTemplateDataExistingList(resp?.data?.data);
        // debugger;
      })
      .catch();
  };

  const handleMessageTypeChange = (selectedOption) => {
    debugger;
    setMessageType(selectedOption);
    loadTemplates(selectedOption);
    setFormSubmitBanner(true);
  };

  useEffect(() => {
    if (templateData == undefined) {
      console.log("load data in branded whatsapp");
      loadTemplates();
    }
  }, [templateData]);

  useEffect(() => {
    console.log("in the existing list");
    console.log(
      "templateDataExistingList",
      templateDataExistingList,
      "message type",
      messageType,
      "messageTypeOptions",
      messageTypeOptions
    );
    // Create a Set of template types from templateDataExistingList
    const existingTemplateTypes = new Set(
      (templateDataExistingList || []).map((template) => template.templateType)
    );
    if (template.templateId != undefined) {
      setMessageType(
        template && template.templateId && template.templateId.type
      );
    } else {
      // Filter out matching options
      const filteredMessageTypeOptions = (messageTypeOptions || []).filter(
        (option) => !existingTemplateTypes.has(option.value)
      );
      console.log("filteredMessageTypeOptions", filteredMessageTypeOptions);

      setMessageType(filteredMessageTypeOptions[0].value);
      setMessageTypeOptions(filteredMessageTypeOptions);
    }
  }, [templateDataExistingList]);

  const [readOnly, setReadOnly] = useState(true);
  const [operator, setOperator] = useState({
    label: "MSG_91",
    value: "MSG_91",
  });
  const [authToken, setAuthToken] = useState("");
  const [authTokenError, setAuthTokenError] = useState(null);

  const toggleReadOnly = () => setReadOnly(!readOnly);

  const [{ data: apiData, loading2, error }, save_branded_whatsapp_template] =
    useApi(
      {
        url: `https://${process.env.APP_HOST}/settings/save_branded_whatsapp_template`,
        method: "POST",
      },
      { manual: true }
    );

  // const handleSettingChange = (key) => (value) => {
  //   debugger;
  //   if(key=='whatsappOperatorConfig' ){
  //     key = 'whatsappOperatorConfig'
  //     value = operator + ":" + value
  //   }else{
  //     value = operator + ":" + setting.whatsappOperatorConfig.split(":")[1]
  //   }
  //   setSetting({
  //     ...setting,
  //     [key]: value,
  //   });
  //   // }
  //   !isDirty && setIsDirty(true);
  //   setJustChanged(true);
  // };

  const handleSave = useCallback(
    (_event) => {
      //debugger;
      setReadOnly(true);
      setLoading(true);

      const newSetting = {
        ...setting,
        whatsappOperatorConfig: `${operator}:${authToken}`,
      };

      Api.post("/settings", newSetting)
        .then((response) => {
          setIsDirty(false);
          setSetting(response.data);
          setJustChanged(false);
        })
        .catch((error) => {
          console.log(error);
        })
        .then(() => {
          setLoading(false);
        });
    },
    [setting, operator, authToken, setIsDirty]
  );

  const handleOperatorSettingChange = (key) => (value) => {
    if (key == "authToken") {
      setAuthToken(value);
      setAuthTokenError(null);
    } else {
      setSetting({
        ...setting,
        [key]: value,
      });
    }

    !isDirty && setIsDirty(true);
    setJustChanged(true);
  };

  const callSaveBrandedWhatsappTemplate = async (data) => {
    try {
      const response = save_branded_whatsapp_template({ data });
      console.log(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleFormSubmit = (event) => {
    // debugger;
    const hasEmptySelect = selectList.some((select) => select.value === "");
    if (hasEmptySelect) {
      setFormSubmitBanner(false);
      // Show error
      setError(true);
      return;
    } else {
      setFormSubmitBanner(false);
      setError(false);
    }
    event.preventDefault();
    const variableValues = selectList.map((select) => select.value);
    const valuesString = variableValues.join(":");

    const data = {
      operator,
      templateName,
      language,
      variableValues,
      authToken,
      messageType,
      shop,
    };

    setReadOnly(true);
    setLoading(true);

    try {
      // Call API and wait for response
      callSaveBrandedWhatsappTemplate(data).then(() => setLoading(false));

      // Handle successful response here
    } catch (error) {
      // Handle error response here
      console.log(error);
    }
    console.log(
      `Operator: ${operator}, Template Name: ${templateName}, Variable Values: ${valuesString}, Auth Token: ${authToken}, Message Type: ${messageType}`
    );
  };

  const whatsappAllowedVariables = [
    { type: "OTP", allowed_variables: ["otp", "store"] },
    {
      type: "Order_Confirmation",
      allowed_variables: [
        "order_number",
        "customer_name",
        "order_amount",
        "store",
      ],
    },
    {
      type: "Order_Fulfilment",
      allowed_variables: [
        "customer_name",
        "order_number",
        "order_amount",
        "store",
      ],
    },
    {
      type: "Abandoned_Checkout",
      allowed_variables: [
        "product_info",
        "abandoned_cart_discount_code",
        "abandoned_cart_discount_value",
        "store",
      ],
    },
    {
      type: "COD_Prepaid",
      allowed_variables: [
        "customer_name",
        "order_number",
        "prepaid_discount",
        "prepaid_amount_after_discount",
        "store",
      ],
    },
    {
      type: "First_Time_Purchase",
      allowed_variables: [
        "customer_name",
        "first_purchase_discount_value",
        "first_purchase_discount_code",
        "store",
      ],
    },
  ];

  const [isError, setError] = useState(false);

  // const generateOptions = () => {
  //   const allowedVariables = whatsappAllowedVariables.find(variable => variable.type === messageType).allowed_variables;

  //   return [
  //     { label: 'Select an option', value: '' },
  //     ...allowedVariables.map(variable => ({ label: variable, value: variable })),
  //   ];
  // };

  useEffect(() => {
    if (prepopulatedVariable) {
      const prepopulatedVariables = prepopulatedVariable
        ? prepopulatedVariable.split(":")
        : [];
      setSelectList(
        prepopulatedVariables.map((val) => ({
          value: val,
          prepopulatedVariable: val,
        }))
      );
    }
  }, [prepopulatedVariable]);

  const generateOptions = (index, selectList, prepopulatedValues) => {
    console.log("generateOptions", index, selectList, prepopulatedValues);
    console.log("messageType", messageType);

    if (prepopulatedValues) {
      prepopulatedValues = prepopulatedValues.split(":");
    }

    const allowedVariables = whatsappAllowedVariables.find(
      (variable) => variable.type === messageType
    ).allowed_variables;

    const options = [
      ...allowedVariables.map((variable) => ({
        label: variable,
        value: variable,
        default: false,
      })),
    ];

    if (prepopulatedValues && prepopulatedValues[index]) {
      const prepopulatedValue = prepopulatedValues[index];
      const prepopulatedOption = options.find(
        (option) => option.value === prepopulatedValue
      );
      if (prepopulatedOption) prepopulatedOption.default = true;
    } else {
      options[0].default = true;
    }

    return options;
  };

  const handleAddSelect = () => {
    if (selectList.length < 5) {
      const newItem = { ...defaultSelect };
      setSelectList([...selectList, newItem]);
      setFormSubmitBanner(true);
    } else {
      setShowMaxAlert(true);
    }
  };

  const handleSelectChange = (value, index) => {
    setFormSubmitBanner(true);
    const updatedSelectList = [...selectList];
    updatedSelectList[index].value = value;
    setSelectList(updatedSelectList);
  };

  const handleRemoveSelect = (indexToRemove) => {
    const updatedSelectList = [...selectList];
    updatedSelectList.splice(indexToRemove, 1);
    setSelectList(updatedSelectList);
    setFormSubmitBanner(true);
  };

  useEffect(() => {
    let operator = "MSG_91";
    let authenticationToken = "";

    if (setting && setting.whatsappOperatorConfig) {
      const splitConfig = setting.whatsappOperatorConfig.split(":");
      if (splitConfig.length >= 1 && splitConfig[0]) {
        operator = splitConfig[0];
      }
      if (splitConfig.length >= 2 && splitConfig[1]) {
        authenticationToken = splitConfig[1];
      }
    }

    setOperator(operator);
    if (authToken != "") {
      setAuthToken(authToken);
    } else {
      setAuthToken(authenticationToken);
    }
  }, [setting]);

  // Call this function whenever you need to update the operator and token

  const [showAuthTokenField, setShowAuthTokenField] = useState(true);

  return (
    <div>
      {/* Show banner if isError state is true */}
      {isError && (
        <Banner
          title="Error"
          status="critical"
          onDismiss={() => setError(false)}
        >
          Please select a value for each variable or delete the variable with
          un-selected value.
        </Banner>
      )}
      {showMaxAlert && (
        <Banner
          title="Max Variables Reached"
          status="warning"
          action={{
            content: "Remove a variable",
            onAction: () => setShowMaxAlert(false),
          }}
        >
          You have reached the maximum number of variables (5).
        </Banner>
      )}

      <FormLayout.Group>
        <Card
          title="Operator Settings"
          style={{ margin: "20px", border: "1px solid black", padding: "20px" }}
          sectioned
        >
          <Stack vertical>
            {/* <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}> */}

            {/* </div> */}
            {/* <div style={{ marginBottom: '20px', padding: '0 20px' }}> */}
            <Select
              label="Operator"
              options={[{ label: "MSG_91", value: "MSG_91" }]}
              onChange={(value) => {
                setOperator(value);
              }}
              value={operator}
              readOnly={readOnly}
              disabled={readOnly}
            />
            {/* </div> */}

            {showAuthTokenField && (
              // <div style={{ marginBottom: '20px', padding: '0 20px' }}>
              <TextField
                label="Auth Token"
                value={authToken}
                onChange={handleOperatorSettingChange("authToken")}
                error={authTokenError}
                helpText={""}
                readOnly={readOnly}
                disabled={readOnly}
              />
              // </div>
            )}

            {/* <div style={{ marginBottom: '20px', padding: '0 20px' }}> */}
            <TextField
              label="Whatsapp Number Integrated with Msg91"
              value={setting.brandedWhatsappNumber}
              onChange={handleOperatorSettingChange("brandedWhatsappNumber")}
              helpText={""}
              readOnly={readOnly}
              disabled={readOnly}
            />
            {/* </div> */}
            {!readOnly && (
              <div style={{ marginRight: "20px" }}>
                <Button primary onClick={handleSave}>
                  Save
                </Button>
              </div>
            )}
            {readOnly && (
              <div style={{ marginRight: "20px" }}>
                <Button onClick={toggleReadOnly}>Edit</Button>
              </div>
            )}
          </Stack>
        </Card>

        <Card sectioned title="Template details">
          <Stack vertical>
            <div style={{ marginBottom: "20px" }}>
              <Select
                label="Message Type"
                options={messageTypeOptions}
                onChange={handleMessageTypeChange}
                value={messageType}
                disabled={template.templateId != undefined}
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <TextField
                label={`${messageType} Template Name in Meta`}
                value={templateName}
                onChange={setTemplateName}
              />
            </div>
            <div style={{ marginBottom: "20px" }}>
              <Select
                label="Language in Meta"
                options={languageOptions}
                onChange={handleLanguageChange}
                value={language}
              />
            </div>

            {/* {selectList.map((select, index) => (
          <div key={index} style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', height: '36px' }}>
            <div style={{ flex: 1 }}>
              <span>{`Variable ${index + 1}:`}</span>
              <Select
                label=""
                options={generateOptions(template && template.templateId && template.templateId.variables)}
                onChange={(value) => handleSelectChange(value, index)}
                value={select.value}
              />
            </div>
            <div style={{ paddingLeft: '10px' }}>
              <Button size="slim" onClick={() => handleRemoveSelect(index)} icon={DeleteMajor}>
                Delete Variable
              </Button>
            </div>
          </div>
        ))} */}

            {/* {selectList.map((select, index) => (
          <div key={index} style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', height: '36px' }}>
            <div style={{ flex: 1 }}>
              <span>{`Variable ${index + 1}:`}</span>
              <Select
                label=""
                options={generateOptions(selectList.map(s => s.value).filter(val => !!val))}
                onChange={(value) => handleSelectChange(value, index)}
                value={select.value}
              />
            </div>
            <div style={{ paddingLeft: '10px' }}>
              <Button size="slim" onClick={() => handleRemoveSelect(index)} icon={DeleteMajor}>
                Delete Variable
              </Button>
            </div>
          </div>
        ))} */}
            {selectList.map((select, index) => (
              <div
                key={index}
                style={{
                  marginBottom: "20px",
                  display: "flex",
                  alignItems: "center",
                  height: "36px",
                }}
              >
                <div style={{ flex: 1 }}>
                  <span>{`Variable ${index + 1}:`}</span>
                  <Select
                    label=""
                    options={[
                      { label: "Select an option", value: "", disabled: true },
                      ...generateOptions(
                        index,
                        selectList,
                        prepopulatedVariable
                      ),
                    ]}
                    onChange={(value) => handleSelectChange(value, index)}
                    value={select.value || ""}
                  />
                </div>
                <div style={{ paddingLeft: "10px" }}>
                  <Button
                    size="slim"
                    onClick={() => handleRemoveSelect(index)}
                    icon={DeleteMajor}
                  >
                    Delete Variable
                  </Button>
                </div>
              </div>
            ))}

            {selectList.length === 5 ? (
              <Banner
                title="Max Variables Reached"
                status="warning"
                action={{
                  content: "Remove a variable",
                  // onAction: () => setShowMaxAlert(true),
                }}
              >
                You have reached the maximum number of variables (5).
              </Banner>
            ) : (
              <FormLayout>
                <Button onClick={handleAddSelect}>Add Variable</Button>
              </FormLayout>
            )}

            <FormLayout>
              <div style={{ marginTop: "20px" }}>
                <Button onClick={handleFormSubmit} primary>
                  Submit
                </Button>
              </div>
            </FormLayout>
          </Stack>
        </Card>
      </FormLayout.Group>
      {isDirty && (
        <ContextualSaveBar
          message={I18n.t("admin.unsaved")}
          saveAction={{
            content: I18n.t("admin.save"),
            onAction: handleSave,
            loading,
            disabled: false,
          }}
          discardAction={{
            content: I18n.t("admin.discard"),
            onAction: () => setIsDirty(false),
          }}
        />
      )}
      {formSubmitBanner && (
        <ContextualSaveBar
          message={I18n.t("admin.unsaved")}
          saveAction={{
            content: I18n.t("admin.save"),
            onAction: handleFormSubmit,
            loading,
            disabled: false,
          }}
          discardAction={{
            content: I18n.t("admin.discard"),
            onAction: () => setFormSubmitBanner(false),
          }}
        />
      )}
    </div>
  );
};

export default BrandedWhatsappTab;
