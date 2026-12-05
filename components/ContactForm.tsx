'use client';

import { useActionState } from 'react';
import { sendMessage, type FormState } from '@/app/actions';

const initial: FormState = { ok: false, message: '' };

export default function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, initial);
  const v = state.values ?? {};

  return (
    <form action={action} className="contact-form">
      <div className="field-row">
        <label>
          Your name
          <input name="name" required minLength={2} maxLength={100} autoComplete="name" defaultValue={v.name ?? ''} />
        </label>
        <label>
          Email address
          <input name="email" type="email" required maxLength={254} autoComplete="email" defaultValue={v.email ?? ''} />
        </label>
      </div>
      <label>
        <span>
          Subject <span className="opt">(optional)</span>
        </span>
        <input name="subject" maxLength={150} defaultValue={v.subject ?? ''} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={10} maxLength={4000} rows={5} defaultValue={v.message ?? ''} />
      </label>
      <input type="text" name="hp" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <div className="form-foot">
        <button type="submit" className="btn btn-solid" disabled={pending}>
          {pending ? 'Sending…' : 'Send Message'}
        </button>
        <p className={`form-msg ${state.message ? (state.ok ? 'ok' : 'err') : ''}`} role="status" aria-live="polite">
          {state.message}
        </p>
      </div>
    </form>
  );
}
