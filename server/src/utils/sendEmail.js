import env from '../config/env.js';

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';

// Sends one email through Brevo's HTTP API (not SMTP – Render's free tier
// blocks SMTP ports). Uses Node's built-in fetch, so no extra package.
// Throws an Error if Brevo rejects the request, so callers can decide what to do.
const sendEmail = async ({ to, toName, subject, html, text }) => {
  const response = await fetch(BREVO_URL, {
    method: 'POST',
    headers: {
      'api-key': env.brevoApiKey,
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { email: env.senderEmail, name: env.senderName },
      to: [{ email: to, ...(toName ? { name: toName } : {}) }],
      subject,
      htmlContent: html,
      textContent: text, // plain-text version for clients that don't show HTML
    }),
    signal: AbortSignal.timeout(10_000), // give up after 10 seconds
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Brevo email failed (${response.status}): ${details}`);
  }

  return response.json(); // { messageId: '...' }
};

export default sendEmail;
