let csrfToken = null;

export function setCsrfToken(token) {
  if (token) csrfToken = token;
}

export async function ensureCsrfToken() {
  if (csrfToken) return csrfToken;
  const res = await fetch('/api/v1/auth/csrf-token', {
    method: 'GET',
    credentials: 'include',
  });
  const data = await res.json();
  csrfToken = data.csrfToken;
  return csrfToken;
}

export async function apiFetch(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const token = await ensureCsrfToken();
    headers['X-CSRF-Token'] = token;
  }

  const response = await fetch(`/api/v1${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (data && data.csrfToken) {
    csrfToken = data.csrfToken;
  }

  if (!response.ok) {
    // If CSRF expired, refresh once automatically on retryable failure
    if (response.status === 403 && data.code === 'CSRF_INVALID' && !options._retried) {
      csrfToken = null;
      await ensureCsrfToken();
      return apiFetch(path, { ...options, _retried: true });
    }
    const err = new Error(data.error || 'Something went wrong. Please try again.');
    err.status = response.status;
    err.fieldErrors = data.fieldErrors || {};
    err.code = data.code;
    throw err;
  }

  return data;
}
