import { get, post, setBearerToken } from '@/services/ApiService';
import type { AuthConfig, FieldErrors } from '../types';

const fallbackConfig: AuthConfig = { configured: false };

export const fetchAuthConfig = async (): Promise<AuthConfig> => {
  try {
    const response = await get('/api/auth/config');
    return response.data?.configured === true ? response.data : fallbackConfig;
  } catch {
    return fallbackConfig;
  }
};

export const authenticate = async (
  mode: 'login' | 'register',
  body: Record<string, string>,
) => {
  const response = await post(`/api/auth/${mode}`, body);
  setBearerToken(response.data.data.access_token[0]);
  localStorage.removeItem('evenfact_demo');
};

export const exchangeFirebaseToken = async (idToken: string) => {
  const response = await post('/api/auth/firebase', { id_token: idToken });
  setBearerToken(response.data.data.access_token[0]);
  localStorage.removeItem('evenfact_demo');
};

export const openDemo = async () => {
  const response = await post('/api/auth/demo');
  setBearerToken(response.data.data.access_token[0]);
  localStorage.setItem('evenfact_demo', '1');
};

export const forgotPassword = async (email: string) =>
  (await post('/api/auth/forgot', { email })).data as { sent: boolean; message: string };

export const resetPassword = async (body: Record<string, string>) =>
  (await post('/api/auth/reset', body)).data as { message: string };

export const responseErrors = (reason: any): { message?: string; fields: FieldErrors } => {
  const errors = reason?.response?.data?.errors ?? {};
  const fields: FieldErrors = {};
  Object.keys(errors).forEach((key) => {
    if (key in fields || ['name', 'email', 'password', 'password_confirmation'].includes(key)) {
      fields[key as keyof FieldErrors] = Array.isArray(errors[key]) ? errors[key][0] : errors[key];
    }
  });
  return {
    fields,
    message: Object.keys(fields).length ? undefined : reason?.response?.data?.message,
  };
};
