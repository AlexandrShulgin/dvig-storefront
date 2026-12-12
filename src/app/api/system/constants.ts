import { api } from '../instance';

export interface SystemConstants {
  TIME_ZONE: string;
  LANGUAGE_CODE: string;
  USE_I18N: boolean;
  USE_TZ: boolean;
  ACCOUNT_LOGIN_METHODS: string[];
  ACCOUNT_SIGNUP_FIELDS: string[];
  HEADLESS_FRONTEND_URLS: {
    account_signup: string;
    account_confirm_email: string;
    account_reset_password: string;
    account_reset_password_from_key: string;
    socialaccount_login_error: string;
  };
  MFA_SUPPORTED_TYPES: string[];
  DADATA_API_TOKEN: string;
  RUSSIA_TIMEZONES: string[];
  CONTACT_PHONE: string;
  CONTACT_VK: string;
  CONTACT_MAX: string;
  CONTACT_TELEGRAM: string;
  CONTACT_WHATSAPP: string;
  VAPID_PUBLIC_KEY: string;
  VAPID_ADMIN_EMAIL: string;
  [key: string]: unknown;
}

export const getSystemConstants = async (): Promise<SystemConstants> => {
  const { data } = await api.get('/system/constants');
  return data;
};
