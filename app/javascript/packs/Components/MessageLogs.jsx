import React, { useContext, useState, useEffect, useCallback } from 'react'
import useApi from '../Hooks/useApi'
import { StoreContext } from '../Context/Store'
import {
  IndexTable, Card, TextStyle, Thumbnail, SkeletonThumbnail,
  useIndexResourceState, Spinner, Toast, ProgressBar, Link,
  Heading, Filters, Badge, Button, EmptySearchResult, Icon, Tooltip, Pagination, Stack, Label,Select
} from '@shopify/polaris'
import {
  OutgoingMajor, RefreshMajor
} from '@shopify/polaris-icons';
import { useDebounce } from 'use-debounce';
import I18n from '../i18n-lang'
import { DateTime } from 'luxon'
import useAxios from 'axios-hooks';

const LogRow = ({log, index, type}) => {
  return (
    <>
      <IndexTable.Row
        id={log.id}
        key={log.id}
        position={index}
      >
        {type == 'all' || type == 'conf_sms' || type == 'fulfill_sms' || type == 'otp' ?
          <IndexTable.Cell>
            {log?.orderId}
          </IndexTable.Cell>
          :
          ''
        }
        <IndexTable.Cell>
          {DateTime.fromISO(log.createdAt).toFormat('MMM dd, h:mm a')}
        </IndexTable.Cell>
        <IndexTable.Cell>
          {log.customerNumber}
        </IndexTable.Cell>
        <IndexTable.Cell>
          {log.countryCode}
        </IndexTable.Cell>
        {log.verType ?
          <IndexTable.Cell>
            {log.status} {log.verType ? `(${log.verType})` : ''}
            {/* {log.status} */}
          </IndexTable.Cell>
          :
          <IndexTable.Cell>
            {log.status == true ? 'SUCCESS' : log.status}{log.status == true ? ` (PRE-ORDER-OTP)` : ` (ABANDONED-CHECKOUT)`}
            {/* {log.status == true ? 'SUCCESS' : log.status} */}
            {/* {log.status == true ? log.status.toString() : log.status} */}
          </IndexTable.Cell>
        }
      </IndexTable.Row>
    </>
  )
}

const resourceName = {
  singular: I18n.t('admin.log'),
  plural: I18n.t('admin.logs'),
}

