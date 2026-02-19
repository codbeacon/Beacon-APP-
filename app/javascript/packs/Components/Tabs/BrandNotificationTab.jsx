import React, { useContext, useCallback, useState, useEffect } from "react";
import { StoreContext } from "../../Context/Store";
import {
  Card,
  Layout,
  FormLayout,
  Form,
  TextField,
  Select,
  Button,
  OptionList,
  Checkbox,
  Tag,
  Scrollable,
  Popover,
  Banner,
  ContextualSaveBar,
  TextStyle,
  Link,
} from "@shopify/polaris";
import countries from "../Country";
import "../../../../assets/stylesheets/notification.css"; // Import the custom CSS
import I18n from "../../i18n-lang";
import useApi from "../../Hooks/useApi";

const BrandNotificationTab = () => {
  const {
    loading: [loading, setLoading],
    setting: [setting, setSetting],
    contextualBar: [contextualBar, setContextualBar],
    banner: [banner, setBanner],
    plan: [plan, setPlan],
    tab: [tab, setTab],
    isPrepaidEnabled,
  } = useContext(StoreContext);
  const prepaidTabIncrement = isPrepaidEnabled ? 1 : 0;
  const [selectedCountries, setSelectedCountries] = useState(
    setting.countryCodes
  );
  const [status, setStatus] = useState(null);
  const [popoverActive, setPopoverActive] = useState(false);
  const togglePopoverActive = useCallback(
    () => setPopoverActive((popoverActive) => !popoverActive),
    []
  );
  const activator = (
    <Button onClick={togglePopoverActive} disclosure>
      Select atleast 1 country *
    </Button>
  );

  const [{ data: apiData, loading: apiLoading, error }, saveSettings] = useApi(
    {
      url: `https://${process.env.APP_HOST}/headers`,
      method: "POST",
    },
    { manual: true }
  );

  const handleSettingChange = (key) => (value) => {
    setStatus(null);
    // useCallback((value) => {
    if (key == "countryCodes") {
      value = value.toString();
      setSelectedCountries(value);
    }
    // });
    setSetting({
      ...setting,
      [key]: value,
    });
    !contextualBar && setContextualBar(true);
  };
  useEffect(() => {
    setSetting("");
    setSelectedCountries("");
    setStatus(null);
  }, []);
  const handleSubmit = async () => {
    if (plan.name == "Premium") {
      setLoading(true);
      try {
        const resp = await saveSettings({ data: { header: setting } });
        setLoading(false);

        if (resp?.status === 200) {
          setContextualBar(false);
          setStatus(true);
          setSetting("");
          setSelectedCountries("");
        } else {
          setStatus(false);
        }
      } catch (error) {
        setStatus(false);
      }
    } else {
      setStatus("info");
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      {status == true && (
        <>
          <Banner status="success" title="Settings saved" onDismiss={() => {}}>
            <div
              dangerouslySetInnerHTML={{
                __html: "Headers submitted successfully - Our team will reach out to you soon on email.",
              }}
            />
          </Banner>

          <br />
        </>
      )}
      {status == false && (
        <>
          <Banner status="critical" title="Error" onDismiss={() => {}}>
            <div
              dangerouslySetInnerHTML={{
                __html: "something went wrong",
              }}
            />
          </Banner>

          <br />
        </>
      )}
      {status == "info" && (
        <>
          <Banner status="info" title="Upgrade" onDismiss={() => {}}>
            <TextStyle variation="subdued">
              Upgrade to the &nbsp;
              <Link onClick={() => setTab(7 + prepaidTabIncrement)}>
                <strong>Enterprise Plan</strong>
              </Link>
              &nbsp;to access advanced integration features and benefits.
            </TextStyle>
          </Banner>

          <br />
        </>
      )}
      <Layout>
        <Layout.Section>
          <Card sectioned title="Add Sender ID Details">
            <FormLayout>
              <FormLayout.Group>
                <Layout.Section>
                  <p style={{ marginLeft: "-20px", fontWeight: "bold" }}>
                    Destination Country
                  </p>
                  <small style={{ marginLeft: "-20px" }}>
                    Selected countries will show up in country code drop down to
                    customers.
                  </small>
                </Layout.Section>
                <Layout.Section>
                  <div>
                    {selectedCountries != "" && <Tag>{selectedCountries}</Tag>}

                    <Popover
                      active={popoverActive}
                      activator={activator}
                      onClose={togglePopoverActive}
                    >
                      <Scrollable shadow style={{ height: "300px" }} focusable>
                        <OptionList
                          title="Select Countries"
                          onChange={handleSettingChange("countryCodes")}
                          options={countries}
                          selected={
                            selectedCountries != "" &&
                            selectedCountries != undefined &&
                            selectedCountries != null
                              ? selectedCountries.split(",")
                              : []
                          }
                          //selected={[]}
                          allowMultiple
                        />
                      </Scrollable>
                    </Popover>
                  </div>

                  {/* </Card> */}
                </Layout.Section>
              </FormLayout.Group>
              <TextField
                label={<strong>Sender ID (Header)</strong>}
                value={setting.headerId}
                onChange={handleSettingChange("headerId")}
                placeholder="AlphaNumeric (3-14)"
              />
              <TextField
                label={<strong>DLT Entity/PE ID (For India)</strong>}
                value={setting.dltPrincipalEntityId}
                onChange={handleSettingChange("dltPrincipalEntityId")}
                placeholder="Enter DLT Registration/Entity ID"
                helpText="Please enter DLT Registration/Entity ID, not Header ID."
              />
            </FormLayout>
            <>
              {" "}
              {plan.name != "Premium" ? (
                <>
                  <br />
                  <TextStyle variation="subdued">
                    Upgrade to the &nbsp;
                    <Link onClick={() => setTab(7 + prepaidTabIncrement)}>
                      <strong>Enterprise Plan</strong>
                    </Link>
                    &nbsp;to access advanced integration features and benefits.
                  </TextStyle>
                  <br />
                  <div style={{ float: "right" }}>
                    <Button primary submit disabled>
                      Send for review
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ float: "right" }}>
                    <Button primary submit>
                      Send for review
                    </Button>
                  </div>
                </>
              )}
            </>

            <br />
            <br />
          </Card>
        </Layout.Section>
      </Layout>
      {contextualBar && (
        <ContextualSaveBar
          message="You have unsaved changes"
          saveAction={{
            content: "Save",
            onAction: handleSubmit,
            loading: apiLoading,
            disabled: false,
          }}
          discardAction={{
            content: "Discard",
            onAction: () => setContextualBar(false),
          }}
        />
      )}
    </Form>
  );
};

export default BrandNotificationTab;
