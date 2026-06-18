import http from 'k6/http';
import { logEvent } from '../utils/k6Logger.js';
import { checkResponse, buildValidationConfig } from '../utils/checks.js';
import { logFailedRequest } from '../utils/errorHandler.js';
import { 
    apiDuration,
    apiFailureRate,
    apiSuccessCount 
} from '../utils/customMetrics.js';


export function get({
    endpointName,
    url,
    headers = {},
    tags = {},
    checks = {},
}) {

    logEvent({
        type: 'request',
        endpoint: endpointName,
        url,
        headers,
    });

    const response = http.get(url, {
        headers,
        tags,
    });

    checkResponse(
        response,
        endpointName,
        buildValidationConfig(checks)
    );
    
    // moved response details to unified log file
    logEvent({
        type: 'response',
        endpoint: endpointName,
        status: response.status,
        headers: response.headers,
        bodySnippet: String(response.body || '').slice(0, 500),
    });

    logFailedRequest({
        endpointName,
        url,
        response
    });

    apiDuration.add(response.timings.duration, {
        endpoint: endpointName
    });

    apiFailureRate.add(
        response.status >= 400,
        {
            endpoint: endpointName
        }
    );

    if (response.status < 400) {
        apiSuccessCount.add(1, {
            endpoint: endpointName
        });
    }
        return response;
    }


export function post({
    endpointName,
    url,
    payload = {},
    headers = {},
    tags = {},
    checks = {},
}) {

    logEvent({
        type: 'request',
        endpoint: endpointName,
        url,
        headers,
    });

    const response = http.post(
        url,
        typeof payload === 'string'
            ? payload
            : JSON.stringify(payload),
        {
            headers,
            tags,
        }
    );

   checkResponse(
        response,
        endpointName,
        buildValidationConfig(checks)
    );

    logEvent({
        type: 'response',
        endpoint: endpointName,
        status: response.status,
        headers: response.headers,
        bodySnippet: String(response.body || '').slice(0, 500),
    });

     logFailedRequest({
        endpointName,
        url,
        response
    });

    apiDuration.add(response.timings.duration, {
        endpoint: endpointName
    });

    apiFailureRate.add(
        response.status >= 400,
        {
            endpoint: endpointName
        }
    );

    if (response.status < 400) {
        apiSuccessCount.add(1, {
            endpoint: endpointName
        });
    }
        return response;
    }

export function put({
    endpointName,
    url,
    payload = {},
    headers = {},
    tags = {},
    checks = {},
}) {

    logEvent({
        type: 'request',
        endpoint: endpointName,
        url,
        headers,
    });

    const response = http.put(
        url,
        typeof payload === 'string'
            ? payload
            : JSON.stringify(payload),
        {
            headers,
            tags,
        }
    );

   checkResponse(
        response,
        endpointName,
        buildValidationConfig(checks)
    );

    logEvent({
        type: 'response',
        endpoint: endpointName,
        status: response.status,
        headers: response.headers,
        bodySnippet:
            String(response.body || '').slice(0, 500),
    });

     logFailedRequest({
        endpointName,
        url,
        response
    });

    apiDuration.add(response.timings.duration, {
        endpoint: endpointName
    });

    apiFailureRate.add(
        response.status >= 400,
        {
            endpoint: endpointName
        }
    );

    if (response.status < 400) {
        apiSuccessCount.add(1, {
            endpoint: endpointName
        });
    }

    return response;
}

export function del({
    endpointName,
    url,
    headers = {},
    tags = {},
    checks = {},
}) {

    logEvent({
        type: 'request',
        endpoint: endpointName,
        url,
        headers,
    });

    const response = http.del(
        url,
        null,
        {
            headers,
            tags,
        }
    );

    checkResponse(
        response,
        endpointName,
        buildValidationConfig(checks)
    );

    logEvent({
        type: 'response',
        endpoint: endpointName,
        status: response.status,
        headers: response.headers,
        bodySnippet:
            String(response.body || '').slice(0, 500),
    });

     logFailedRequest({
        endpointName,
        url,
        response
    });

    apiDuration.add(response.timings.duration, {
        endpoint: endpointName
    });

    apiFailureRate.add(
        response.status >= 400,
        {
            endpoint: endpointName
        }
    );

    if (response.status < 400) {
        apiSuccessCount.add(1, {
            endpoint: endpointName
        });
    }

    return response;
}