import { post, get } from '../../../core/httpClient.js';
import { loadAuthTokens, buildDefaultHeaders, assertTokens } from '../../../utils/auth.js';
import { url, endpoints } from '../../../utils/config.js';

import { buildSaveEventsPayload } from '../../../payloads/SimpleDocketPayload/saveEventsPayload.js';
import { buildSaveDocketPayload } from '../../../payloads/SimpleDocketPayload/saveSimpleDocketInformationPayload.js';
import { buildDefaultRemindersPayload } from '../../../payloads/SimpleDocketPayload/defaultRemindersPayload.js';
import { customHtmlReport } from '../../../utils/customHtmlReport.js';


function generateUuidV4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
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

const VUS = Number(__ENV.VUS || 1);
const ITERATIONS = Number(__ENV.ITERATIONS || 1);

export const options = {
  thresholds: {
    http_req_failed: ['rate<0.02'],
    'http_req_duration{endpoint:SaveDocketInformation}': ['p(95)<3000'],
    'http_req_duration{endpoint:Docket_SaveEvent}': ['p(95)<3000'],
    'http_req_duration{endpoint:DocketEventDefaultReminders}': ['p(95)<6000'],
    'http_req_duration{endpoint:DocketEventsList}': ['p(95)<2000'],
  },
  scenarios: {
    create_simple_docket_flow: {
      executor: 'per-vu-iterations',
      exec: 'execCreateSimpleDocketFlow',
      vus: VUS,
      iterations: ITERATIONS,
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

  const saveDocketPayload = buildSaveDocketPayload({
    triggerDateStr,
    docketGroupID,
    caseSysId: 23712710
  });

  //Step 1: SaveDocketInformation
  const saveDocketRes = post({
    endpointName: 'SaveDocketInformation',
    url: saveDocketUrl,
    payload: saveDocketPayload,
    headers,
    tags: { endpoint: 'SaveDocketInformation' },

    checks: {
        'is_success true when 200':
            (r) =>
                r.status === 200
                    ? JSON.parse(r.body || '{}').is_success === true
                    : true,
    },
});
  
  let docketSysId = null;
  try {
    const parsed = JSON.parse(saveDocketRes.body || '{}');
    if (parsed?.is_success && parsed?.content?.docketSysId) {
      docketSysId = parsed.content.docketSysId;
    }
  } catch (_) {}

  if (!docketSysId) {
    console.log('Failed to create docket, aborting.');
    return;
  }

  // Step 2: SaveEvents
  const saveEventsUrl = `${url.CaseManagement_baseURL}${endpoints.CaseInformation_Docket_SaveEvent || 'Docket/SaveEvents'}`;
  // Calculate event dates
  const event1Date = addDays(today, 61); // 61 days forward
  const event2Date = addDays(today, 15); // 15 days forward

  const saveEventsPayload =
    buildSaveEventsPayload({
        docketSysId,
        event1Date,
        event2Date,
        today
    });

  const saveEventsRes = post({
    endpointName: 'Docket_SaveEvent',
    url: saveEventsUrl,
    payload: saveEventsPayload,
    headers,
    tags: { endpoint: 'Docket_SaveEvent' },

    checks: {
        'is_success true when 200':
            (r) =>
                r.status === 200
                    ? JSON.parse(r.body || '{}').is_success === true
                    : true,
    },
});
  

  // Step 2.5: GET DocketEventsList to get eventSysId values
  const docketEventsListUrl = `${url.CaseManagementRead_baseURL}${endpoints.DocketEventsList}?dctSysId=${docketSysId}`;

  const docketEventsListRes = get({
    endpointName: 'DocketEventsList',
    url: docketEventsListUrl,
    headers,
    tags: { endpoint: 'DocketEventsList' },

    checks: {
        'DocketEventsList returned content':
            (r) => {
                try {
                    const body = JSON.parse(r.body || '{}');
                    return Array.isArray(body.content);
                } catch {
                    return false;
                }
            },
    },
});
  
  let eventSysIds = [];
  try {
    const parsed = JSON.parse(docketEventsListRes.body || '{}');
    if (Array.isArray(parsed?.content)) {
      eventSysIds = parsed.content.slice(0, 3).map(ev => ev.eventSysId); // Get first 3 eventSysIds
    }
    console.log('DocketEventsList eventSysIds:', eventSysIds);
  } catch (_) {
    console.log('Failed to parse DocketEventsList response');
  }

  if (eventSysIds.length < 3) {
    console.log('Failed to get eventSysIds, aborting.');
    return;
  }

  // Step 3: DocketEventDefaultReminders
  const defaultRemindersUrl = `${url.CaseManagement_baseURL}${endpoints.CaseInformation_DocketEventDefaultReminders || 'Event/DocketEventDefaultReminders'}`;
  
  const defaultRemindersPayload =
    buildDefaultRemindersPayload({
        docketSysId,
        eventSysIds,
        event1Date,
        event2Date,
        today
    });

  // Print the payload sent to DefaultReminders
  console.log('Payload sent to DocketEventDefaultReminders:', JSON.stringify(defaultRemindersPayload, null, 2));
   
  const defaultRemindersRes = post({
    endpointName: 'DocketEventDefaultReminders',
    url: defaultRemindersUrl,
    payload: defaultRemindersPayload,
    headers,
    tags: { endpoint: 'DocketEventDefaultReminders' },

    checks: {
        'is_success true when 200':
    (r) =>
        r.status === 200
            ? Boolean(JSON.parse(r.body || '{}').is_success) === true
            : true,
    },
});
  }
  export function handleSummary(data) {

    const reportData = customHtmlReport(data);
    return {
        ...reportData
    };  
  }

  export default function () {
    execCreateSimpleDocketFlow();
}
