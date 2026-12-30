import { api } from '../lib/api';
import type { ApiSuccess } from '../types/api';

// Day 18: the email-link endpoints. Each answers { success, data: null, message }.
type MessageOnly = ApiSuccess<null>;

export async function verifyEmail(token: string) {
  const res = await api.post<MessageOnly>('/auth/verify-email', { token });
  return res.data.message;
}

export async function forgotPassword(email: string) {
  const res = await api.post<MessageOnly>('/auth/forgot-password', { email });
  return res.data.message;
}

export async function resetPassword(input: { token: string; password: string }) {
  const res = await api.post<MessageOnly>('/auth/reset-password', input);
  return res.data.message;
}

export async function resendVerification() {
  const res = await api.post<MessageOnly>('/auth/resend-verification');
  return res.data.message;
}
