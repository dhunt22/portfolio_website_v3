'use client';

// Copyright (c) 2026 Devin Hunt contact@devinhunt.com

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { SITE_BUTTON, SITE_LINK, SITE_TYPE } from '@/components/site/type';
import { CARD } from '@/lib/card';
import { cn } from '@/lib/utils';

const ENDPOINT = '/__forms.html';
const FORM_NAME = 'say-hi';

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent'; firstName: string } | { kind: 'failed' };

const LABEL = 'grid gap-2 font-site text-site-label font-medium text-ink-strong';
const FIELD =
  'w-full rounded-none border border-ink-muted bg-site-basin px-3.5 font-site text-site-body font-normal text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-ring';

export function SayHiForm({ event }: { event: string }) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const thanks = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (status.kind === 'sent') thanks.current?.focus();
  }, [status.kind]);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const field = (key: string) => String(data.get(key) ?? '').trim();
    const name = field('name');
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: AbortSignal.timeout(15000),
        body: new URLSearchParams({
          'form-name': FORM_NAME,
          name,
          contact: field('contact'),
          remember: field('remember'),
          event,
          subject: name ? `Met at the ${event}: ${name}` : `Met at the ${event}`,
          'bot-field': field('bot-field'),
        }).toString(),
      });
      setStatus(res.ok ? { kind: 'sent', firstName: name.split(/\s+/)[0] } : { kind: 'failed' });
    } catch {
      setStatus({ kind: 'failed' });
    }
  }

  if (status.kind === 'sent') {
    return (
      <p ref={thanks} tabIndex={-1} role="status" className={cn(SITE_TYPE.lead, 'mt-8 outline-none')}>
        {status.firstName ? `Thanks, ${status.firstName}.` : 'Thanks.'} I’ll write back soon.
      </p>
    );
  }

  return (
    <form name={FORM_NAME} method="POST" onSubmit={send} className="mt-8 grid max-w-xl gap-5">
      <input type="hidden" name="form-name" value={FORM_NAME} />
      <input type="hidden" name="event" value={event} />
      <input type="hidden" name="subject" value={`Met at the ${event}`} />
      <p hidden>
        <label>
          Leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <label className={LABEL}>
        Your name
        <input name="name" autoComplete="name" required className={cn(FIELD, 'min-h-13')} />
      </label>
      <label className={LABEL}>
        Email or phone
        <input name="contact" autoComplete="email" required className={cn(FIELD, 'min-h-13')} />
      </label>
      <div className={LABEL}>
        <label htmlFor="remember">What should I remember about you?</label>
        <span id="remember-hint" className="-mt-1 font-normal text-ink-muted">What we talked about, or what you work on.</span>
        <textarea id="remember" name="remember" rows={4} aria-describedby="remember-hint" className={cn(FIELD, 'py-3')} />
      </div>
      {status.kind === 'failed' && (
        <p role="alert" className={SITE_TYPE.body}>
          That didn’t send. Try again, or email me at{' '}
          <a href={`mailto:${CARD.email}`} className={SITE_LINK}>{CARD.email}</a>.
        </p>
      )}
      <button type="submit" disabled={status.kind === 'sending'} className={cn(SITE_BUTTON, 'mt-2 min-h-14 w-full justify-center disabled:opacity-60')}>
        {status.kind === 'sending' ? 'Sending…' : 'Say hi'}
      </button>
    </form>
  );
}
