import http from 'k6/http';
import { check } from 'k6';
import { loadAuthTokens, buildDefaultHeaders, assertTokens } from '../../../utils/auth.js';
import { url, endpoints } from '../../../utils/config.js';
import { logEvent } from '../../../utils/k6Logger.js';
import { buildSaveEventsPayload } from '../../../payloads/BulkEventDocketPayload/saveEventsPayload.js';
import { buildSaveDocketPayload } from '../../../payloads/BulkEventDocketPayload/saveSimpleDocketInformationPayload.js';
import { buildDefaultRemindersPayload } from '../../../payloads/BulkEventDocketPayload/defaultRemindersPayload.js';
import { customHtmlReport } from '../../../utils/customHtmlReport.js';

function generateUuidV4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Utility to calculate date based on calculationSummary
function getCalculatedDate(calculationSummary) {
  const match = calculationSummary && calculationSummary.match(/Count forward (\d+) calendar days/);
  const daysToAdd = match ? parseInt(match[1], 10) : 0;
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  return date.toISOString().split('T')[0] + 'T00:00:00';
}

function buildCaseManagementHeaders(defaultHeaders) {
  const { Authorization, 'x-auth': xauth, ...rest } = defaultHeaders;
  return {
    ...rest,
    Authorization,
    'x-auth': xauth,
    'Content-Type': 'application/json',
  };
}

function formatDate(date) {
  // Format: Tue Mar 10 2026
  return date.toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: '2-digit', year: 'numeric'
  }).replace(',', '');
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function addMonths(date, months) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

const VUS = Number(__ENV.VUS || 1);
const ITERATIONS = Number(__ENV.ITERATIONS || 1);

export const options = {
  thresholds: {
    http_req_failed: ['rate<0.02'],
    'http_req_duration{endpoint:SaveDocketInformation}': ['p(95)<3000'],
    'http_req_duration{endpoint:CaseInformation_Docket_SaveEvent}': ['p(95)<3000'],
    'http_req_duration{endpoint:CaseInformation_DocketEventDefaultReminders}': ['p(95)<300000'],
    'http_req_duration{endpoint:DocketEventsList}': ['p(95)<2000'],
  },
  scenarios: {
    create_simple_docket_flow: {
      executor: 'per-vu-iterations',
      exec: 'execCreateSimpleDocketFlow',
      vus: VUS,
      iterations: ITERATIONS,
      maxDuration: '20m',
      tags: { endpoint: 'CreateSimpleDocketFlow' },
    },
  },
};

const __tokens = loadAuthTokens();
assertTokens(__tokens);
const __defaultHeaders = buildDefaultHeaders(__tokens);

