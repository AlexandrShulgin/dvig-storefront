import { isAxiosError } from 'axios';
import { api } from '../instance';

export interface UserProfile {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  middle_name?: string | null;
  full_name?: string;
  initials?: string;
  phone: string;
  avatar: string | null;
  city: string | { id?: number; name?: string; [key: string]: unknown } | null;
  city_id?: number | null;
  birth_date?: string | null;
  birthday?: string | null;
  organization_type?: string | null;
  inn?: string | null;
  kpp?: string | null;
  ogrn?: string | null;
  company_name?: string | null;
  legal_address?: string | null;
  is_verified?: boolean;
  is_staff?: boolean;
  role?: string;
  username: string;
  is_active: boolean;
  is_superuser: boolean;
}

export interface UpdateUserData {
  email?: string;
  first_name?: string;
  last_name?: string;
  middle_name?: string;
  phone?: string;
  city_id?: number | null;
  birth_date?: string | null;
  birthday?: string | null;
  avatar?: File | null;
  organization_type?: string | null;
  inn?: string | null;
  kpp?: string | null;
  ogrn?: string | null;
  company_name?: string | null;
  legal_address?: string | null;
  username?: string;
}

export interface UniqueCheckRequest {
  phone?: string;
  email?: string;
  username?: string;
}

export interface UniqueCheckResponse {
  phone_available: boolean;
  email_available: boolean;
  username_available: boolean;
}

const USER_CACHE_KEY = 'user_me_cache';
const USER_CACHE_TIME_KEY = 'user_me_cache_time';
const USER_CACHE_TTL = 5 * 60 * 1000;

export const getCachedUser = <T = UserProfile>(validateTtl = false): T | null => {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(USER_CACHE_KEY);
    if (!data) return null;
    if (validateTtl) {
      const timeStr = localStorage.getItem(USER_CACHE_TIME_KEY);
      if (!timeStr) return null;
      const age = Date.now() - Number(timeStr);
      if (age > USER_CACHE_TTL) {
        clearCachedUser();
        return null;
      }
    }
    return JSON.parse(data) as T;
  } catch {
    return null;
  }
};

export const setCachedUser = (data: UserProfile) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(data));
    localStorage.setItem(USER_CACHE_TIME_KEY, String(Date.now()));
  } catch {}
};

export const clearCachedUser = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(USER_CACHE_KEY);
    localStorage.removeItem(USER_CACHE_TIME_KEY);
  } catch {}
};

export const getCurrentUser = async (forceRefresh = false): Promise<UserProfile> => {
  if (!forceRefresh) {
    const cached = getCachedUser<UserProfile>(true);
    if (cached) return cached;
  }
  try {
    const { data } = await api.get<UserProfile>('/user/me', {
      skipAuthInterceptor: true,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
      },
      params: forceRefresh ? { _t: Date.now() } : undefined,
    });
    setCachedUser(data);
    return data;
  } catch (err) {
    if (isAxiosError(err) && [401, 403].includes(err.response?.status ?? 0)) {
      clearCachedUser();
    }
    throw err;
  }
};

export const updateCurrentUser = async (userData: UpdateUserData): Promise<UserProfile> => {
  const formData = new FormData();
  
  Object.entries(userData).forEach(([key, value]) => {
    if (value !== undefined) {
      if (key === 'avatar' && value instanceof File) {
        formData.append(key, value);
      } else if (value !== null) {
        formData.append(key, String(value));
      } else {
        formData.append(key, '');
      }
    }
  });

  const { data } = await api.post<UserProfile>('/user/me', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  setCachedUser(data);
  return data;
};

export const checkUnique = async (fields: UniqueCheckRequest): Promise<UniqueCheckResponse> => {
  const { data } = await api.post('/user/check-unique', fields);
  return data;
};
