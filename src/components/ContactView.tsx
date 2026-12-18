'use client';

import React, { useEffect, useRef, useState } from 'react';
import { DocShell } from './DocShell';
import { Icon } from './Icon';
import { useLanguage } from './LanguageProvider';
import { LoadingBars } from './LoadingBars';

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
  const [topicOpen, setTopicOpen] = useState(false);
  const selectWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!topicOpen) return;
    const onDown = (e: Event) => {
      if (selectWrapRef.current && !selectWrapRef.current.contains(e.target as Node)) {
        setTopicOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTopicOpen(false);
    };
    const usePointer = typeof window.PointerEvent !== 'undefined';
    if (usePointer) {
      document.addEventListener('pointerdown', onDown);
    } else {
      document.addEventListener('touchstart', onDown, { passive: true });
      document.addEventListener('mousedown', onDown);
    }
    document.addEventListener('keydown', onKey);
    return () => {
      if (usePointer) {
        document.removeEventListener('pointerdown', onDown);
      } else {
        document.removeEventListener('touchstart', onDown);
        document.removeEventListener('mousedown', onDown);
      }
      document.removeEventListener('keydown', onKey);
    };
  }, [topicOpen]);

  const activeTopic = C.topics.find((tp) => tp.key === topic) ?? C.topics[0];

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
            <div className="contact-field">
              <span className="contact-label">{C.topicLabel}</span>
              <div className="select-wrap" ref={selectWrapRef}>
                <button
                  type="button"
                  className={topicOpen ? 'select-trigger open' : 'select-trigger'}
                  aria-haspopup="listbox"
                  aria-expanded={topicOpen}
                  onClick={() => setTopicOpen((v) => !v)}
                >
                  <span>{activeTopic?.label}</span>
                  <Icon name="chevronDown" size={16} className={topicOpen ? 'chev rot' : 'chev'} />
                </button>
                <div
                  className={topicOpen ? 'select-menu open' : 'select-menu'}
                  role="listbox"
                  aria-label={C.topicLabel}
                >
                  {C.topics.map((tp, idx) => {
                    const selected = tp.key === topic;
                    return (
                      <button
                        key={tp.key}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className={selected ? 'select-option on' : 'select-option'}
                        style={{ '--stagger': idx } as React.CSSProperties}
                        onClick={() => {
                          setTopic(tp.key);
                          setTopicOpen(false);
                        }}
                      >
                        <span>{tp.label}</span>
                        {selected && <Icon name="check" size={15} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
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
              {status.kind === 'sending' ? (
                <>
                  <LoadingBars size="sm" />
                  <span>{C.sending}</span>
                </>
              ) : (
                C.send
              )}
            </button>
          </form>
        )}
      </article>
    </DocShell>
  );
}
