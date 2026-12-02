'use client';

import React, { useState } from 'react';
import { DocShell } from './DocShell';
import { useLanguage } from './LanguageProvider';

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent'; ticket: string }
  | { kind: 'error'; message: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactView() {
  const { t, lang } = useLanguage();
  const C = t.contact;
  const [topic, setTopic] = useState(C.topics[0]?.key ?? 'other');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  // Left empty by people; bots that fill every field give themselves away.
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL.test(email.trim()) || message.trim().length < 10) {
      setStatus({ kind: 'error', message: C.invalid });
      return;
    }
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, email: email.trim(), message: message.trim(), lang, website }),
      });
      const data = (await res.json().catch(() => ({}))) as { ticket?: string };
      if (res.ok && data.ticket) {
        setStatus({ kind: 'sent', ticket: data.ticket });
      } else {
        setStatus({ kind: 'error', message: res.status === 400 ? C.invalid : C.failed });
      }
    } catch {
      setStatus({ kind: 'error', message: C.failed });
    }
  }

  return (
    <DocShell>
      <article>
        <h1>{C.title}</h1>
        <p>{C.intro}</p>

        {status.kind === 'sent' ? (
          <p className="contact-sent">
            {C.sent} <strong>{status.ticket}</strong>
          </p>
        ) : (
          <form className="contact-form" onSubmit={submit} noValidate>
            <label>
              <span>{C.topicLabel}</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                {C.topics.map((tp) => (
                  <option key={tp.key} value={tp.key}>
                    {tp.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{C.emailLabel}</span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={200}
                required
              />
              <small>{C.emailHint}</small>
            </label>
            <label>
              <span>{C.messageLabel}</span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={7}
                maxLength={4000}
                required
              />
              <small>{C.messageHint}</small>
            </label>
            <input
              className="contact-trap"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              name="website"
            />
            {status.kind === 'error' && <p className="contact-error">{status.message}</p>}
            <button className="btn-primary" type="submit" disabled={status.kind === 'sending'}>
              {status.kind === 'sending' ? C.sending : C.send}
            </button>
          </form>
        )}
      </article>
    </DocShell>
  );
}
