'use client';

import { useActionState, useId } from 'react';
import { subscribe, type FormState } from '@/app/actions';

const initial: FormState = { ok: false, message: '' };

export default function NewsletterForm({
  source,
  buttonText = 'Subscribe',
  className = '',
}: {
  source: string;
  buttonText?: string;
  className?: string;
}) {
  const [state, action, pending] = useActionState(subscribe, initial);
  const id = useId();

  return (
    <form action={action} className={`news-form ${className}`}>
      <div className="news-row">
        <label className="sr-only" htmlFor={`${id}-email`}>
          Email address
        </label>
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          placeholder="Email"
          required
          maxLength={254}
          autoComplete="email"
          defaultValue={state.values?.email ?? ''}
        />
        {/* Honeypot: hidden from people, filled in by bots. */}
        <input type="text" name="hp" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        <input type="hidden" name="source" value={source} />
        <button type="submit" className="btn btn-solid" disabled={pending}>
          {pending ? 'Subscribing…' : buttonText}
        </button>
      </div>
      <p className={`form-msg ${state.message ? (state.ok ? 'ok' : 'err') : ''}`} role="status" aria-live="polite">
        {state.message}
      </p>
    </form>
  );
}
