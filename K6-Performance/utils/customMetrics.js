import {
    Trend,
    Rate,
    Counter
} from 'k6/metrics';

// =========================
// Custom Metrics
// =========================

export const apiDuration =
    new Trend('api_duration');

export const apiFailureRate =
    new Rate('api_failure_rate');

export const apiSuccessCount =
    new Counter('api_success_count');

// =========================
// Utility Functions
// =========================

export function getMetricValue(metric, stat) {

    if (!metric || !metric.values) {
        return '0.00';
    }

    return Number(
        metric.values[stat] || 0
    ).toFixed(2);
}

// =========================
// Status Logic
// =========================

export function getStatus(value, threshold) {

    const num = Number(value);

    if (num <= threshold) {
        return 'PASS';
    }

    if (num <= threshold * 1.5) {
        return 'WARNING';
    }

    return 'FAIL';
}

export function getStatusColor(status) {

    switch (status) {

        case 'PASS':
            return '#22c55e';

        case 'WARNING':
            return '#f59e0b';

        case 'FAIL':
            return '#ef4444';

        default:
            return '#6b7280';
    }
}

// =========================
// HTML Table Row Generator
// =========================

export function metricRow(
    name,
    metric,
    threshold = 3000
) {

    const avg =
        getMetricValue(metric, 'avg');

    const min =
        getMetricValue(metric, 'min');

    const median =
        getMetricValue(metric, 'med');

    const max =
        getMetricValue(metric, 'max');

    const p90 =
        getMetricValue(metric, 'p(90)');

    const p95 =
        getMetricValue(metric, 'p(95)');

    const status =
        getStatus(p95, threshold);

    const statusColor =
        getStatusColor(status);

    // Optional row highlighting
    const rowStyle =
        status === 'FAIL'
            ? 'background:#fef2f2;'
            : status === 'WARNING'
                ? 'background:#fffbeb;'
                : '';

    return `
        <tr style="${rowStyle}">

            <td>${name}</td>

            <td>${avg}</td>

            <td>${min}</td>

            <td>${median}</td>

            <td>${max}</td>

            <td>${p90}</td>

            <td>${p95}</td>

            <td>${threshold} ms</td>

            <td>

                <span
                    class="status-pill"
                    style="background:${statusColor}"
                >

                    ${status}

                </span>

            </td>

        </tr>
    `;
}