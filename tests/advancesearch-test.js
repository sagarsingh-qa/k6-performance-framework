import http from 'k6/http';
import { check, sleep } from 'k6';

// Load auth tokens
const authData = JSON.parse(open('../auth.json'));  

export let options = {
  stages: [
    { duration: '1m', target: 10 },
    // { duration: '2m', target: 30 },
    // { duration: '2m', target: 60 },
    // { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {

  const headers = {
    'Authorization': `Bearer ${authData.authorization}`,
    'x-auth': authData['x-auth'],
    'Content-Type': 'application/json',
    'Origin': 'https://edockets.qa.alncorp.com',
  };

    console.log('Token loaded:', authData.authorization.substring(0, 15));

  const payload = JSON.stringify({
    WordsIncluded: "",
    AtleastOneWord: "",
    BeginsWith: "",
    Contains: "K6_Performance_SetUp_CASE_DO_NOT_DELETE",
    NoneOfTheseWords: "",
    FilterValues: [],
    CompanyId: 1
  });

  let res = http.post(
    'https://api.qa.stridyn.aderant.com/milana-casemanagement-readapi/api/Case/AdvancedCaseSearch',
    payload,
    { headers }
  );

  // 🔥 IMPORTANT VALIDATION (don’t skip this)
  check(res, {
    'status is 200': (r) => r.status === 200,
    'response success': (r) => r.json('is_success') === true,
    'has results': (r) => r.json('content').length > 0,
  });

  sleep(1);
}