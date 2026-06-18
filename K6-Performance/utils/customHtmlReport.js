import { textSummary }
from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

import encoding from 'k6/encoding';

import {
    getMetricValue,
    metricRow,
    getStatus,
    getStatusColor
}
from './customMetrics.js';

import { reportStyles }
from './reportStyles.js';

import { API_CONFIG }
from './apiConfig.js';

let embeddedLogoSrc = '../MilanaLogoDark.png';

try {
    const logoBinary = open('../MilanaLogoDark.png', 'b');
    const logoBase64 = encoding.b64encode(logoBinary);
    embeddedLogoSrc = `data:image/png;base64,${logoBase64}`;
} catch (_) {
    // Fallback to relative path if file read is unavailable.
}

import {
    WORKFLOW_CONFIG
}
from './workflowConfig.js';

export function customHtmlReport(data) {

    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-');

    // =========================
    // Metrics
    // =========================
const environment =
    (__ENV.ENV || 'QA').toUpperCase();

    const endpointMetrics = [];

        Object.keys(API_CONFIG).forEach(endpoint => {

    const metric =
        data.metrics[
            `http_req_duration{endpoint:${endpoint}}`
        ];

        if (metric) {

            endpointMetrics.push({

                endpoint,

                displayName:
                    API_CONFIG[endpoint].displayName,

                threshold:
                    API_CONFIG[endpoint].threshold,

                metric
            });
        }
    });

    const workflowMetric =
        data.metrics.iteration_duration;

    const backendMetric =
        data.metrics.http_req_duration;

    // =========================
    // Request Statistics
    // =========================

    const totalRequests =
        data.metrics.http_reqs?.values?.count || 0;

    const failedRequests = Math.round(
        (
            data.metrics.http_req_failed?.values?.rate || 0
        ) * totalRequests
    );

    const requestRate =
        (
            data.metrics.http_reqs?.values?.rate || 0
        ).toFixed(2);

    // =========================
    // Performance Metrics
    // =========================

    const avgResponse =
        getMetricValue(backendMetric, 'avg');

    const p95Response =
        getMetricValue(backendMetric, 'p(95)');

    const duration =
        getMetricValue(workflowMetric, 'max');

    const testDurationSeconds =
        (
            data.state.testRunDurationMs / 1000
        ).toFixed(2);

    // =========================
    // SLA Evaluation
    // Only FAIL counts as breach
    // WARNING does NOT fail execution
    // =========================

   // =========================
// SLA Evaluation
// =========================

const workflowP95 = Number(
    getMetricValue(
        workflowMetric,
        'p(95)'
    )
);

const breachList = [];

// API breaches

endpointMetrics.forEach(item => {

    const p95 = Number(
        getMetricValue(
            item.metric,
            'p(95)'
        )
    );

    if (p95 > item.threshold) {

        breachList.push(
            `${item.displayName} exceeded SLA threshold`
        );
    }
});

// Workflow breach

if (
    workflowP95 >
    WORKFLOW_CONFIG.threshold
) {

    breachList.push(
        `${WORKFLOW_CONFIG.displayName} exceeded SLA threshold`
    );
}

const slaBreaches =
    breachList.length;

// =========================
// Success Rate
// =========================

const totalChecks =
    endpointMetrics.length + 1;

const passedChecks =
    totalChecks - slaBreaches;

const slaCompliance =
    totalChecks > 0
        ? (
            (passedChecks / totalChecks) * 100
          ).toFixed(2)
        : '0.00';

// =========================
// Overall Status
// =========================

const overallStatus =
    slaBreaches > 0 ||
    failedRequests > 0
        ? 'FAILED'
        : 'PASSED';

const overallStatusClass =
    overallStatus === 'PASSED'
        ? 'overall-pass'
        : 'overall-fail';

// =========================
// SLA Breach HTML
// =========================

const breachMessages =
    breachList.map(item => `

        <div class="breach-item">
            ❌ ${item}
        </div>

    `).join('');

// =========================
// Table Data
// =========================

const tableRows =
    endpointMetrics.map(item =>

        metricRow(
            item.displayName,
            item.metric,
            item.threshold
        )

    ).join('');

// =========================
// Chart Data
// =========================

const chartLabels =
    endpointMetrics.map(
        item => item.displayName
    );

const chartData =
    endpointMetrics.map(
        item =>
            Number(
                getMetricValue(
                    item.metric,
                    'p(95)'
                )
            )
    );

const chartColors =
    endpointMetrics.map(item => {

        const p95 =
            Number(
                getMetricValue(
                    item.metric,
                    'p(95)'
                )
            );

        return getStatusColor(
            getStatus(
                p95,
                item.threshold
            )
        );
    });

// Add workflow to chart

chartLabels.push(
    WORKFLOW_CONFIG.displayName
);

chartData.push(workflowP95);

chartColors.push(

    getStatusColor(

        getStatus(
            workflowP95,
            WORKFLOW_CONFIG.threshold
        )

    )
);
        
    // =========================
    // HTML
    // =========================

    

    const html = `
<!DOCTYPE html>

<html>

<head>

    <title>
        Milana Performance Report
    </title>

    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

    <style>
        ${reportStyles}
    </style>

</head>

<body>

<div class="container">

    <div class="report-header">

        <img
            src="${embeddedLogoSrc}"
            alt="Milana"
            class="report-logo"
        />

        <div class="header-text">

            <div class="title">
                Milana API Performance Report
            </div>

            <div class="subtitle">
                Case Management Platform | Automated QA Performance Results
            </div>

        </div>

    </div>

    <div class="overall-status ${overallStatusClass}">
        PERFORMANCE TEST STATUS: ${overallStatus}
    </div>

    <!-- EXECUTION SUMMARY -->

    <div class="meta-grid">

        <div>
            <strong>SLA Compliance:</strong>
            ${slaCompliance}%
        </div>

        <div>
            <strong>Environment:</strong>
            ${environment}
        </div>

        <div>
            <strong>Virtual Users:</strong>
            ${__ENV.VUS || 1}
        </div>

        <div>
            <strong>Iterations:</strong>
            ${__ENV.ITERATIONS || 1}
        </div>

        <div>
            <strong>Requests / Second:</strong>
            ${requestRate}
        </div>

        <div>
            <strong>Total Test Duration:</strong>
            ${testDurationSeconds}s
        </div>

        <div>
            <strong>Executed:</strong>
            ${new Date().toLocaleString()}
        </div>

    </div>

    <!-- KPI CARDS -->

    <div class="kpi-grid">

        <div class="kpi-card">

            <div class="kpi-title">
                📡 Total API Requests
            </div>

            <div class="kpi-value">
                ${totalRequests}
            </div>

        </div>

        <div
            class="kpi-card"
            style="
                background:
                ${failedRequests > 0
                    ? 'linear-gradient(135deg, #ef4444, #dc2626)'
                    : 'linear-gradient(135deg, #22c55e, #16a34a)'
                }
            "
        >

            <div class="kpi-title">
                ❌ API Errors
            </div>

            <div class="kpi-value">
                ${failedRequests}
            </div>

        </div>

        <div
            class="kpi-card"
            style="
                background:
                ${slaBreaches > 0
                    ? 'linear-gradient(135deg, #ef4444, #dc2626)'
                    : 'linear-gradient(135deg, #22c55e, #16a34a)'
                }
            "
        >

            <div class="kpi-title">
                🚨 SLA Breaches
            </div>

            <div class="kpi-value">
                ${slaBreaches}
            </div>

        </div>

        <div class="kpi-card">

            <div class="kpi-title">
                ⚡ Average Response Time
            </div>

            <div class="kpi-value">
                ${avgResponse} ms
            </div>

        </div>

        <div class="kpi-card">

            <div class="kpi-title">
                📈 P95 Response Time
            </div>

            <div class="kpi-value">
                ${p95Response} ms
            </div>

        </div>

        <div class="kpi-card">

            <div class="kpi-title">
                ⏱ Max Workflow Duration
            </div>

            <div class="kpi-value">
                ${duration} ms
            </div>

        </div>

    </div>

    <!-- RESPONSE TIME CHART -->

    <div class="chart-container">

        <canvas id="responseChart"></canvas>

    </div>
    <!-- SLA BREACH SUMMARY -->

<div class="section-title">
    SLA Breach Summary
</div>

<div class="breach-container">

    ${slaBreaches > 0
        ? breachMessages
        : `
            <div class="breach-pass">
                ✅ No SLA Breaches Detected
            </div>
        `
    }

</div>
    <!-- PERFORMANCE TABLE -->

    <div class="section-title">
        API Performance Metrics
    </div>

    <table class="table">

        <thead>

            <tr>

                <th>Metric</th>
                <th>Avg</th>
                <th>Min</th>
                <th>Median</th>
                <th>Max</th>
                <th>P90</th>
                <th>P95</th>
                <th>Threshold</th>
                <th>Status</th>

            </tr>

        </thead>

        <tbody>

            ${tableRows}

            ${metricRow(
                WORKFLOW_CONFIG.displayName,
                workflowMetric,
                WORKFLOW_CONFIG.threshold
            )}
            <tr
                style="
                    background:#f3f4f6;
                    font-weight:bold;
                "
            >

                <td colspan="8">
                    Overall Result
                </td>

                <td>

                    <span
                        class="status-pill"
                        style="
                            background:
                            ${overallStatus === 'PASSED'
                                ? '#22c55e'
                                : '#ef4444'}
                        "
                    >

                        ${overallStatus}

                    </span>

                </td>

            </tr>

        </tbody>

    </table>

    <div class="footer">
        Aderant | Milana Performance Engineering Report | QA Automation Team
    </div>

</div>

<!-- CHART SCRIPT -->

<script>

const ctx =
    document.getElementById('responseChart');

new Chart(ctx, {

    type: 'bar',

    data: {

        labels: ${JSON.stringify(chartLabels)},

        datasets: [{

            label: 'P95 Response Time (ms)',

            data: ${JSON.stringify(chartData)},

            backgroundColor:
                ${JSON.stringify(chartColors)},

            borderRadius: 10

        }]
    },

    options: {

        responsive: true,
        maintainAspectRatio: false,

        plugins: {

            legend: {
                display: true
            }
        },

        scales: {

            y: {

                beginAtZero: true,

                title: {

                    display: true,

                    text: 'Response Time (ms)'
                }
            }
        }
    }
});

</script>

</body>

</html>
`;

// =========================
// Email Summary JSON
// =========================
const successRate =
    totalRequests > 0
        ? (
            ((totalRequests - failedRequests) /
                totalRequests) * 100
          ).toFixed(2)
        : '0.00';

const summaryJson = {

    status: overallStatus,

    environment,

    vus: __ENV.VUS || 1,

    iterations: __ENV.ITERATIONS || 1,

    totalRequests,

    failedRequests,

    slaBreaches,

    successRate,

    slaCompliance,

    avgResponse,

    p95Response,

    maxWorkflowDuration: duration,

    testDuration: testDurationSeconds,

    executedAt: new Date().toLocaleString(),

    breaches: breachList
};

// =========================
// Return Outputs
// =========================

return {

    [`K6-Performance/reports/milana-custom-report-${timestamp}.html`]:
        html,

    [`K6-Performance/reports/performance-summary.json`]:
        JSON.stringify(summaryJson, null, 2),

    stdout: textSummary(data, {
        indent: ' ',
        enableColors: true
    })
};
}