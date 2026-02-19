import React, { useContext, useState, useEffect, useCallback } from "react";
import useApi from "../Hooks/useApi";
import { StoreContext } from "../Context/Store";
import {
  IndexTable,
  Card,
  TextStyle,
  Thumbnail,
  SkeletonThumbnail,
  useIndexResourceState,
  Spinner,
  Toast,
  ProgressBar,
  Link,
  Heading,
  Filters,
  Badge,
  Button,
  EmptySearchResult,
  Icon,
  Tooltip,
  Pagination,
  Stack,
  Label,
  Select,
} from "@shopify/polaris";
import { OutgoingMajor, RefreshMajor } from "@shopify/polaris-icons";
import { useDebounce } from "use-debounce";
import I18n from "../i18n-lang";
import { DateTime } from "luxon";
import useAxios from "axios-hooks";

const LogRow = ({
  shop,
  log,
  index,
  onPaymentLinkSent,
  setting,
  refetchLogs,
}) => {
  const sms = log.twilioLogs;
  const errorSms = log.twilioLogs.filter((log) => log.status !== "SUCCESS");
  const errorStatus = errorSms.map((m) => m.status).join("\n");
  const ivr = log.twilioLogs.filter((log) => log.verType === "IVR");
  const badgeProgress =
    log.status === "COD-Verified" ? "complete" : "incomplete";
  const badgeStatus = log.status === "COD-Verified" ? "success" : "warning";
  const maxRetries = setting.maxRetries == undefined ? 3 : setting.maxRetries;
  const onLinkClick = (log) => () => {
    window.open(
      `https://${shop.shopify_domain}/admin/orders/${log.orderId}`,
      "_blank"
    );
  };

  const [confirmToast, setConfirmToast] = useState(false);
  const toggleConfirmActive = useCallback(
    () => setConfirmToast((confirmToast) => !confirmToast),
    []
  );
  const confirmToastMarkup = confirmToast ? (
    <Toast
      content={
        "Order successfully marked confirmed - Refresh the data by using refresh button in the top."
      }
      onDismiss={toggleConfirmActive}
    />
  ) : null;

  const [resendToast, setResendToast] = useState(false);
  const toggleResendctive = useCallback(
    () => setResendToast((resendToast) => !resendToast),
    []
  );
  const resendToastMarkup = resendToast ? (
    <Toast
      content={"SMS successfully sent to customer."}
      onDismiss={toggleResendctive}
    />
  ) : null;

  const orderId = `${log.orderId}`;

  const onOrderConfirm = () => {
    onConfirm()
      .then((resp) => {
        if (resp.status === 200) {
          setConfirmToast(true);
          refetchLogs();
        } else {
          setError(true);
        }
      })
      .catch((e) => setError(true));
  };

  const [{ loading: confirmLoading }, onConfirm] = useAxios(
    {
      url: `https://${process.env.APP_HOST}/order_confirmations/confirm_order_manually`,
      method: "POST",
      data: {
        orderId,
      },
    },
    { manual: true }
  );

  const onOrderResend = () => {
    onResend()
      .then((resp) => {
        if (resp.status === 200) {
          setResendToast(true);
          refetchLogs();
        } else {
          setError(true);
        }
      })
      .catch((e) => setError(true));
  };

  const [{ loading: resendLoading }, onResend] = useAxios(
    {
      url: `https://${process.env.APP_HOST}/order_confirmations/resend_message`,
      method: "POST",
      data: {
        orderId,
      },
    },
    { manual: true }
  );

  return (
    <>
      {confirmToastMarkup}
      {resendToastMarkup}
      <IndexTable.Row id={log.id} key={log.id} position={index}>
        <IndexTable.Cell>
          <div onClick={onLinkClick(log)}>
            <Link
              monochrome
              external
              url={`https://${shop.shopify_domain}/admin/orders/${log.orderId}`}
            >
              {log.orderNumber}
            </Link>
          </div>
        </IndexTable.Cell>
        <IndexTable.Cell>
          {DateTime.fromISO(log.createdAt).toFormat("MMM dd, h:mm a")}
        </IndexTable.Cell>
        <IndexTable.Cell>{log.customerName}</IndexTable.Cell>
        <IndexTable.Cell>{log.orderAmount}</IndexTable.Cell>
        <IndexTable.Cell>
          {
            // billedSms.length > 0 ? (
            <Tooltip
              content={
                sms.length +
                " messages tried - " +
                errorSms.length +
                " failed. May include confirmation & fulfilment messages if enabled."
              }
            >
              <Badge progress="complete" status="success">
                {sms.length + " messages"}
              </Badge>
            </Tooltip>
            // ) : <Badge progress="complete" status='info'>{I18n.t('admin.x_success_sms', {count: sms.length})}</Badge>
          }
          {errorSms.length > 0 && (
            <Tooltip content={errorStatus}>
              <Badge progress="partiallyComplete" status="critical">
                {errorSms.length + " failed"}
              </Badge>
            </Tooltip>
          )}
        </IndexTable.Cell>
        <IndexTable.Cell>
          {log.status !== "COD-Prepaid" && (
            <Badge>
              {log.status === "COD-Verified" && "✅ COD-Verified"}
              {log.status === "Pending" && "⚠ COD-Pending"}
              {log.status === "COD-Auto-Cancelled" && "❌ COD-Auto-Cancelled"}
              {log.status === "COD-Manual-Verified" && "✅ COD-Manual-Verified"}
              {log.status === "COD-Fee-Applied" && "✅ COD-Fee-Applied"}
              {log.status === "COD-Auto-Deleted" && "❌ COD-Auto-Deleted"}
              {log.status === "COD-SKIP-CANCELLATION" &&
                "⛔ COD-Skip-Cancellation"}
              {log.status === "COD-SKIP-VERIFICATION" &&
                "⛔ COD-Skip-Veification"}
            </Badge>
          )}
          {log.status === "COD-Prepaid" && (
            <Badge>
              <div
                dangerouslySetInnerHTML={{
                  __html: "<span style='color:red'>&#9829;</span> COD-Prepaid",
                }}
              />
            </Badge>
          )}
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Tooltip content="You can manually confirm order for non confirmed orders. Orders confirmed here wont get auto cancelled.">
            <Button
              disabled={log.status !== "Pending"}
              onClick={onOrderConfirm}
            >
              Confirm Order
            </Button>
          </Tooltip>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Tooltip content="Send message with confirmation link to user to verify. (1 message per minute allowed to avoid spam)">
            <Button
              disabled={
                log.status !== "Pending" ||
                sms.length - errorSms.length >= maxRetries
              }
              onClick={onOrderResend}
            >
              Resend Verification Message
            </Button>
          </Tooltip>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Label>
            {log.status === "COD-SKIP-VERIFICATION"
              ? "Order country not enabled or draft order"
              : ""}
          </Label>
          <Label>
            {log.isMaxTried == true ? "Customer tried maximum retries." : ""}
          </Label>
          <Label>
            {log.isRetried == true && log.status === "COD-Verified"
              ? "Verification done through retry SMS."
              : ""}
          </Label>
          <Label>
            {log.codFee > 0.0
              ? "COD Fees applied " + log.codFee + " " + shop.currency
              : ""}
          </Label>
        </IndexTable.Cell>
        <IndexTable.Cell>
          {/* <PrepayModal log={log} onSuccess={onPaymentLinkSent} /> */}
        </IndexTable.Cell>
      </IndexTable.Row>
    </>
  );
};

