'use client';

import { FormEvent, useState } from 'react';
import { ui } from '../content';

const fields = [
  { name: 'user_name', label: ui.form.name, type: 'text', autoComplete: 'name' },
  { name: 'user_email', label: ui.form.email, type: 'email', autoComplete: 'email' },
  { name: 'user_subject', label: ui.form.subject, type: 'text', autoComplete: 'off' },
];

type Status = 'idle' | 'sending' | 'success' | 'error';

/** Only ever rendered in the browser, inside a screen, so it cannot submit before hydration. */
export default function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');

  const sendEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending') return;
    const form = event.currentTarget;
    setStatus('sending');
    try {
      // Loaded on demand: the package reads localStorage as soon as it is imported, which throws
      // when storage is blocked and would take the whole page down with it.
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.sendForm(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
        form,
        process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!,
      );
      form.reset();
      setStatus('success');
    } catch (error) {
      console.warn('EmailJS send failed', error);
      setStatus('error');
    }
  };

  return (
    <form className="contact" onSubmit={sendEmail}>
      {fields.map((field) => (
        <label key={field.name}>
          {field.label}
          <input name={field.name} type={field.type} autoComplete={field.autoComplete} required />
        </label>
      ))}
      <label>
        {ui.form.message}
        <textarea name="message" rows={4} required />
      </label>
      <div className="row">
        <button type="submit" aria-disabled={status === 'sending'}>
          {status === 'sending' ? ui.form.sending : ui.form.send}
        </button>
        <p role="status" className={status === 'error' ? 'failed' : undefined}>
          {status === 'success' && ui.form.success}
          {status === 'error' && ui.form.error}
        </p>
      </div>
    </form>
  );
}
