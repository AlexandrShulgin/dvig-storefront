import axios, { type AxiosRequestConfig } from 'axios';

declare module 'axios' {
  interface AxiosRequestConfig {
    skipAuthInterceptor?: boolean;
    _is304Retry?: boolean;
    _isCsrfRetry?: boolean;
  }
}

const internalApiOrigin = 'http://django-web:8000';

const publicApiUrl = process.env.NEXT_PUBLIC_API_URL || '/api';
const baseURL = typeof window !== 'undefined'
  ? publicApiUrl
  : new URL(
      process.env.INTERNAL_API_URL || process.env.API_URL || publicApiUrl,
      `https://${process.env.NEXT_PUBLIC_HOSTNAME || 'dvig.su'}`,
    ).href;

const getTwaHeaders = () => {
  if (typeof window === 'undefined') return {};

  const params = new URLSearchParams(window.location.search);
  let version = params.get('twa_version');
  try {
    if (params.get('source') === 'twa' && version && /^\d{1,10}$/.test(version)) {
      window.sessionStorage.setItem('dvig:twa-version', version);
    } else {
      version = window.sessionStorage.getItem('dvig:twa-version');
    }
  } catch {
    if (params.get('source') !== 'twa') return {};
  }

  if (!version || !/^\d{1,10}$/.test(version)) return {};
  return {
    'X-DVIG-Client': 'twa',
    'X-DVIG-Client-Version': version,
  };
};

const getCookie = (name: string) => {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift();
  return null;
};

export const api = axios.create({
  baseURL,
  withCredentials: true,
  ...(typeof window === 'undefined' && process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true'
    ? {
        adapter: 'fetch',
        env: {
          fetch: (input: RequestInfo | URL, init?: RequestInit) => {
            const runtime = globalThis as typeof globalThis & { dvigCatalogFetch?: typeof fetch };
            return (runtime.dvigCatalogFetch ?? globalThis.fetch)(input, init);
          },
        },
      }
    : {}),
});

let memoryCsrfToken: string | null = null;
let csrfPromise: Promise<string | null> | null = null;

export const setMemoryCsrfToken = (token: string | null) => {
  memoryCsrfToken = token;
};

export const clearMemoryCsrfToken = () => {
  memoryCsrfToken = null;
};

export const getCsrfToken = async (): Promise<string | null> => {
  if (typeof window === 'undefined') return null;
  const cookieToken = getCookie('csrftoken');
  if (cookieToken) {
    memoryCsrfToken = cookieToken;
    return cookieToken;
  }
  if (memoryCsrfToken) return memoryCsrfToken;

  if (!csrfPromise) {
    csrfPromise = (async () => {
      try {
        const res = await axios.get(`${baseURL}/system/csrf`, {
          withCredentials: true,
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache',
            ...getTwaHeaders(),
          },
        });
        const fetchedToken = res.data?.csrfToken || getCookie('csrftoken');
        if (fetchedToken) {
          memoryCsrfToken = fetchedToken;
          return fetchedToken;
        }
      } catch (e) {
        console.warn('Failed to fetch CSRF token:', e);
      } finally {
        csrfPromise = null;
      }
      return getCookie('csrftoken') || memoryCsrfToken || null;
    })();
  }

  return csrfPromise;
};

api.interceptors.request.use(async (config) => {
  if (
    typeof window === 'undefined' &&
    config.baseURL === internalApiOrigin + '/api' &&
    new URL(api.getUri({ ...config, params: undefined })).origin === internalApiOrigin
  ) {
    config.headers.set('X-DVIG-Client', 'dvig-frontend');
    config.headers.set('X-Forwarded-Proto', 'https');
    const beforeRedirect = config.beforeRedirect;
    config.beforeRedirect = (options, responseDetails) => {
      if (options.protocol !== 'http:' || options.hostname !== 'django-web' || Number(options.port) !== 8000) {
        delete options.headers['X-DVIG-Client'];
        delete options.headers['X-Forwarded-Proto'];
      }
      beforeRedirect?.(options, responseDetails);
    };
  }
  for (const [name, value] of Object.entries(getTwaHeaders())) {
    config.headers.set(name, value);
  }
  const method = config.method?.toLowerCase() || '';
  const mutatingMethods = ['post', 'put', 'patch', 'delete'];

  let token = getCookie('csrftoken');

  if (!token && mutatingMethods.includes(method)) {
    token = await getCsrfToken();
  } else if (!token && memoryCsrfToken) {
    token = memoryCsrfToken;
  }

  if (token) {
    config.headers['X-CSRFToken'] = token;
  }
  if (method === 'get') {
    config.headers['Cache-Control'] = 'no-cache';
    config.headers['Pragma'] = 'no-cache';
  }
  return config;
});

const appendCacheBuster = (config: AxiosRequestConfig) => {
  if (config.params instanceof URLSearchParams) {
    config.params.set('_t', String(Date.now()));
  } else if (config.params && typeof config.params === 'object') {
    config.params = {
      ...config.params,
      _t: Date.now(),
    };
  } else {
    config.params = { _t: Date.now() };
  }
  config.headers = {
    ...config.headers,
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0',
  };
};

api.interceptors.response.use(
  (response) => {
    if (
      (response.status === 304 || (response.status === 200 && response.data === '')) &&
      response.config.method?.toLowerCase() === 'get'
    ) {
      const config = { ...response.config };
      if (!config._is304Retry) {
        config._is304Retry = true;
        appendCacheBuster(config);
        return api.request(config);
      }
    }
    return response;
  },
  async (error: unknown) => {
    if (!axios.isAxiosError<{ error?: { code?: string } }>(error)) return Promise.reject(error);
    const status = error.response?.status || error.status;
    const config = error.config;

    if (status === 403 && error.response?.data?.error?.code === 'csrf_invalid') {
      if (config && !config._isCsrfRetry) {
        clearMemoryCsrfToken();
        config._isCsrfRetry = true;
        return api.request(config);
      }
      return Promise.reject(error);
    }

    if (status === 401 || (status === 403 && process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG !== 'true')) {
      const url = String(error.config?.url || '').toLowerCase();
      const isAuthFlowUrl =
        url.includes('/_allauth/') ||
        url.includes('/auth/') ||
        url.includes('/check-unique') ||
        Boolean(error.config?.skipAuthInterceptor);

      if (!isAuthFlowUrl && typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('dvig:session_expired', {
            detail: { status, url: error.config?.url },
          })
        );
      }
    }

    if (status === 304 && error.config?.method?.toLowerCase() === 'get') {
      const config = error.config;
      if (config && !config._is304Retry) {
        config._is304Retry = true;
        appendCacheBuster(config);
        return api.request(config);
      }
    }

    return Promise.reject(error);
  }
);
