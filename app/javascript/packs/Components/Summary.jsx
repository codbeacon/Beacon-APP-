import React, { useState, useContext, useCallback } from "react";
import { StoreContext } from "../Context/Store";
import { useDebounce } from "use-debounce";
import {
  Layout,
  Button,
  FormLayout,
  Badge,
  Icon,
  Card,
  DisplayText,
  Toast,
  InlineError,
  TextStyle,
  Link,
  ChoiceList,
  RangeSlider,
  Tooltip,
  CalloutCard,
  Page,
  Stack,
  Banner,
} from "@shopify/polaris";
import { Redirect } from "@shopify/app-bridge/actions";
import I18n from "../i18n-lang";
import Api from "../Services/Api";
import useApi from "../Hooks/useApi";
import {
  CircleTickOutlineMinor,
  MobileAcceptMajor,
  ConnectMinor,
  AnalyticsMajor,
  EditMinor,
} from "@shopify/polaris-icons";

import "../../../assets/stylesheets/summary.css";

const Summary = () => {
  const {
    shop: [shop, setShop],
    plan: [plan, setPlan],
    setting: [setting, setSetting],
    tab: [tab, setTab],
    isPrepaidEnabled,
  } = useContext(StoreContext);

  const prepaidTabIncrement = isPrepaidEnabled ? 1 : 0;

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [debouncedQuery] = useDebounce(query, 1000);

  const [{ data: apiData, loading: logsLoading, error }, refetchLogs] = useApi({
    url: "/twilio_logs",
    params: {
      query: debouncedQuery,
      page,
    },
  });

  const logs = apiData?.data || [];

  const itemStyle = {
    flex: "0 0 20%", // 20% width for 5 items in a row
    boxSizing: "border-box",
    padding: "10px",
  };

  const containerStyle = {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
  };

  const cardStyle = {
    height: "200px !important", // Fixed height for all cards
    width: "200px !important",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px",
  };

  const statusStyle = (enabled) => ({
    color: enabled ? "green" : "red",
    fontSize: "12px",
    fontWeight: "bold",
  });

  const pTextStyle = {
    textAlign: "left",
    fontSize: "14px",
    fontWeight: "bold",
  };
  const bottomRightStyle = {
    float: "right",
  };
  const cardSectionStyle = {
    padding: "16px", // Equal padding for all sections
  };

  const cardStyleNew = {
    paddingRight: "4%", // Padding on the right side of the Card
    paddingBottom: "4%",
  };

  return (
    <FormLayout.Group spacing="loose">
      <Layout.Section>
        <div
          style={{
            width: "calc(100% - 10px)",
            marginRight: "20px",
            float: "left",
          }}
        >
          {setting.locked && shop.charge_id && (
            <>
              <Banner
                status="critical"
                title={
                  setting.locked
                    ? "Account Locked - Capped amount exceeded threshold for this month"
                    : "Account locked - account will be unlocked once we receive first payment."
                }
              >
                <div
                  dangerouslySetInnerHTML={{
                    __html: setting.locked
                      ? 'Capped amount exceeded for this month, please increase your capped amount  <a href="https://' +
                        shop.shopify_domain +
                        '/admin/settings/billing/subscriptions" target="_blank">here</a> <br/> Click on ... against cod king <br/> View spending limit and increase capped amount. Once done please email to us codbeacon@gmail.com or chat with us to unlock'
                      : I18n.t("admin.react_out_locked_desc"),
                  }}
                />
              </Banner>
              <br />
            </>
          )}
          <Card>
            <FormLayout.Group>
            <Card.Section>
  <TextStyle variation="strong">
    <b>App Feature Summary</b> 
  </TextStyle>
</Card.Section>

{/* <Card.Section>
  <p>
    <span style={{ fontWeight: 'bold' }}>Your Current Plan:</span>
    <span style={{ marginLeft: '0.5rem' }}>
      {`${plan.name}`}
    </span>
  </p>

  {plan.name === 'Free' && (
    <>
      <hr style={{ marginTop: '1.5rem' }} />

      <p style={{ marginTop: '1.5rem' }}>
        <Link
          onClick={() => {
            setTab(7 + prepaidTabIncrement);
            scrollToTop();
          }}
          style={{
            color: '#1a73e8',
            fontWeight: 'bold',
            fontSize: '14px',
            textDecoration: 'none',
            marginRight: '1rem'
          }}
        >
          Upgrade Plan
        </Link>

        <span style={{ fontSize: '14px', color: '#5f6368' }}>
          {" Pro Tip: A paid plan offers lower "}
          <a href="https://cod.birdchime.com/pricing" target="_blank" style={{ color: '#1a73e8' }}>
            message costs
          </a>{' '}
          and many other benefits.
        </span>
      </p>
    </>
  )}
</Card.Section> */}
            </FormLayout.Group>
            <div style={containerStyle}>
              <div style={itemStyle}>
                <Card sectioned style={cardStyle}>
                  <TextStyle variation="subdued" size="small">
                    <p style={pTextStyle}> OTP Verification </p>
                    <span
                      style={statusStyle(
                        setting.sms === true ||
                          setting.enablePreOrderOtp === true
                      )}
                    >
                      {setting.sms === true ||
                      setting.enablePreOrderOtp === true
                        ? "Enabled"
                        : "Disabled"}
                    </span>
                  </TextStyle>
                  <div style={bottomRightStyle}>
                    <Link onClick={() => setTab(1)}>
                      <Icon source={EditMinor} />
                    </Link>
                  </div>
                </Card>
              </div>

              <div style={itemStyle}>
                <Card sectioned style={cardStyle}>
                  <TextStyle variation="subdued" size="small">
                    <p style={pTextStyle}>COD Fees</p>
                    <span
                      style={statusStyle(
                        setting.codFeeEnabled === true ||
                          setting.enableShippingCodFees === true
                      )}
                    >
                      {setting.codFeeEnabled === true ||
                      setting.enableShippingCodFees === true
                        ? "Enabled"
                        : "Disabled"}
                    </span>
                  </TextStyle>

                  <div style={bottomRightStyle}>
                    <Link onClick={() => setTab(4 + prepaidTabIncrement)}>
                      <Icon source={EditMinor} />
                    </Link>
                  </div>
                </Card>
              </div>

              <div style={itemStyle}>
                <Card sectioned style={cardStyle}>
                  <TextStyle variation="subdued" size="small">
                    <p style={pTextStyle}>Abandoned Cart </p>
                    <span
                      style={statusStyle(
                        setting.abandonedCartEnabled === true ||
                          setting.acWhatsapp === true
                      )}
                    >
                      {setting.abandonedCartEnabled === true ||
                      setting.acWhatsapp === true
                        ? "Enabled"
                        : "Disabled"}
                    </span>
                  </TextStyle>

                  <div style={bottomRightStyle}>
                    <Link onClick={() => setTab(2 )}>
                      <Icon source={EditMinor} />
                    </Link>
                  </div>
                </Card>
              </div>

              <div style={itemStyle}>
                <Card sectioned style={cardStyle}>
                  <TextStyle variation="subdued" size="small">
                    <p style={pTextStyle}>Confirmation Message</p>
                    <span
                      style={statusStyle(
                        setting.confirmationSmsEnabled === true ||
                          setting.confirmationWhatsapp === true
                      )}
                    >
                      {setting.confirmationSmsEnabled === true ||
                      setting.confirmationWhatsapp === true
                        ? "Enabled"
                        : "Disabled"}
                    </span>
                  </TextStyle>

                  <div style={bottomRightStyle}>
                    <Link onClick={() => setTab(2 )}>
                      <Icon source={EditMinor} />
                    </Link>
                  </div>
                </Card>
              </div>

              <div style={itemStyle}>
                <Card sectioned style={cardStyle}>
                  <TextStyle variation="subdued" size="small">
                    <p style={pTextStyle}>Fulfilment Message</p>
                    <span
                      style={statusStyle(
                        setting.enableFulfilmentMessage === true ||
                          setting.fulfilmentWhatsapp === true
                      )}
                    >
                      {setting.enableFulfilmentMessage === true ||
                      setting.fulfilmentWhatsapp === true
                        ? "Enabled"
                        : "Disabled"}
                    </span>
                  </TextStyle>

                  <div style={bottomRightStyle}>
                    <Link onClick={() => setTab(2 )}>
                      <Icon source={EditMinor} />
                    </Link>
                  </div>
                </Card>
              </div>
            </div>
          </Card>
          <br />
        </div>
        <br />
        <div
          style={{
            width: "calc(66.66% - 10px)",
            marginRight: "20px",
            float: "left",
          }}
        >
          <FormLayout.Group spacing="loose">
<Layout.Section>
<Card>
<Card.Section>
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
<h3 style={{ margin: 0 }}>
<b>Usage Statistics</b>

</h3>
<Link
onClick={() => {
setTab(5 + prepaidTabIncrement);
0;
}}
style={{ marginLeft: 'auto' }}
>
View Orders
</Link>
</div>
</Card.Section>

<Card.Section>
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <span>Total COD Orders:</span>
    <span style={{ fontWeight: 'bold' }}>{apiData?.total}</span>
  </div>
</Card.Section>

<Card.Section>
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <span>OTP Verified Orders:</span>
    <span style={{ fontWeight: 'bold' }}>{apiData?.verified}</span>
  </div>
</Card.Section>

<Card.Section>
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <span>OTP Unverified Orders:</span>
    <span style={{ fontWeight: 'bold' }}>{apiData?.pending}</span>
  </div>
</Card.Section>

<Card.Section>
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <span>Checkouts Recovered:</span>
    <span style={{ fontWeight: 'bold' }}>{apiData?.abandonedRecovered}</span>
  </div>
</Card.Section>

<Card.Section>
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <span>$ Revenue Earned:</span>
    <span style={{ fontWeight: 'bold' }}>{apiData?.abandonedTotal}{shop.currency}</span>
  </div>
</Card.Section>
</Card> </Layout.Section>


<Layout.Section>
<Card>
<Card.Section>
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
<h3 style={{ margin: 0 }}>
<b>Message Summary</b>
</h3>
<Link
onClick={() => {
setTab(6 + prepaidTabIncrement);
}}
style={{ marginLeft: 'auto' }}
>
View Message Logs
</Link>
</div>
</Card.Section>



<Card.Section>
{apiData && (
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
<span>Total Successful Messages:</span>
<span style={{ fontWeight: 'bold' }}>{apiData?.totalMessageCount}</span>
</div>
)}
</Card.Section>
<Card.Section>
{apiData && (
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
<span>Confirmation Successful SMS:</span>
<span style={{ fontWeight: 'bold' }}>{apiData?.confirmationSmsCount}</span>
</div>
)}
</Card.Section>
<Card.Section>
{apiData && (
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
<span>Fulfilment Successful SMS:</span>
<span style={{ fontWeight: 'bold' }}>{apiData?.fulfilmentSmsCount}</span>
</div>
)}
</Card.Section>
<Card.Section>
{apiData && (
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
<span>OTP & Other SMS:</span>
<span style={{ fontWeight: 'bold' }}>{apiData?.otherSms}</span>
</div>
)}
</Card.Section>
<Card.Section>
{apiData && (
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
<span>Abandoned Cart Successful SMS:</span>
<span style={{ fontWeight: 'bold' }}>{apiData?.acCountSms}</span>
</div>
)}
</Card.Section>
<Card.Section>
{apiData && (
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
<span>Abandoned Cart Successful WhatsApp:</span>
<span style={{ fontWeight: 'bold' }}>{apiData?.acCountWhatsapp}</span>
</div>
)}
</Card.Section>
<Card.Section>
{apiData && (
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
<span>Total Successful WhatsApp (All types):</span>
<span style={{ fontWeight: 'bold' }}>{apiData?.whatsappMessages}</span>
</div>
)}
</Card.Section>


</Card>

<style jsx>{` .card-section-wrapper :global(.Polaris-Card__Section) { padding-top: 0; padding-bottom: 0.5rem; } `}</style>
</Layout.Section>
          </FormLayout.Group>
          <br />
        </div>
        <div style={{ width: "calc(33.33% - 10px)", float: "left" }}>
          {/* <Card>
            <TextStyle variation="strong">
              <u>Learn What is Abandoned Checkouts and how to enable</u>
            </TextStyle>
            <br />
            <iframe
              width="90%"
              height="150"
              src="https://www.youtube.com/embed/OIYtQF4ZRHQ"
            />
          </Card> */}

          {/* <Card>
            <TextStyle variation="strong">
              <u>Learn How to Setup COD Fees - 1 Min Video</u>
            </TextStyle>
            <br />
            <iframe
              width="90%"
              height="150"
              src="https://www.youtube.com/embed/I22U3fj6vKo"
            />
          </Card> */}
        </div>
      </Layout.Section>
    </FormLayout.Group>
  );
};

export default Summary;
