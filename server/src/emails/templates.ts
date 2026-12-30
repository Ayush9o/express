import type { EmailMessage } from '../service/email.service';

type Template = Omit<EmailMessage, 'to'>;

// A user picks their own name, so it must never be treated as HTML.
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function button(url: string, label: string): string {
  return `<a href="${url}" style="display:inline-block;padding:10px 18px;background:#0d9488;color:#ffffff;text-decoration:none;border-radius:6px;font-family:sans-serif">${label}</a>`;
}

function layout(body: string): string {
  return `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;color:#111827">
  <h2 style="color:#0d9488">TaskFlow</h2>
  ${body}
  <p style="color:#6b7280;font-size:12px;margin-top:32px">If you didn't ask for this, you can ignore this email.</p>
</div>`;
}

export function verifyEmailTemplate(name: string, url: string): Template {
  return {
    subject: 'Verify your TaskFlow email',
    html: layout(`<p>Hi ${escapeHtml(name)},</p>
  <p>Welcome to TaskFlow! Please confirm your email address.</p>
  <p>${button(url, 'Verify email')}</p>
  <p style="font-size:12px;color:#6b7280">This link expires in 24 hours.</p>`),
    text: `Hi ${name},\n\nWelcome to TaskFlow! Confirm your email: ${url}\n\nThis link expires in 24 hours.`,
  };
}

export function resetPasswordTemplate(name: string, url: string): Template {
  return {
    subject: 'Reset your TaskFlow password',
    html: layout(`<p>Hi ${escapeHtml(name)},</p>
  <p>Someone asked to reset your password. Click below to choose a new one.</p>
  <p>${button(url, 'Reset password')}</p>
  <p style="font-size:12px;color:#6b7280">This link expires in 30 minutes.</p>`),
    text: `Hi ${name},\n\nReset your password: ${url}\n\nThis link expires in 30 minutes.`,
  };
}
