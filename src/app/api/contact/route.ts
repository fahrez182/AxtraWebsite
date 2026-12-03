import { NextResponse } from 'next/server';
import { ContactTicket, getSmtpConfig, sendContactEmail } from '@/lib/mailer';

export const runtime = 'nodejs';

/**
 * Contact form → ticket. Each message gets a ticket number at once; delivery uses SMTP
 * (SMTP_HOST + CONTACT_RECIPIENTS) and/or CONTACT_WEBHOOK_URL. When neither is configured,
 * it logs only to the function logs, which keep it briefly.
 */

const TOPICS = new Set(['bug', 'privacy', 'purchase', 'other']);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Body {
  topic?: unknown;
  email?: unknown;
  message?: unknown;
  lang?: unknown;
  website?: unknown;
}

function ticketId(): string {
  // Time first so tickets sort by arrival; the tail keeps two in one millisecond apart.
  const time = Date.now().toString(36).toUpperCase();
  const tail = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AX-${time}-${tail}`;
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const ticket = ticketId();
  // A filled trap field is a bot: answer as if accepted, keep nothing.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return NextResponse.json({ ticket });
  }

  const topic = typeof body.topic === 'string' && TOPICS.has(body.topic) ? body.topic : 'other';
  const email = typeof body.email === 'string' ? body.email.trim().slice(0, 200) : '';
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 4000) : '';
  const lang = body.lang === 'en' ? 'en' : 'id';
  if (!EMAIL.test(email) || message.length < 10) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }

  const entry: ContactTicket = {
    ticket,
    topic,
    email,
    message,
    lang,
    createdAt: new Date().toISOString(),
  };

  const smtp = getSmtpConfig();
  const hook = process.env.CONTACT_WEBHOOK_URL?.trim();

  if (smtp.status === 'misconfigured') {
    console.error('[contact] SMTP misconfigured:', smtp.reason);
    return NextResponse.json({ error: 'unavailable' }, { status: 502 });
  }

  if (smtp.status === 'unconfigured' && !hook) {
    console.log('[contact]', JSON.stringify(entry));
    return NextResponse.json({ ticket });
  }

  try {
    if (smtp.status === 'configured') {
      await sendContactEmail(smtp.config, entry);
    }
    if (hook) {
      const res = await fetch(hook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });
      if (!res.ok) throw new Error(`webhook ${res.status}`);
    }
  } catch (e) {
    console.error('[contact] delivery failed', ticket, e);
    return NextResponse.json({ error: 'unavailable' }, { status: 502 });
  }
  return NextResponse.json({ ticket });
}