const resourceName = {
  singular: I18n.t("admin.log"),
  plural: I18n.t("admin.logs"),
};

const Logs = () => {
  const {
    plan: [plan, setPlan],
    shop: [shop, setShop],
    setting: [setting, setSetting],
    tab: [tab, setTab],
    isPrepaidEnabled,
  } = useContext(StoreContext);

  const prepaidTabIncrement = isPrepaidEnabled ? 1 : 0;

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [days, setDays] = useState("30");
  const [debouncedQuery] = useDebounce(query, 1000);

  const daysOptions = [
    { label: "1 day", value: "1" },
    { label: "7 days", value: "7" },
    { label: "15 days", value: "15" },
    { label: "28 days", value: "28" },
    { label: "29 days", value: "29" },
    { label: "30 days", value: "30" },
    { label: "60 days", value: "60" },
    { label: "90 days", value: "90" },
  ];

  const onSearch = (query) => {
    setPage(1);
    setQuery(query);
    setDays(days);
  };

  const onDaysChange = (days) => {
    setPage(1);
    setQuery(query);
    setDays(days);
  };

  const [{ data: apiData, loading: logsLoading, error }, refetchLogs] = useApi({
    url: "/twilio_logs",
    params: {
      query: debouncedQuery,
      page,
      days,
    },
  });

  const [{ data, loading: exportingCsv }, exportCsv] = useApi(
    {
      url: "/settings/export",
      method: "post",
    },
    { manual: true }
  );
  const logs = apiData?.data || [];
  const { selectedResources, allResourcesSelected } =
    useIndexResourceState(logs);

  const handleSelectionChange = (e, y, id) => {
    // const log = logs.find(log => log.id === id)
  };

  const [active, setActive] = useState(false);
  const toggleActive = useCallback(() => setActive((active) => !active), []);
  const toastMarkup = active ? (
    <Toast content={I18n.t("admin.message_sent")} onDismiss={toggleActive} />
  ) : null;

  const [exportToast, setExportToast] = useState(false);
  const toggleExportActive = useCallback(
    () => setExportToast((active) => !active),
    []
  );
  const exportToastMarkup = exportToast ? (
    <Toast
      content={I18n.t("admin.emailed_orders")}
      onDismiss={toggleExportActive}
    />
  ) : null;

  const onPaymentLinkSent = () => {
    refetchLogs();
    toggleActive();
  };

  const onExportCsv = () => {
    exportCsv().then((resp) => {
      if (resp.status === 200) {
        setExportToast(true);
      }
    });
  };

  return (
    <>
      {toastMarkup}
      {exportToastMarkup}
      <Card>
        <Card.Section>
          {apiData && (
            <>
              <Stack alignment="center">
                {/* <Icon
        source={FinancesMinor}
        color="highlight"
      /> */}
                <Badge>
                  <b>
                    COD fee Revenue: {apiData?.codFeesTotal} {shop.currency}
                  </b>
                </Badge>
                <Badge>
                  <b>
                    Shipping cost Saved: {apiData?.shippingCostTotal}{" "}
                    {shop.currency == "INR" ? "INR" : "USD"}
                  </b>
                </Badge>
                <Badge>
                  <Link
                    onClick={() => {
                      setTab(6 + prepaidTabIncrement);
                      0;
                    }}
                  >
                    <strong>Message Logs</strong>
                  </Link>
                </Badge>
              </Stack>
              <br />
              <Stack distribution="fill">
                <Stack.Item fill>
                  <b>{I18n.t("admin.order_stats")}</b>
                </Stack.Item>
                <Badge status="info" progress="complete">
                  {I18n.t("admin.x_total_orders", { count: apiData?.total })}
                </Badge>
                <Badge>
                  ✅{" "}
                  {I18n.t("admin.x_verified_orders", {
                    count: apiData?.verified,
                  })}
                </Badge>
                <Badge>✅ COD-Manual-Verified {apiData?.manual}</Badge>
                <Badge>
                  ⚠{" "}
                  {I18n.t("admin.x_pending_orders", {
                    count: apiData?.pending,
                  })}
                </Badge>
                <Badge>
                  <div
                    dangerouslySetInnerHTML={{
                      __html:
                        "<span style='color:red'>&#9829;</span> " +
                        I18n.t("admin.x_prepaid_orders", {
                          count: apiData?.prepaid,
                        }),
                    }}
                  />
                </Badge>
                <Badge>
                  ❌{" "}
                  {I18n.t("admin.x_cancelled_orders", {
                    count: apiData?.cancelled,
                  })}
                </Badge>
              </Stack>
            </>
          )}
        </Card.Section>
        <div style={{ padding: "16px", display: "flex" }}>
          <div style={{ flex: 1 }}>
            <Filters
              queryPlaceholder={
                "Search with status, customer name or order number"
              }
              queryValue={query}
              filters={[]}
              appliedFilters={[]}
              onQueryChange={(val) => onSearch(val)}
              onQueryClear={() => onSearch("")}
              onClearAll={() => onSearch("")}
            />
          </div>
          <div style={{ marginLeft: 10 }}>
            <Select
              labelInline
              label="Since last"
              options={daysOptions}
              value={days}
              onChange={onDaysChange}
            />
          </div>
          <div style={{ marginLeft: 10 }}>
            <Button
              disabled={logsLoading}
              icon={RefreshMajor}
              onClick={refetchLogs}
            >
              {I18n.t("admin.refresh")}
            </Button>
          </div>
          <div style={{ marginLeft: 10 }}>
            <Button
              icon={OutgoingMajor}
              disabled={exportingCsv}
              loading={exportingCsv}
              onClick={onExportCsv}
            >
              {I18n.t("admin.export")}
            </Button>
          </div>
        </div>
        <IndexTable
          selectable={false}
          resourceName={resourceName}
          itemCount={logs?.length || 0}
          selectedItemsCount={
            allResourcesSelected
              ? I18n.t("admin.all")
              : selectedResources.length
          }
          loading={logsLoading}
          onSelectionChange={handleSelectionChange}
          emptyState={
            <EmptySearchResult
              title={I18n.t("admin.no_resource_found", {
                resource: resourceName.plural,
              })}
              description={
                query
                  ? I18n.t("admin.no_logs_yet")
                  : I18n.t("admin.try_changing_search")
              }
              withIllustration
            />
          }
          headings={[
            { title: I18n.t("admin.order") },
            { title: I18n.t("admin.date") },
            { title: I18n.t("admin.customer") },
            { title: I18n.t("admin.total") },
            { title: I18n.t("admin.network") },
            { title: I18n.t("admin.status") },
            { title: "Confirm Order" },
            { title: "Resend Message" },
            { title: "Additional Info" },
          ]}
        >
          {logs?.map((log, index) => {
            return (
              <LogRow
                shop={shop}
                key={log.id}
                log={log}
                index={index}
                onPaymentLinkSent={onPaymentLinkSent}
                setting={setting}
                refetchLogs={refetchLogs}
              />
            );
          })}
        </IndexTable>
        {logs?.length > 0 && (
          <div style={{ paddingTop: 15, paddingBottom: 27 }}>
            <Stack distribution="center" alignment="center">
              <Pagination
                hasPrevious={apiData?.pagy?.page > 1}
                previousKeys={[74]}
                previousTooltip={I18n.t("admin.prev")}
                onPrevious={() => {
                  setPage((p) => p - 1);
                }}
                hasNext={apiData?.pagy?.page < apiData?.pagy?.last}
                nextKeys={[75]}
                nextTooltip={I18n.t("admin.next")}
                onNext={() => {
                  setPage((p) => p + 1);
                }}
              />
            </Stack>
          </div>
        )}
      </Card>
    </>
  );
};

export default Logs;
