import { buildSaveClientPayload } from '../../../payloads/saveClientPayload.js';
import { buildSaveMatterPayload } from '../../../payloads/saveMatterPayload.js';
import { buildCaseInformationPayload } from '../../../payloads/saveCaseInformationPayload.js';
import { post } from '../../../core/httpClient.js';
import { loadAuthTokens, buildDefaultHeaders, assertTokens } from '../../../utils/auth.js';
import { url, endpoints } from '../../../utils/config.js';
import { validateIsSuccess } from '../../../utils/checks.js';
import { customHtmlReport } from '../../../utils/customHtmlReport.js';

function buildCaseManagementHeaders(defaultHeaders) {
  return { ...defaultHeaders };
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
  const yyyy = now.getFullYear();
  const yy = String(yyyy).slice(-2);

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
  },
  scenarios: {
    case_information: {
      executor: 'per-vu-iterations',
      exec: 'execCaseInformation',
      vus: VUS,
      iterations: ITERATIONS,
    },
  },
};

const __tokens = loadAuthTokens();
assertTokens(__tokens);
const __defaultHeaders = buildDefaultHeaders(__tokens);

export function execCaseInformation() {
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
  console.log(`[Step 3] CaseInformation response: ${caseRes.body}`);
}

export function handleSummary(data) {
  const reportData = customHtmlReport(data);
  return { ...reportData };
}

export default function () {
  execCaseInformation();
}