export function execCreateSimpleDocketFlow() {
  // Step 1: SaveDocketInformation
  const headers = buildCaseManagementHeaders(__defaultHeaders);
  const saveDocketUrl = `${url.CaseManagement_baseURL}${endpoints.Docket_SaveDocketInformation || 'Docket/SaveDocketInformation'}`;
  const today = new Date();
  const triggerDateStr = formatDate(today);
  const docketGroupID = generateUuidV4();

  // Build payload with dynamic trigger date and docket group ID
  const saveDocketPayload = buildSaveDocketPayload({
    triggerDateStr,
    docketGroupID,
  });

  logEvent({ type: 'request', endpoint: 'SaveDocketInformation', url: saveDocketUrl, headers });
  const saveDocketRes = http.post(saveDocketUrl, JSON.stringify(saveDocketPayload), { headers, tags: { endpoint: 'SaveDocketInformation' } });
  logEvent({ type: 'response', endpoint: 'SaveDocketInformation', status: saveDocketRes.status, headers: saveDocketRes.headers, bodySnippet: String(saveDocketRes.body||'').slice(0,500) });

  check(saveDocketRes, {
    'status is 200/201/204 (SaveDocketInformation)': (r) => [200, 201, 204].includes(r.status),
    'is_success true when 200': (r) => r.status === 200 ? (JSON.parse(r.body || '{}').is_success === true) : true,
  });

  let docketSysId = null;
  let barcode = null;
  let triggerDateISO = null;
  try {
    const parsed = JSON.parse(saveDocketRes.body || '{}');
    if (parsed?.is_success && parsed?.content?.docketSysId) {
      docketSysId = parsed.content.docketSysId;
      barcode = parsed.content.inBarcode;
      triggerDateISO = parsed.content.triggerDate;
    }
  } catch (_) {}

  if (!docketSysId) {
    console.log('Failed to create docket, aborting.');
    return;
  }
  // Step 2: SaveEvents
  const saveEventsUrl = `${url.CaseManagement_baseURL}${endpoints.CaseInformation_Docket_SaveEvent || 'Docket/SaveEvents'}`;
  const event1Date = addDays(today, 61);
  const event2Date = addDays(today, 15);

  const saveEventsPayload = buildSaveEventsPayload({
    docketSysId,
    event1Date,
    event2Date,
    today
  });

  logEvent({ type: 'request', endpoint: 'CaseInformation_Docket_SaveEvent', url: saveEventsUrl, headers });
  const saveEventsRes = http.post(saveEventsUrl, JSON.stringify(saveEventsPayload), { headers, tags: { endpoint: 'CaseInformation_Docket_SaveEvent' } });
  logEvent({ type: 'response', endpoint: 'CaseInformation_Docket_SaveEvent', status: saveEventsRes.status, headers: saveEventsRes.headers, bodySnippet: String(saveEventsRes.body||'').slice(0,500) });

  check(saveEventsRes, {
    'status is 200/201/204 (SaveEvents)': (r) => [200, 201, 204].includes(r.status),
    'is_success true when 200 (SaveEvents)': (r) => r.status === 200 ? (JSON.parse(r.body || '{}').is_success === true) : true,
  });

  // Step 2.5: GET DocketEventsList to get eventSysId values
  const docketEventsListUrl = `${url.CaseManagementRead_baseURL}${endpoints.DocketEventsList}?dctSysId=${docketSysId}`;

  logEvent({ type: 'request', endpoint: 'DocketEventsList', url: docketEventsListUrl, headers });
  const docketEventsListRes = http.get(docketEventsListUrl, { headers, tags: { endpoint: 'DocketEventsList' } });
  logEvent({ type: 'response', endpoint: 'DocketEventsList', status: docketEventsListRes.status, headers: docketEventsListRes.headers, bodySnippet: String(docketEventsListRes.body||'').slice(0,500) });

  check(docketEventsListRes, {
    'DocketEventsList returned content': (r) => {
      try { return Array.isArray(JSON.parse(r.body || '{}').content); } catch { return false; }
    },
  });

  let eventDetails = [];
  try {
    const parsed = JSON.parse(docketEventsListRes.body || '{}');
    if (Array.isArray(parsed?.content)) {
      eventDetails = parsed.content.map(ev => ({
        eventSysId: ev.eventSysId,
        eventStartdate: ev.eventStartdate,
        eventEnddate: ev.eventEnddate
      }));
    }
    console.log('[Step 2.5] DocketEventsList returned', eventDetails.length, 'events');
  } catch (_) {
    console.log('Failed to parse DocketEventsList response');
  }

  if (eventDetails.length < 1) {
    console.log('Failed to get event details, aborting.');
    return;
  }

  // Step 3: DocketEventDefaultReminders
  const defaultRemindersUrl = `${url.CaseManagement_baseURL}${endpoints.CaseInformation_DocketEventDefaultReminders || 'Event/DocketEventDefaultReminders'}`;

  const defaultRemindersPayload = buildDefaultRemindersPayload({
    docketSysId,
    eventDetails
  });

  logEvent({ type: 'request', endpoint: 'CaseInformation_DocketEventDefaultReminders', url: defaultRemindersUrl, headers });
  const defaultRemindersRes = http.post(defaultRemindersUrl, JSON.stringify(defaultRemindersPayload), { headers, tags: { endpoint: 'CaseInformation_DocketEventDefaultReminders' }, timeout: '300s' });
  logEvent({ type: 'response', endpoint: 'CaseInformation_DocketEventDefaultReminders', status: defaultRemindersRes.status, headers: defaultRemindersRes.headers, bodySnippet: String(defaultRemindersRes.body||'').slice(0,500) });

  check(defaultRemindersRes, {
    'is_success true when 200 (DefaultReminders)': (r) => r.status === 200 ? Boolean(JSON.parse(r.body || '{}').is_success) : true,
  });
}

export function handleSummary(data) {
  return customHtmlReport(data);
}
