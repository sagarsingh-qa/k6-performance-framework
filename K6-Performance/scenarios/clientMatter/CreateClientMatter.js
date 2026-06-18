import { buildSaveClientPayload } from '../../payloads/saveClientPayload.js';
import { buildSaveMatterPayload } from '../../payloads/saveMatterPayload.js';
import { post } from '../../core/httpClient.js';
import { loadAuthTokens, buildDefaultHeaders, assertTokens } from '../../utils/auth.js';
import { url, endpoints } from '../../utils/config.js';
import { buildSummaryOutputs } from '../../utils/k6Logger.js';
import { checkResponse, validateIsSuccess} from '../../utils/checks.js';


// export { handleSummary }
// from '../../utils/customHtmlReport.js';

import { customHtmlReport }
from '../../utils/customHtmlReport.js';

// Build headers similar to buildAutodocketHeaders(defaultHeaders)
function buildCaseManagementHeaders(defaultHeaders) {
  return { ...defaultHeaders };
}

// Shared reusable unique ID generator
function generateUniqueId() {
  const now = new Date();

  const pad = (n) => String(n).padStart(2, '0');

  return `${pad(now.getDate())}${pad(now.getMonth() + 1)}${pad(now.getHours())}${pad(now.getMinutes())}${__VU}${__ITER}`;
}

// Generate unique client details
function makeUniqueClient() {
  const uniqueId = generateUniqueId();

  return {
    clientName: `${uniqueId}K6`,
    clientId: uniqueId,
  };
}

// Allow overriding VUs and iterations from CLI via -e VUS=... -e ITERATIONS=...
const VUS = Number(__ENV.VUS || 1);
const ITERATIONS = Number(__ENV.ITERATIONS || 1);

export const options = {
  thresholds: {
    http_req_failed: ['rate<0.02'],
    'http_req_duration{endpoint:SaveClient}': ['p(95)<2000'],
    'http_req_duration{endpoint:SaveMatter}': ['p(95)<2000'],
  },

  scenarios: {
    save_client: {
      executor: 'per-vu-iterations',
      exec: 'execSaveClient',
      vus: VUS,
      iterations: ITERATIONS,
      tags: { endpoint: 'SaveClient' },
    },

    save_matter: {
      executor: 'per-vu-iterations',
      exec: 'execSaveMatter',
      vus: VUS,
      iterations: ITERATIONS,
      tags: { endpoint: 'SaveMatter' },
    },
  },
};

// Init stage: load tokens and prepare headers once
const __tokens = loadAuthTokens();
assertTokens(__tokens);

const __defaultHeaders = buildDefaultHeaders(__tokens);

export function execSaveClient() {

  const headers = buildCaseManagementHeaders(__defaultHeaders);

  const reqUrl =
    `${url.CaseManagement_baseURL}${endpoints.SaveClient}`;

  const uniq = makeUniqueClient();

  const payload = buildSaveClientPayload(uniq);

  const res = post({
    endpointName: 'SaveClient',
    url: reqUrl,
    payload,
    headers,
    tags: { endpoint: 'SaveClient' },

    checks: {
  'is_success true when 200':
    (r) => validateIsSuccess(r.body)
},

  });

  return res;
}

export function execSaveMatter() {

  const headers = buildCaseManagementHeaders(__defaultHeaders);

  const reqUrl =
    `${url.CaseManagement_baseURL}${endpoints.SaveMatter}`;

  const uniqShort = generateUniqueId();

 const payload = buildSaveMatterPayload(uniqShort, 440623);

  const res = post({
    endpointName: 'SaveMatter',
    url: reqUrl,
    payload,
    headers,
    tags: { endpoint: 'SaveMatter' },

    checks: {
      'returns is_success true when 200':
        (r) =>
          r.status === 200
                ? Boolean(JSON.parse(r.body || '{}').is_success) === true
            : true,
    },
  });

  return res;
}

export function handleSummary(data) {

    const reportData = customHtmlReport(data);

    return {
        ...reportData
    };
}


// Default smoke execution
export default function () {
  execSaveClient();
  execSaveMatter();
}