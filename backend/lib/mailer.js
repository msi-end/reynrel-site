// Email for the partner program (and anything else that needs it later).
//
// Every email is written to `db.data.emailLog` (shown in the admin), and sent only when SMTP is set
// up in backend/.env:
//   SMTP_HOST, SMTP_PORT (587), SMTP_SECURE (true for port 465), SMTP_USER, SMTP_PASS, MAIL_FROM
// Without SMTP the email is kept in the log as "Not sent: email is not set up", so nothing is lost
// and the admin can still see what the person should have received.
//
// To use another provider (an HTTP API instead of SMTP), replace `deliver()` below. Templates live
// in `TEMPLATES` and receive plain data, so their wording can be changed without touching the routes.
import { nanoid } from 'nanoid';
import { db } from '../db/lowdb.js';
import { siteUrl } from './ssr.js';

const LOG_MAX = 1000;
let transport = null;
let transportError = '';

export const emailConfigured = () => !!process.env.SMTP_HOST;

async function getTransport() {
  if (transport || transportError) return transport;
  try {
    const nodemailer = (await import('nodemailer')).default;
    const port = Number(process.env.SMTP_PORT) || 587;
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST, port,
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' } : undefined
    });
  } catch (err) {
    transportError = `Email could not start: ${err.message}. Run npm install in the project folder.`;
  }
  return transport;
}

async function deliver(msg) {
  const t = await getTransport();
  if (!t) throw new Error(transportError || 'Email is not set up');
  const company = db.data.settings?.company?.name || 'Reyven Technologies';
  const from = process.env.MAIL_FROM || `${company} <${process.env.SMTP_USER}>`;
  const replyTo = db.data.settings?.contact?.email || undefined;
  await t.sendMail({ from, replyTo, to: msg.to, subject: msg.subject, text: msg.text, html: msg.html });
}

// ---------- templates ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function layout({ heading, paragraphs = [], button, footer }) {
  const company = db.data.settings?.company?.name || 'Reyven Technologies';
  const phone = db.data.settings?.contact?.phone || '';
  const html = `<!doctype html><html><body style="margin:0;background:#f4f6fb;font-family:Arial,Helvetica,sans-serif;color:#121833">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;border:1px solid #e3e8f2">
<tr><td style="padding:22px 28px;border-bottom:1px solid #eef1f7;font-weight:bold;font-size:16px;color:#2F6BDE">${esc(company)} · Partner Program</td></tr>
<tr><td style="padding:26px 28px">
<h1 style="margin:0 0 14px;font-size:21px;line-height:1.3">${esc(heading)}</h1>
${paragraphs.map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#3b4463">${esc(p)}</p>`).join('\n')}
${button ? `<p style="margin:22px 0"><a href="${esc(button.url)}" style="display:inline-block;background:#2F6BDE;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px">${esc(button.label)}</a></p><p style="margin:0 0 14px;font-size:12px;color:#7a829c">If the button does not work, open this link: ${esc(button.url)}</p>` : ''}
${footer ? `<p style="margin:18px 0 0;font-size:13px;color:#7a829c">${esc(footer)}</p>` : ''}
</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid #eef1f7;font-size:12px;color:#7a829c">${esc(company)}${phone ? ` · ${esc(phone)}` : ''} · ${esc(siteUrl().replace(/^https?:\/\//, ''))}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [heading, '', ...paragraphs.flatMap((p) => [p, '']), button ? `${button.label}: ${button.url}\n` : '', footer || '', '', `${company}${phone ? ` · ${phone}` : ''}`].join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return { html, text };
}

const first = (name) => String(name || '').trim().split(/\s+/)[0] || 'there';

