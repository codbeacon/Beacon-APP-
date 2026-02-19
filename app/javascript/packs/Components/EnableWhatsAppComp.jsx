import React, { useState, useContext, useCallback } from "react";
import { Button, Toast } from "@shopify/polaris";
import { StoreContext } from "../Context/Store";
import useApi from "../Hooks/useApi";
import I18n from "../i18n-lang";

const EnableWhatsAppComp = () => {
  const {
    setting: [setting, setSetting],
  } = useContext(StoreContext);

  const APPROVAL_SENT_TEXT = I18n.t("admin.whatsapp_approval_request_sent");
  const APPROVAL_SENT_FAILURE_TEXT = I18n.t(
    "admin.whatsapp_approval_request_sent_failure"
  );

  const [whatsappApprovalNote] = useState(
    "Click the below button for WhatsApp Approval"
  );

  const [whatsappRequestToastMarkup, setWhatsappRequestToastMarkup] =
    useState(false);
  const [toastContent, setToastContent] = useState("");
  const toggleSendWhatsappReqActive = useCallback(
    () => setWhatsappRequestToastMarkup((active) => !active),
    []
  );
  const sendWhatsappRequestToastMarkup = whatsappRequestToastMarkup ? (
    <Toast content={toastContent} onDismiss={toggleSendWhatsappReqActive} />
  ) : null;

  const [{ data, loading: sendingWhatsappRequest }, sendWhatsappRequest] =
    useApi(
      {
        url: "/settings/send_whatsapp_approval_request",
        method: "post",
      },
      { manual: true }
    );

  const requestWhatsAppApproval = () => {
    sendWhatsappRequest()
      .then((resp) => {
        if (resp.status === 200) {
          setWhatsappRequestToastMarkup(true);
          setToastContent(APPROVAL_SENT_TEXT);
          setSetting(resp.data.setting);
        } else {
          setWhatsappRequestToastMarkup(true);
          setToastContent(APPROVAL_SENT_FAILURE_TEXT);
        }
      })
      .catch((error) => {
        setWhatsappRequestToastMarkup(true);
        setToastContent(APPROVAL_SENT_FAILURE_TEXT);
      });
  };

  const getApprovalText = () => {
    if (setting.whatsappApprovalStatus === "approved") {
      if (
        setting.whatsappApprovalNotes === "Whatsapp approval request sent" ||
        !setting.whatsappApprovalNotes
      ) {
        return "Request approved";
      }
      return setting.whatsappApprovalNotes;
    }
    if (setting.whatsappApprovalStatus === "rejected") {
      if (setting.whatsappApprovalNotes === "Whatsapp approval request sent") {
        return "Request rejected";
      }
      return setting.whatsappApprovalNotes || "Request rejected";
    }
    if (setting.whatsappApprovalStatus === "requested") {
      if (setting.whatsappApprovalNotes !== "Whatsapp approval request sent") {
        return "Whatsapp approval request sent";
      }
      return setting.whatsappApprovalNotes || "Approval requested";
    }
    return whatsappApprovalNote;
  };

  return (
    <>
      {sendWhatsappRequestToastMarkup}
      <div style={{ textAlign: "center", lineHeight: "35px" }}>
        {setting.whatsappApprovalStatus != "approved" && (
          <>
            <div style={{ marginBottom: 12 }}>{getApprovalText()}</div>
            <Button
              primary
              disabled={
                setting.whatsappApprovalStatus === "approved" ||
                setting.whatsappApprovalStatus === "requested" ||
                setting.whatsappApprovalStatus == "rejected"
              }
              onClick={requestWhatsAppApproval}
              loading={sendingWhatsappRequest}
            >
              Send WhatsApp Approval Request
            </Button>
          </>
        )}

        <div style={{ marginTop: 10 }}>
          {setting.whatsappApprovalStatus == "send_request" && (
            <div>
              <span>The approval takes around 24-48 business hours</span>
              <br />
              <span className="">
                Once approved you will be able to enable Whatsapp messages from
                CODBeacon official whatsapp account.
              </span>
              <br />
            </div>
          )}

          {setting.whatsappApprovalStatus == "requested" && (
            <div>
              <span>Approval Request Sent</span>
              <br />
              <span className="">
                Once approved you will be able to enable Whatsapp messages from
                CODBeacon official whatsapp account.
              </span>
              <br />
            </div>
          )}

          {setting.whatsappApprovalStatus == "rejected" && (
            <div>
              <span>
                Your request could not be approved at this time, this generally
                happens for new or password restricted or stores that do not
                have contact information.
              </span>
              <br />
              <span className="">
                Once you make updates to your store you can reach for manual
                re-review to us codbeacon@gmail.com or chat with us.
              </span>
              <br />
            </div>
          )}
          {setting.whatsappApprovalStatus == "approved" && (
            <div>
              <span>
                Congratulations your Whatsapp account with CODBeacon is approved,
                You can now enable Whatsapp features.
              </span>
              <br />
            </div>
          )}
          {setting.whatsappApprovalStatus != "approved" && (
            <span style={{ textAlign: "center", marginTop: "2rem" }}>
              <Button
                external
                onClick={() => window.$crisp.push(["do", "chat:open"])}
              >
                Have Queries? Chat with us
              </Button>
            </span>
          )}
        </div>
      </div>
    </>
  );
};

export default EnableWhatsAppComp;
