import { api } from '../instance';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';


export interface TokenObtainPairInputSchema {
  username?: string;
  email?: string;
  phone?: string;
  password?: string;
}

export interface TokenObtainPairOutputSchema {
  access: string;
  refresh: string;
}

export interface TokenRefreshInputSchema {
  refresh: string;
}

export interface TokenRefreshOutputSchema {
  access: string;
}

export interface TokenVerifyInputSchema {
  token: string;
}

export interface UserSchema {
  id: number;
  username: string;
  email: string;
  phone: string;
  first_name?: string;
  last_name?: string;
  avatar?: string | null;
  is_active?: boolean;
  date_joined?: string;
}

export interface UserUpdateSchema {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
}

export interface CheckUniqueInput {
  username?: string;
  email?: string;
  phone?: string;
}

export interface CheckUniqueOutput {
  is_username_unique?: boolean;
  is_email_unique?: boolean;
  is_phone_unique?: boolean;
}


export const obtainTokenPair = async (payload: TokenObtainPairInputSchema): Promise<TokenObtainPairOutputSchema> => {
  const { data } = await api.post<TokenObtainPairOutputSchema>('/token/pair', payload);
  return data;
};

export const refreshToken = async (payload: TokenRefreshInputSchema): Promise<TokenRefreshOutputSchema> => {
  const { data } = await api.post<TokenRefreshOutputSchema>('/token/refresh', payload);
  return data;
};

export const verifyToken = async (payload: TokenVerifyInputSchema): Promise<{ valid: boolean }> => {
  const { data } = await api.post<{ valid: boolean }>('/token/verify', payload);
  return data;
};

const USER_CACHE_KEY = 'user_me_cache';
const USER_CACHE_TIME_KEY = 'user_me_cache_time';
export const getCachedUser = <T = UserSchema>(): T | null => {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(USER_CACHE_KEY);
    return data ? (JSON.parse(data) as T) : null;
  } catch {
    return null;
  }
};

export const setCachedUser = (data: UserSchema) => {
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

export const getCurrentUser = async (forceRefresh = false): Promise<UserSchema> => {
  if (!forceRefresh) {
    const cached = getCachedUser<UserSchema>();
    if (cached) return cached;
  }
  try {
    const { data } = await api.get<UserSchema>('/user/me');
    setCachedUser(data);
    return data;
  } catch (err) {
    clearCachedUser();
    throw err;
  }
};

export const updateCurrentUser = async (formData: FormData): Promise<UserSchema> => {
  const { data } = await api.post<UserSchema>('/user/me', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  setCachedUser(data);
  return data;
};

export const checkUserUnique = async (payload: CheckUniqueInput): Promise<CheckUniqueOutput> => {
  const { data } = await api.post<CheckUniqueOutput>('/user/check-unique', payload);
  return data;
};


export const useObtainTokenPair = () => {
  return useMutation({
    mutationFn: obtainTokenPair,
  });
};

export const useRefreshToken = () => {
  return useMutation({
    mutationFn: refreshToken,
  });
};

export const useVerifyToken = () => {
  return useMutation({
    mutationFn: verifyToken,
  });
};

export const useGetCurrentUser = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ['user', 'me'],
    queryFn: () => getCurrentUser(),
    enabled,
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
    initialData: () => getCachedUser<UserSchema>() || undefined,
  });
};

export const useUpdateCurrentUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateCurrentUser,
    onSuccess: (data) => {
      setCachedUser(data);
      queryClient.setQueryData(['user', 'me'], data);
    },
  });
};

export const useCheckUserUnique = () => {
  return useMutation({
    mutationFn: checkUserUnique,
  });
};

export * from './cart';
export * from './favorites';
