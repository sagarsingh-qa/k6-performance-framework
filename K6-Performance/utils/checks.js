import { check } from 'k6';

export function buildValidationConfig(checks = {}) {

  const firstCheck = Object.values(checks)[0];

  return {
    statuses: [200, 201, 204],

    // If a custom body validator is provided, use it; otherwise, default to checking body presence
    validateBody:
      firstCheck
        ? (body, res) => firstCheck(res)
        : undefined,
  };
}

// Reusable response checks with options:
// - statuses: array of allowed HTTP status codes (default [200])
// - validateBody: function to validate body shape/contents (optional)
export function checkResponse(res, label = 'Response', options = {}) {
  const { statuses = [200], validateBody } = options;

  const checks = {
    [`${label} status in ${JSON.stringify(statuses)}`]: (r) => r && statuses.includes(r.status),
  };

  // Default body-present check unless a custom validator is provided
  if (typeof validateBody === 'function') {
    checks[`${label} body valid`] = (r) => {
      try { return validateBody(r.body, r); } catch { return false; }
    };
  } else {
    checks[`${label} body present`] = (r) => r && (typeof r.body === 'string' ? r.body.length > 0 : !!r.body);
  }

  return check(res, checks);
}


// Common reusable body validators

export function validateIsSuccess(body) {

  try {

    const parsed =
      typeof body === 'string'
        ? JSON.parse(body)
        : body;

    return Boolean(parsed?.is_success) === true;

  } catch {

    return false;
  }
}