import nodemailer from 'nodemailer';

let transporterPromise = null;

export function getTransporter() {
  if (transporterPromise) return transporterPromise;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn('[mailer] SMTP credentials missing — emails will be skipped.');
    transporterPromise = Promise.resolve(null);
    return transporterPromise;
  }
  const t = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS }
  });
  transporterPromise = Promise.resolve(t);
  return transporterPromise;
}

export async function sendReminderEmail({ to, subject, body }) {
  const t = await getTransporter();
  if (!t) return { skipped: true };
  const appName = process.env.APP_NAME || 'Tendr';
  return t.sendMail({
    from: `"${appName}" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text: body,
    html: htmlTemplate(subject, body)
  });
}

function htmlTemplate(subject, body) {
  return `
  <div style="font-family:DM Sans,Segoe UI,sans-serif;background:#0a0a0f;padding:24px;color:#f3f3f7;">
    <div style="max-width:480px;margin:0 auto;background:#12121a;border:1px solid #22222e;border-radius:16px;padding:24px;">
      <div style="color:#f97316;font-size:11px;letter-spacing:2px;text-transform:uppercase;">Daily reminder</div>
      <h1 style="margin:8px 0 12px;font-size:22px;">${escapeHtml(subject)}</h1>
      <p style="line-height:1.6;color:#b4b4c4;font-size:14px;margin:0;">${escapeHtml(body)}</p>
      <hr style="border:none;border-top:1px solid #22222e;margin:20px 0;" />
      <a href="${process.env.CLIENT_URL || '#'}" style="color:#f97316;font-size:12px;text-decoration:none;">Open dashboard →</a>
    </div>
  </div>`;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
