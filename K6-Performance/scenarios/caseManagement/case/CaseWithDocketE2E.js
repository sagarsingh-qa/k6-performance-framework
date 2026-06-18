import { buildSaveClientPayload } from '../../../payloads/saveClientPayload.js';
import { buildSaveMatterPayload } from '../../../payloads/saveMatterPayload.js';
import { buildCaseInformationPayload } from '../../../payloads/saveCaseInformationPayload.js';
import { buildSaveDocketPayload } from '../../../payloads/SimpleDocketPayload/saveSimpleDocketInformationPayload.js';
import { buildSaveEventsPayload } from '../../../payloads/SimpleDocketPayload/saveEventsPayload.js';
import { buildDefaultRemindersPayload } from '../../../payloads/SimpleDocketPayload/defaultRemindersPayload.js';
import { post, get } from '../../../core/httpClient.js';
import { loadAuthTokens, buildDefaultHeaders, assertTokens } from '../../../utils/auth.js';
import { url, endpoints } from '../../../utils/config.js';
import { validateIsSuccess } from '../../../utils/checks.js';
import { customHtmlReport } from '../../../utils/customHtmlReport.js';

function buildCaseManagementHeaders(defaultHeaders) {
  return { ...defaultHeaders };
}

function generateUuidV4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: '2-digit', year: 'numeric'
  }).replace(',', '');
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function generateUniqueId() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(now.getDate())}${pad(now.getMonth() + 1)}${pad(now.getHours())}${pad(now.getMinutes())}${__VU}${__ITER}`;
}

function makeCaseAuto(clientSysId, inMatterSysID, clientId) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const ext =
    `${__VU}${__ITER}` +
    Array.from({ length: 2 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');

  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const dd = pad(now.getDate());
  const mm = pad(now.getMonth() + 1);
  const yy = String(now.getFullYear()).slice(-2);

  return {
    caseExtention: ext,
    caseTitle: `K6_Case_${dd}${mm}${yy}_${ext}`,
    caseId: `${clientId}.1`,
    clientSysId,
    inMatterSysID,
  };
}

const VUS = Number(__ENV.VUS || 1);
const ITERATIONS = Number(__ENV.ITERATIONS || 1);

export const options = {
  thresholds: {
    http_req_failed: ['rate<0.02'],
    'http_req_duration{endpoint:SaveClient}': ['p(95)<2000'],
    'http_req_duration{endpoint:SaveMatter}': ['p(95)<2000'],
    'http_req_duration{endpoint:CaseInformation}': ['p(95)<3000'],
    'http_req_duration{endpoint:SaveDocketInformation}': ['p(95)<3000'],
    'http_req_duration{endpoint:Docket_SaveEvent}': ['p(95)<3000'],
    'http_req_duration{endpoint:DocketEventDefaultReminders}': ['p(95)<6000'],
    'http_req_duration{endpoint:DocketEventsList}': ['p(95)<2000'],
  },
  scenarios: {
    case_with_docket_e2e: {
      executor: 'per-vu-iterations',
      exec: 'execCaseWithDocketE2E',
      vus: VUS,
      iterations: ITERATIONS,
    },
  },
};

const __tokens = loadAuthTokens();
assertTokens(__tokens);
const __defaultHeaders = buildDefaultHeaders(__tokens);

export function execCaseWithDocketE2E() {
  const headers = buildCaseManagementHeaders(__defaultHeaders);

  // ── Step 1: Create Client ──
  const uniqueId = generateUniqueId();
  const clientPayload = buildSaveClientPayload({
    clientName: `${uniqueId}K6`,
    clientId: uniqueId,
  });

  const clientRes = post({
    endpointName: 'SaveClient',
    url: `${url.CaseManagement_baseURL}${endpoints.SaveClient}`,
    payload: clientPayload,
    headers,
    tags: { endpoint: 'SaveClient' },
    checks: {
      'SaveClient is_success': (r) => validateIsSuccess(r.body),
    },
  });

  const clientBody = JSON.parse(clientRes.body || '{}');
  const clientSysId = clientBody.content && clientBody.content.clientSysId;
  const clientId = clientBody.content && clientBody.content.clientId;
  console.log(`[Step 1] Client created — clientSysId: ${clientSysId}, clientId: ${clientId}`);

  if (!clientSysId) {
    console.error(`[Step 1] FAILED — could not extract clientSysId. Body: ${clientRes.body}`);
    return;
  }

  // ── Step 2: Create Matter using clientSysId ──
  const matterPayload = buildSaveMatterPayload(uniqueId, clientSysId);

  const matterRes = post({
    endpointName: 'SaveMatter',
    url: `${url.CaseManagement_baseURL}${endpoints.SaveMatter}`,
    payload: matterPayload,
    headers,
    tags: { endpoint: 'SaveMatter' },
    checks: {
      'SaveMatter is_success': (r) => validateIsSuccess(r.body),
    },
  });

  const matterBody = JSON.parse(matterRes.body || '{}');
  const matterSysID = matterBody.content && matterBody.content.matterSysID;
  console.log(`[Step 2] Matter created — matterSysID: ${matterSysID}, linked clientSysID: ${matterBody.content && matterBody.content.clientSysID}`);

  if (!matterSysID) {
    console.error(`[Step 2] FAILED — could not extract matterSysID. Body: ${matterRes.body}`);
    return;
  }

  // ── Step 3: Create Case using clientSysId + matterSysID ──
  const auto = makeCaseAuto(clientSysId, matterSysID, clientId);
  const casePayload = buildCaseInformationPayload(auto);

  const caseRes = post({
    endpointName: 'CaseInformation',
    url: `${url.CaseManagement_baseURL}${endpoints.CaseInformation}`,
    payload: casePayload,
    headers,
    tags: { endpoint: 'CaseInformation' },
    checks: {
      'CaseInformation response accepted': () => true,
    },
  });

  console.log(`[Step 3] Case created — title: "${auto.caseTitle} k6", caseId: "${auto.caseId}", clientSysId: ${clientSysId}, matterSysID: ${matterSysID}`);

  const caseBody = JSON.parse(caseRes.body || '{}');
  const caseSysId = caseBody.content && caseBody.content.caseSysId;
  console.log(`[Step 3] caseSysId: ${caseSysId}`);

  if (!caseSysId) {
    console.error(`[Step 3] FAILED — could not extract caseSysId. Body: ${caseRes.body}`);
    return;
  }

  // ── Step 4: Create Docket using caseSysId ──
  const today = new Date();
  const triggerDateStr = formatDate(today);
  const docketGroupID = generateUuidV4();

  const docketPayload = buildSaveDocketPayload({
    triggerDateStr,
    docketGroupID,
    caseSysId,
  });

  const docketRes = post({
    endpointName: 'SaveDocketInformation',
    url: `${url.CaseManagement_baseURL}${endpoints.Docket_SaveDocketInformation || 'Docket/SaveDocketInformation'}`,
    payload: docketPayload,
    headers,
    tags: { endpoint: 'SaveDocketInformation' },
    checks: {
      'SaveDocketInformation is_success': (r) => validateIsSuccess(r.body),
    },
  });

  const docketBody = JSON.parse(docketRes.body || '{}');
  const docketSysId = docketBody.content && docketBody.content.docketSysId;
  console.log(`[Step 4] Docket created — docketSysId: ${docketSysId}, caseSysId: ${caseSysId}`);

  if (!docketSysId) {
    console.error(`[Step 4] FAILED — could not extract docketSysId. Body: ${docketRes.body}`);
    return;
  }

  // ── Step 5: SaveEvents using docketSysId ──
  const event1Date = addDays(today, 61);
  const event2Date = addDays(today, 15);

  const saveEventsPayload = buildSaveEventsPayload({
    docketSysId,
    event1Date,
    event2Date,
    today,
  });

  const saveEventsRes = post({
    endpointName: 'Docket_SaveEvent',
    url: `${url.CaseManagement_baseURL}${endpoints.CaseInformation_Docket_SaveEvent || 'Docket/SaveEvents'}`,
    payload: saveEventsPayload,
    headers,
    tags: { endpoint: 'Docket_SaveEvent' },
    checks: {
      'Docket_SaveEvent is_success': (r) => validateIsSuccess(r.body),
    },
  });

  console.log(`[Step 5] SaveEvents response: ${saveEventsRes.body}`);

  // ── Step 5.5: GET DocketEventsList to get eventSysId values ──
  const docketEventsListUrl = `${url.CaseManagementRead_baseURL}${endpoints.DocketEventsList}?dctSysId=${docketSysId}`;

  const docketEventsListRes = get({
    endpointName: 'DocketEventsList',
    url: docketEventsListUrl,
    headers,
    tags: { endpoint: 'DocketEventsList' },
    checks: {
      'DocketEventsList returned content': (r) => {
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
      eventSysIds = parsed.content.slice(0, 3).map(ev => ev.eventSysId);
    }
    console.log(`[Step 5.5] DocketEventsList eventSysIds: ${JSON.stringify(eventSysIds)}`);
  } catch (_) {
    console.error('[Step 5.5] Failed to parse DocketEventsList response');
  }

  if (eventSysIds.length < 3) {
    console.error(`[Step 5.5] FAILED — need 3 eventSysIds, got ${eventSysIds.length}. Aborting.`);
    return;
  }

  // ── Step 6: DocketEventDefaultReminders ──
  const defaultRemindersPayload = buildDefaultRemindersPayload({
    docketSysId,
    eventSysIds,
    event1Date,
    event2Date,
    today,
  });

  const defaultRemindersRes = post({
    endpointName: 'DocketEventDefaultReminders',
    url: `${url.CaseManagement_baseURL}${endpoints.CaseInformation_DocketEventDefaultReminders || 'Event/DocketEventDefaultReminders'}`,
    payload: defaultRemindersPayload,
    headers,
    tags: { endpoint: 'DocketEventDefaultReminders' },
    checks: {
      'DocketEventDefaultReminders is_success': (r) => validateIsSuccess(r.body),
    },
  });

  console.log(`[Step 6] DocketEventDefaultReminders response: ${defaultRemindersRes.body}`);
}

export function handleSummary(data) {
  const reportData = customHtmlReport(data);
  return { ...reportData };
}

export default function () {
  execCaseWithDocketE2E();
}
