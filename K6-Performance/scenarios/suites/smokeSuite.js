import {

    execCaseWithDocketE2E

} from '../caseManagement/case/CaseWithDocketE2E.js';

import {

    customHtmlReport

} from '../../utils/customHtmlReport.js';

const VUS = Number(__ENV.VUS || 1);
const ITERATIONS = Number(__ENV.ITERATIONS || 1);

export const options = {

    scenarios: {

        case_with_docket_e2e: {
            executor: 'per-vu-iterations',
            exec: 'runCaseWithDocketE2E',
            vus: VUS,
            iterations: ITERATIONS,
        },
    },

    thresholds: {

        http_req_failed: ['rate<0.02'],

        'http_req_duration{endpoint:SaveClient}': ['p(95)<4000'],
        'http_req_duration{endpoint:SaveMatter}': ['p(95)<4000'],
        'http_req_duration{endpoint:CaseInformation}': ['p(95)<4000'],
        'http_req_duration{endpoint:SaveDocketInformation}': ['p(95)<3000'],
        'http_req_duration{endpoint:Docket_SaveEvent}': ['p(95)<3000'],
        'http_req_duration{endpoint:DocketEventsList}': ['p(95)<2000'],
        'http_req_duration{endpoint:DocketEventDefaultReminders}': ['p(95)<6000'],
    },
};

export function runCaseWithDocketE2E() {
    execCaseWithDocketE2E();
}

export function handleSummary(data) {

    return customHtmlReport(data);
}