export const TEMPLATES = {
  'partner-application-received': {
    label: 'Application received',
    build: (d) => ({
      subject: 'We received your partner application',
      ...layout({
        heading: `Thank you for applying, ${first(d.name)}.`,
        paragraphs: [
          'We have received your application to become a Reyven software sales partner.',
          'Our team reviews every application by hand. If it is approved, we will call or email you within 2–3 working days to explain the next steps.',
          'You do not need to do anything now.'
        ],
        footer: 'If you did not apply, you can ignore this email.'
      })
    })
  },
  'partner-application-approved': {
    label: 'Application approved',
    build: (d) => ({
      subject: 'Your partner application is approved',
      ...layout({
        heading: `Good news, ${first(d.name)}: your application is approved.`,
        paragraphs: [
          'Our team will contact you shortly by phone or email to talk you through the partner program.',
          'After that call, we will send you a link to a short verification form (Aadhaar card and a photo of yourself) and the online partnership agreement.'
        ]
      })
    })
  },
  'partner-verification-request': {
    label: 'Verification request',
    build: (d) => ({
      subject: 'Complete your partner verification',
      ...layout({
        heading: `${first(d.name)}, one last step before you start.`,
        paragraphs: [
          'Please complete the short verification form. It takes about 3 minutes on your phone. You will need:',
          '• Your Aadhaar card (a photo of the front and back)   • A recent photo of yourself (selfie)   • Your PAN card, if you have it (optional)',
          'You will also read and accept the online partnership agreement.',
          d.note ? `Note from our team: ${d.note}` : ''
        ].filter(Boolean),
        button: { label: 'Complete verification', url: d.link },
        footer: `This link is personal. Please do not share it. It works until ${d.expires}.`
      })
    })
  },
  'partner-verification-received': {
    label: 'Verification received',
    build: (d) => ({
      subject: 'We received your verification documents',
      ...layout({
        heading: `Thank you, ${first(d.name)}.`,
        paragraphs: [
          'We have received your documents and your acceptance of the partnership agreement.',
          'We usually check them within 1–2 working days, then set up your partner account and send you the sign-in link.'
        ]
      })
    })
  },
  'partner-onboarded': {
    label: 'Welcome / onboarding',
    build: (d) => ({
      subject: 'Welcome to the Reyven Partner Program',
      ...layout({
        heading: `Welcome aboard, ${first(d.name)}!`,
        paragraphs: [
          `You are now a Reyven software sales partner. Your partner code is ${d.code}.`,
          'Set your password to open your partner dashboard. There you can add customers you refer, follow each sale and see your earnings.',
          'Your sign-in is your mobile number and the password you choose.'
        ],
        button: { label: 'Set your password', url: d.link },
        footer: `The link works until ${d.expires}. After that, sign in at ${siteUrl()}/partner or ask us for a new link.`
      })
    })
  },
  'admin-partner-application': {
    label: 'New application (to you)',
    build: (d) => ({
      subject: `New partner application: ${d.name}`,
      ...layout({
        heading: 'New partner application',
        paragraphs: [`${d.name} · ${d.phone}${d.email ? ` · ${d.email}` : ''}`, `${d.occupation}${d.city ? ` · ${d.city}` : ''}`],
        button: { label: 'Open in the admin', url: d.link }
      })
    })
  },
  'admin-partner-verification': {
    label: 'Documents submitted (to you)',
    build: (d) => ({
      subject: `Verification submitted: ${d.name}`,
      ...layout({
        heading: `${d.name} sent their verification documents`,
        paragraphs: ['Check the documents and onboard the partner.'],
        button: { label: 'Review documents', url: d.link }
      })
    })
  }
};

/**
 * Write an email to the log and send it (without waiting). Call before `db.write()` so the log
 * entry is saved with the change. `partnerId` links it to a partner in the admin.
 */
export function sendEmail(template, to, data = {}, { partnerId = '' } = {}) {
  const t = TEMPLATES[template];
  if (!t || !to) return null;
  const msg = { to: String(to).trim(), ...t.build(data) };
  const entry = {
    id: nanoid(10), template, label: t.label, to: msg.to, subject: msg.subject, text: msg.text, partnerId,
    status: emailConfigured() ? 'sending' : 'not-sent', error: emailConfigured() ? '' : 'Email is not set up (SMTP_HOST in backend/.env)',
    createdAt: new Date().toISOString()
  };
  db.data.emailLog ||= [];
  db.data.emailLog.push(entry);
  if (db.data.emailLog.length > LOG_MAX) db.data.emailLog.splice(0, db.data.emailLog.length - LOG_MAX);
  if (emailConfigured()) {
    deliver(msg)
      .then(() => { entry.status = 'sent'; entry.sentAt = new Date().toISOString(); })
      .catch((err) => { entry.status = 'failed'; entry.error = String(err.message || err).slice(0, 300); console.error(`Email "${template}" to ${msg.to} failed:`, entry.error); })
      .finally(() => db.write().catch(() => {}));
  }
  return entry;
}

/** Where admin notifications go: Partner program settings, else the website contact email. */
export function adminEmail() {
  return db.data.partnerProgram?.notifyEmail || db.data.settings?.contact?.email || '';
}
