import nodemailer from 'nodemailer';

export interface ContactTicket {
  ticket: string;
  topic: string;
  email: string;
  message: string;
  lang: 'id' | 'en';
  createdAt: string;
}

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  pass?: string;
  from: string;
  envelopeFrom?: string;
  recipients: string[];
}

export type SmtpConfigState =
  | { status: 'unconfigured' }
  | { status: 'misconfigured'; reason: string }
  | { status: 'configured'; config: SmtpConfig };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TOPIC_LABELS: Record<string, string> = {
  bug: 'Bug report',
  privacy: 'Privacy and data',
  purchase: 'Purchase',
  other: 'Other',
};

/**
 * Parses a comma- or semicolon-separated list of recipient email addresses,
 * deduplicating case-insensitively while separating valid and invalid tokens.
 */
export function parseRecipients(raw: string | undefined): { valid: string[]; invalid: string[] } {
  const valid: string[] = [];
  const invalid: string[] = [];
  const seen = new Set<string>();

  for (const part of (raw ?? '').split(/[,;]+/)) {
    const token = part.trim();
    if (!token) continue;
    if (!EMAIL_RE.test(token)) {
      invalid.push(token);
      continue;
    }
    const key = token.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    valid.push(token);
  }

  return { valid, invalid };
}

function resolveFromAddress(smtpFrom: string, user: string): string {
  if (!smtpFrom) return user;
  if (smtpFrom.includes('@')) return smtpFrom;
  if (EMAIL_RE.test(user)) {
    const safeName = smtpFrom.replace(/[\r\n]+/g, ' ').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    return `"${safeName}" <${user}>`;
  }
  return '';
}

/**
 * Resolves SMTP configuration from environment variables without treating
 * default port settings alone as an active SMTP configuration.
 */
export function getSmtpConfig(env: NodeJS.ProcessEnv = process.env): SmtpConfigState {
  const host = env.SMTP_HOST?.trim() ?? '';
  const rawPort = env.SMTP_PORT?.trim() ?? '';
  const rawSecure = env.SMTP_SECURE?.trim().toLowerCase() ?? '';
  const user = env.SMTP_USER?.trim() ?? '';
  const pass = env.SMTP_PASS?.trim() ?? '';
  const smtpFrom = env.SMTP_FROM?.trim() ?? '';
  const rawRecipients = env.CONTACT_RECIPIENTS?.trim() ?? '';

  const hasHost = host.length > 0;
  const hasRawRecipients = rawRecipients.length > 0;
  const hasAuth = user.length > 0 || pass.length > 0;

  if (!hasHost && !hasRawRecipients && !hasAuth) {
    return { status: 'unconfigured' };
  }

  const recipients = parseRecipients(rawRecipients);
  if (recipients.invalid.length > 0) {
    console.warn('[contact] ignoring invalid CONTACT_RECIPIENTS entries:', recipients.invalid.join(', '));
  }

  if (!hasHost) {
    return { status: 'misconfigured', reason: 'SMTP_HOST is missing' };
  }
  if (recipients.valid.length === 0) {
    return { status: 'misconfigured', reason: 'CONTACT_RECIPIENTS has no valid email address' };
  }

  const from = resolveFromAddress(smtpFrom, user);
  if (!from) {
    return {
      status: 'misconfigured',
      reason: 'SMTP_FROM must include an email address (or set SMTP_USER to a valid email)',
    };
  }

  const parsedPort = Number.parseInt(rawPort, 10);
  const port = Number.isInteger(parsedPort) && parsedPort >= 1 && parsedPort <= 65535 ? parsedPort : 587;

  let secure: boolean;
  if (rawSecure === 'true' || rawSecure === '1') {
    secure = true;
  } else if (rawSecure === 'false' || rawSecure === '0') {
    secure = false;
  } else {
    secure = port === 465;
  }

  return {
    status: 'configured',
    config: {
      host,
      port,
      secure,
      user: user || undefined,
      pass: pass || undefined,
      from,
      envelopeFrom: EMAIL_RE.test(user) ? user : undefined,
      recipients: recipients.valid,
    },
  };
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sends a contact form ticket email via SMTP to all configured recipients.
 */
export async function sendContactEmail(config: SmtpConfig, entry: ContactTicket): Promise<void> {
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.user || config.pass ? { user: config.user ?? '', pass: config.pass ?? '' } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const topicLabel = TOPIC_LABELS[entry.topic] ?? entry.topic;
  const subject = `[${entry.ticket}] ${topicLabel} — Axtra MP Contact`;

  const text = [
    `Ticket: ${entry.ticket}`,
    `Topic: ${topicLabel} (${entry.topic})`,
    `Reply-To: ${entry.email}`,
    `Language: ${entry.lang}`,
    `Created At: ${entry.createdAt}`,
    '',
    'Message:',
    entry.message,
  ].join('\n');

  const html = [
    `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.5;color:#111827">`,
    `<h2 style="margin:0 0 12px;font-size:18px">New Contact Ticket: ${escapeHtml(entry.ticket)}</h2>`,
    `<table style="border-collapse:collapse;margin-bottom:16px;font-size:14px">`,
    `<tr><td style="padding:4px 12px 4px 0;color:#6b7280">Topic</td><td><strong>${escapeHtml(topicLabel)}</strong> (${escapeHtml(entry.topic)})</td></tr>`,
    `<tr><td style="padding:4px 12px 4px 0;color:#6b7280">Reply-To</td><td><a href="mailto:${escapeHtml(entry.email)}">${escapeHtml(entry.email)}</a></td></tr>`,
    `<tr><td style="padding:4px 12px 4px 0;color:#6b7280">Language</td><td>${escapeHtml(entry.lang)}</td></tr>`,
    `<tr><td style="padding:4px 12px 4px 0;color:#6b7280">Created At</td><td>${escapeHtml(entry.createdAt)}</td></tr>`,
    `</table>`,
    `<div style="padding:12px 14px;border:1px solid #e5e7eb;border-radius:8px;background:#f9fafb;white-space:pre-wrap;font-size:14px">${escapeHtml(entry.message)}</div>`,
    `</div>`,
  ].join('');

  try {
    await transporter.sendMail({
      from: config.from,
      to: config.recipients,
      envelope: config.envelopeFrom ? { from: config.envelopeFrom, to: config.recipients } : undefined,
      replyTo: entry.email,
      subject,
      text,
      html,
    });
  } finally {
    transporter.close();
  }
}
