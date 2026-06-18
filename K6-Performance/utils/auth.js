// K6 auth helper: load tokens from auth.json and build headers
// Note: k6 provides a global open() in init context; no import needed.

export function loadAuthTokens() {
  const candidatePaths = [];
  try {
    // Resolve relative to this module to avoid open() cwd ambiguity in k6.
    candidatePaths.push(import.meta.resolve('../../auth.json'));
    candidatePaths.push(import.meta.resolve('../auth.json'));
    candidatePaths.push(import.meta.resolve('./auth.json'));
  } catch (_) {
    // Ignore resolve failures and continue with plain relative fallbacks.
  }
  candidatePaths.push('../../auth.json');
  candidatePaths.push('../auth.json');
  candidatePaths.push('./auth.json');

  try {
    let parsed = null;
    for (const p of candidatePaths) {
      try {
        const raw = open(p);
        parsed = JSON.parse(raw);
        break;
      } catch (_) {
        // Try next candidate path.
      }
    }

    const { authorization, ['x-auth']: xauth } = parsed || {};
    if (!authorization || !xauth) {
      throw new Error('auth.json missing x-auth or authorization');
    }
    return { authorization, xauth };
  } catch (err) {
    // In k6, console.error is available
    console.error(`Failed to read tokens from known auth.json paths: ${err.message}`);
    return { authorization: null, xauth: null };
  }
}

export function buildDefaultHeaders({ authorization, xauth }) {
  const headers = {
    'Content-Type': 'application/json',
  };
  // Always include Bearer token for standard auth
  headers['Authorization'] = `Bearer ${authorization}`;
  // Include custom app tokens as required by APIs
  headers['x-auth'] = `Bearer ${xauth}`;
  return headers;
}

export function assertTokens(tokens) {
  if (!tokens.authorization || !tokens.xauth) {
    throw new Error('Auth tokens not available; run global-setup to generate auth.json.');
  }
}