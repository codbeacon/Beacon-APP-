import { Page, Card, DataTable, Badge, Button } from "@shopify/polaris";
import React, { useState, useEffect } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { MdContentCopy } from "react-icons/md";
import { MdOutlineTextsms } from "react-icons/md";
import { SlRefresh } from "react-icons/sl";
import CommonModal from "../CommonModal"; // Import the modal component
import { FaRegEdit } from "react-icons/fa";
import { RiDeleteBinLine } from "react-icons/ri";

import CreateTemplateForm from "./Modals/createTemplateModal";
function SMSTemplateManagementTab() {
  const rows = [
    [
      <>
        template name <br /> <Badge status="success">Active</Badge>
      </>,
      "content content content content",
      <>
        jdsfgjshkghdskfgh9w84yrt9834u0824u
        <Button
          plain
          icon={MdContentCopy}
          onClick={() =>
            navigator.clipboard.writeText("jdsfgjshkghdskfgh9w84yrt9834u0824u")
          }
        ></Button>
      </>,
      <>
        <FaRegEdit /> &nbsp; <RiDeleteBinLine />
      </>,
    ],
    [
      <>
        template name <br /> <Badge status="attention">Pending</Badge>
      </>,
      "content content content content",
      <>
        abcdwertyuiosdfghjdxcvbnfghj
        <Button
          // loading
          plain
          icon={MdContentCopy}
          onClick={() =>
            navigator.clipboard.writeText("abcdwertyuiosdfghjdxcvbnfghj")
          }
        ></Button>
      </>,
      <>
        <FaRegEdit /> &nbsp; <RiDeleteBinLine />
      </>,
    ],
  ];
  const [modalActive, setModalActive] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [modalContent, setModalContent] = useState({
    title: "",
    primaryActionContent: "",
    primaryAction: () => {},
    secondaryActionContent: "Cancel",
    children: null,
  });

  useEffect(() => {
    const openModal = () => {
      switch (modalType) {
        case "sms_schedule":
          handleOpenSMSModal();
          break;
        // Add more cases for other modal types as needed
        default:
          // Handle default case or do nothing
          break;
      }
    };

    if (modalActive) {
      openModal();
    }
  }, [modalActive, modalType]);

  const handleOpenSMSModal = () => {
    const content = (
      // <Card sectioned title="Select Time Preference for SMS"></Card>
      <CreateTemplateForm />
    );
    setModalContent({
      title: "Create Template",
      primaryActionContent: "Close",
      primaryAction: () => setModalActive(false),
      children: content,
    });
    setModalType("sms_schedule");
    setModalActive(true);
  };
  return (
    <Page
      title="SMS Template Management"
      primaryAction={{
        content: "+ Create Template",
        onAction: () => handleOpenSMSModal(),
      }}
      secondaryActions={[
        {
          content: <SlRefresh />,
          onAction: () => console.log("Refresh clicked"),
        },
      ]}
    >
      <Card>
        <DataTable
          columnContentTypes={["text", "text", "text", "text"]}
          headings={[
            <strong>Template</strong>,
            <strong>Content</strong>,
            <strong>Template ID</strong>,
            <strong>Action</strong>,
          ]}
          rows={rows}
        />
      </Card>
      <CommonModal
        open={modalActive}
        onClose={() => setModalActive(false)}
        title={modalContent.title}
        primaryActionContent={modalContent.primaryActionContent}
        primaryAction={modalContent.primaryAction}
      >
        {modalContent.children}
      </CommonModal>
    </Page>
  );
}

export default SMSTemplateManagementTab;