const MessageLogs = () => {
  const {
    plan: [plan, setPlan],
    shop: [shop, setShop],
    setting: [setting, setSetting],
    tab: [tab, setTab],
  } = useContext(StoreContext)

  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [days, setDays] = useState('30')
  const [type, setType] = useState('all')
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

  const typeOptions = [
    { label: "OTP", value: "otp" },
    { label: "Confirmation SMS", value: "conf_sms" },
    { label: "Fulfillment SMS", value: "fulfill_sms" },
    { label: "Pre Order OTPs/Cart Page OTPs", value: "pre_order_otp" },
    { label: "Abandoned Checkout", value: "abandoned_checkout" },
    { label: "All", value: "all" },
  ];

  const onSearch = (query) => {
    setPage(1)
    setQuery(query)
    setDays(days)
  }

  const onDaysChange = (days) => {
    setPage(1)
    setQuery(query)
    setDays(days)
  }

  const onTypeChange = (type) => {
    setPage(1)
    setQuery(query)
    setType(type)
  }

  const [{
    data: apiData, loading: logsLoading, error
  }, refetchLogs] = useApi({
    url: '/twilio_logs/message_logs',
    params: {
      query: debouncedQuery,
      page,
      days,
      type,
    }
  })

  const [{data, loading: exportingCsv}, exportCsv] = useApi({
    url: '/settings/export_message_logs_csv',
    method: 'post'
  }, {manual: true})
  const logs = apiData?.data || []
  const {
    selectedResources,
    allResourcesSelected,
  } = useIndexResourceState(logs)

  const handleSelectionChange = (e, y, id) => {
    // const log = logs.find(log => log.id === id)
  }

  const [active, setActive] = useState(false);
  const toggleActive = useCallback(() => setActive((active) => !active), []);
  const toastMarkup = active ? (
    <Toast content={I18n.t('admin.message_sent')} onDismiss={toggleActive} />
  ) : null;

  const [exportToast, setExportToast] = useState(false);
  const toggleExportActive = useCallback(() => setExportToast((active) => !active), []);
  const exportToastMarkup = exportToast ? (
    <Toast content={I18n.t('admin.emailed_orders')} onDismiss={toggleExportActive} />
  ) : null;

  const onPaymentLinkSent = () => {
    refetchLogs();
    toggleActive();
  };

  const onExportCsv = () => {
    exportCsv().then(resp => {
      if (resp.status === 200) {
        setExportToast(true)
      }
    })
  }

  return (
    <>
    {toastMarkup}
    {exportToastMarkup}
    <Card>
      <div style={{padding: '16px', display: 'flex'}}>
        <div style={{flex: 1}}>
          <Filters
              queryPlaceholder={'Search with customer phone number or order number'}
              queryValue={query}
              filters={[]}
              appliedFilters={[]}
              onQueryChange={(val) => onSearch(val)}
              onQueryClear={() => onSearch('')}
              onClearAll={() => onSearch('')}
            />
        </div>
        <div style={{ marginLeft: 10}}>
        <Select
              labelInline
              label="Since last"
              options={daysOptions}
              value={days}
              onChange={onDaysChange}
            />
        </div>
        <div style={{ marginLeft: 10}}>
        <Select
              labelInline
              label="Type"
              options={typeOptions}
              value={type}
              onChange={onTypeChange}
            />
        </div>
         <div style={{ marginLeft: 10}}>
          <Button
            disabled={logsLoading}
            icon={RefreshMajor}
            onClick={refetchLogs}>
              {I18n.t('admin.refresh')}
          </Button>
        </div>
        <div style={{ marginLeft: 10}}>
          <Button
            icon={OutgoingMajor}
            disabled={exportingCsv}
            loading={exportingCsv}
            onClick={onExportCsv}>
              {I18n.t('admin.export')}
          </Button>
        </div>
      </div>
      <div>
      <IndexTable
        selectable={false}
        resourceName={resourceName}
        itemCount={logs?.length || 0}
        selectedItemsCount={
          allResourcesSelected ? I18n.t('admin.all') : selectedResources.length
        }
        loading={logsLoading}
        onSelectionChange={handleSelectionChange}
        emptyState={
          <EmptySearchResult
            title={I18n.t('admin.no_resource_found', { resource: resourceName.plural })}
            description={
              query
              ? I18n.t('admin.no_logs_yet')
              : I18n.t('admin.try_changing_search')
            }
            withIllustration
          />
        }
        headings={type == 'all' || type == 'conf_sms' || type == 'fulfill_sms' || type == 'otp' ? [
          {title: 'Shopify Order ID'},
          {title: 'Sent Date and time'},
          {title: 'Phone number'},
          {title: 'Country'},
          {title: 'Status'},
        ] : [
          {title: 'Sent Date and time'},
          {title: 'Phone number'},
          {title: 'Country'},
          {title: 'Status'},
        ]}
      >
        {logs?.map((log, index) => {
          return <LogRow
            key={log.id}
            log={log}
            index={index}
            type={type}
          />
        })}
      </IndexTable>
      </div>
      {logs?.length > 0 &&
        <div style={{paddingTop: 15, paddingBottom: 27}}>
          <Stack distribution="center" alignment="center">
            <Pagination
              hasPrevious={apiData?.pagy?.page > 1}
              previousKeys={[74]}
              previousTooltip={I18n.t('admin.prev')}
              onPrevious={() => {
                setPage(p => p - 1)
              }}
              hasNext={apiData?.pagy?.page < apiData?.pagy?.pages}
              nextKeys={[75]}
              nextTooltip={I18n.t('admin.next')}
              onNext={() => {
                setPage(p => p + 1)
              }}
            />
          </Stack>
        </div>
      }
    </Card>
    </>
  )
}

export default MessageLogs