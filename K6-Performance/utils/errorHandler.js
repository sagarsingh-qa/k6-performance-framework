export function logFailedRequest({
    endpointName,
    url,
    response
}) {

    if (response.status >= 400) {

        console.error(`${endpointName} FAILED`);

        console.error(`URL: ${url}`);

        console.error(`Status: ${response.status}`);

        console.error(`Response: ${response.body}`);
    }
}