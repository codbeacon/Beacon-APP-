import React, { useState, useEffect, useContext } from "react";
import {
  Button,
  Link,
  Heading,
  TopBar,
  Modal,
  FormLayout,
} from "@shopify/polaris";
import BrandedWhatsappTab from "./BrandedWhatsappTab";
import { StoreContext } from "../../Context/Store";
import useApi from "../../Hooks/useApi";
const WhatsappTemplateList = () => {
  const [templates, setTemplates] = useState([]);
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

  const [{ data: templateData, plloading, plerror }, getTemplateList] = useApi(
    {
      url: `https://${process.env.APP_HOST}/settings/branded_whatsapp_templates/?shop_id=${shop.id}`,
      method: "GET",
    },
    { manual: true }
  );

  const loadTemplates = () => {
    getTemplateList()
      .then((resp) => {
        console.log("Loaded template Data", templateData);
      })
      .catch();
  };

  useEffect(() => {
    if (templateData == undefined) {
      loadTemplates();
    }
  }, [templateData]);

  useEffect(() => {
    // Fetch templates from database or API and set to state
    if (templateData?.data && Array.isArray(templateData.data)) {
      const formattedTemplates = templateData.data.map((template) => ({
        id: template.id,
        type: template.templateType,
        name: template.templateName,
        variables: template.variables,
        language: template.language,
      }));
      setTemplates(formattedTemplates);
      console.log(formattedTemplates);
      if (formattedTemplates.length === 6) {
        console.log("hide create template");
        setShowCreateButton(false);
      }
    }
  }, [templateData]);

  const [isEditing, setIsEditing] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const handleEditClick = (template) => {
    setSelectedTemplate(template);
    setIsEditing(true);
  };

  const styles = {
    container: {
      display: "flex",
      justifyContent: "flex-end",
    },
    table: {
      borderCollapse: "collapse",
      borderSpacing: 0,
      width: "100%",
      border: "1px solid #ddd",
    },
    th: {
      textAlign: "left",
      padding: 12,
      backgroundColor: "#f8f8f8",
      borderBottom: "1px solid #ddd",
    },
    td: {
      textAlign: "left",
      padding: 12,
    },
    evenTr: {
      backgroundColor: "#f2f2f2",
    },
    actions: {
      display: "flex",
    },
  };

  const [showTemplateTable, setShowTemplateTable] = useState(true);
  const [showBrandedTab, setShowBrandedTab] = useState(false);
  const [showCreateButton, setShowCreateButton] = useState(true);

  const handleCreateClick = () => {
    setShowTemplateTable(false);
    setIsEditing(false);
    setShowBrandedTab(true);
    setShowCreateButton(false);
  };
  const handleTemplateList = () => {
    setIsEditing(false);
    setShowCreateButton(true);
    setShowTemplateTable(true);
    setShowBrandedTab(false);
    loadTemplates();
  };

  return (
    <>
      <div style={styles.container}>
        <FormLayout.Group>
          {(!showTemplateTable || isEditing) && (
            <Button primary onClick={handleTemplateList}>
              Template List
            </Button>
          )}
          {showCreateButton && (
            <Button
              primary
              style={{ marginLeft: "10px" }}
              onClick={handleCreateClick}
            >
              Create Template
            </Button>
          )}
        </FormLayout.Group>
      </div>
      {isEditing && <BrandedWhatsappTab templateId={selectedTemplate} />}
      {!isEditing && showTemplateTable && (
        <>
          <Heading>Branded Whatsapp Templates</Heading>
          <table style={{ ...styles.table }}>
            <thead>
              <tr>
                <th style={{ ...styles.th }}>Type</th>
                <th style={{ ...styles.th }}>Name</th>
                <th style={{ ...styles.th }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {templates.map((template, index) => (
                <tr
                  key={template.id}
                  style={{ ...(index % 2 === 0 && styles.evenTr) }}
                >
                  <td style={{ ...styles.td }}>{template.type}</td>
                  <td style={{ ...styles.td }}>
                    <Link onClick={() => handleEditClick(template)}>
                      {template.name}
                    </Link>
                  </td>
                  <td style={{ ...styles.td }}>
                    <div style={{ ...styles.actions }}>
                      <Button onClick={() => handleEditClick(template)}>
                        Edit
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      {showBrandedTab && <BrandedWhatsappTab />}
    </>
  );
};

export default WhatsappTemplateList;
