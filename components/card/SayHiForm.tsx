'use client';

// Copyright (c) 2026 Devin Hunt contact@devinhunt.com
// components/card/SayHiForm.tsx
// The card's Say hi form. Netlify Forms takes the note and emails it to Devin. Netlify learns the form from
// public/__forms.html, which must keep the same field names; a test holds the two together.

import { useState, type FormEvent } from 'react';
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
        body: new URLSearchParams({
          'form-name': FORM_NAME,
          name,
          contact: field('contact'),
          remember: field('remember'),
          event,
          subject: `Met at the ${event}: ${name}`,
          'bot-field': field('bot-field'),
        }).toString(),
      });
      setStatus(res.ok ? { kind: 'sent', firstName: name.split(/\s+/)[0] } : { kind: 'failed' });
    } catch {
      setStatus({ kind: 'failed' });
    }
  }

  if (status.kind === 'sent') {
    return <p role="status" className={cn(SITE_TYPE.lead, 'mt-8')}>Thanks, {status.firstName}. I’ll write back soon.</p>;
  }

  return (
    <form name={FORM_NAME} method="POST" action={ENDPOINT} onSubmit={send} className="mt-8 grid max-w-xl gap-5">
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
      <label className={LABEL}>
        What should I remember about you?
        <span id="remember-hint" className="-mt-1 font-normal text-ink-muted">What we talked about, or what you work on.</span>
        <textarea name="remember" rows={4} aria-describedby="remember-hint" className={cn(FIELD, 'py-3')} />
      </label>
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
