import env from '../config/env.js';

// Each template returns { subject, html, text } ready for sendEmail().

// Names come from users, so escape them before putting them in HTML
// (otherwise a name like "<a href=...>" would become a real link in the email).
const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Shared layout: simple inline styles, because email apps ignore most CSS.
const layout = (title, bodyHtml) => `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#212529;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:8px;padding:32px;">
      <h2 style="margin-top:0;color:#0d6efd;">${title}</h2>
      ${bodyHtml}
      <hr style="border:none;border-top:1px solid #e9ecef;margin:24px 0;" />
      <p style="font-size:12px;color:#6c757d;margin:0;">${escapeHtml(env.senderName)}</p>
    </div>
  </body>
</html>`;

const button = (url, label) => `
  <p style="margin:24px 0;">
    <a href="${url}" style="background:#0d6efd;color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block;">${label}</a>
  </p>
  <p style="font-size:13px;color:#6c757d;">If the button doesn't work, copy this link into your browser:<br />
    <a href="${url}" style="color:#0d6efd;word-break:break-all;">${url}</a>
  </p>`;

export const verifyEmailTemplate = ({ name, token }) => {
  const url = `${env.appUrl}/verify-email/${token}`;
  return {
    subject: 'Verify your email address',
    html: layout(
      'Confirm your email',
      `<p>Hi ${escapeHtml(name)},</p>
       <p>Thanks for signing up! Please confirm your email address to activate your account.</p>
       ${button(url, 'Verify email')}
       <p style="font-size:13px;color:#6c757d;">This link expires in 24 hours. If you didn't create an account, you can ignore this email.</p>`,
    ),
    text: `Hi ${name},\n\nConfirm your email address by opening this link (valid for 24 hours):\n${url}\n\nIf you didn't create an account, ignore this email.`,
  };
};

export const resetPasswordTemplate = ({ name, token }) => {
  const url = `${env.appUrl}/reset-password/${token}`;
  return {
    subject: 'Reset your password',
    html: layout(
      'Reset your password',
      `<p>Hi ${escapeHtml(name)},</p>
       <p>We received a request to reset your password. Click below to choose a new one.</p>
       ${button(url, 'Reset password')}
       <p style="font-size:13px;color:#6c757d;">This link expires in 30 minutes. If you didn't ask for this, you can ignore this email – your password won't change.</p>`,
    ),
    text: `Hi ${name},\n\nReset your password with this link (valid for 30 minutes):\n${url}\n\nIf you didn't ask for this, ignore this email.`,
  };
};

export const welcomeTemplate = ({ name }) => {
  const url = `${env.appUrl}/login`;
  return {
    subject: 'Welcome to Job Tracker!',
    html: layout(
      `Welcome, ${escapeHtml(name)}!`,
      `<p>Your email is verified and your account is ready.</p>
       <p>You can now:</p>
       <ul>
         <li>Track every job application in one place</li>
         <li>Filter and search by company, role and status</li>
         <li>See your progress on the dashboard</li>
         <li>Get an email reminder the day before each interview</li>
       </ul>
       ${button(url, 'Go to Job Tracker')}
       <p>Good luck with your job search!</p>`,
    ),
    text: `Welcome, ${name}!\n\nYour email is verified and your account is ready. Log in here: ${url}\n\nGood luck with your job search!`,
  };
};
