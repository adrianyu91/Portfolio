'use client';

import { FormEvent, useEffect, useState } from 'react';
import emailjs from '@emailjs/browser';
import { ui } from '../content';

const fields = [
  { name: 'user_name', label: ui.form.name, type: 'text', autoComplete: 'name' },
  { name: 'user_email', label: ui.form.email, type: 'email', autoComplete: 'email' },
  { name: 'user_subject', label: ui.form.subject, type: 'text', autoComplete: 'off' },
];

type Status = 'idle' | 'sending' | 'success' | 'error';

export default function ContactSection() {
  const [status, setStatus] = useState<Status>('idle');
  // Submitting before hydration would put the message in the URL.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const sendEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending') return;
    const form = event.currentTarget;
    setStatus('sending');
    try {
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
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <h2 id="contact-title">{ui.sections.contact}</h2>
      <form onSubmit={sendEmail}>
        {fields.map((field) => (
          <div key={field.name} className={field.name === 'user_subject' ? 'field wide' : 'field'}>
            <label htmlFor={field.name}>{field.label}</label>
            <input
              id={field.name}
              name={field.name}
              type={field.type}
              autoComplete={field.autoComplete}
              required
            />
          </div>
        ))}
        <div className="field wide">
          <label htmlFor="message">{ui.form.message}</label>
          <textarea id="message" name="message" rows={5} required />
        </div>
        <div className="send wide">
          <button type="submit" disabled={!ready} aria-disabled={status === 'sending'}>
            {status === 'sending' ? ui.form.sending : ui.form.send}
          </button>
          <p role="status" className={status === 'error' ? 'failed' : undefined}>
            {status === 'success' && ui.form.success}
            {status === 'error' && ui.form.error}
          </p>
        </div>
      </form>
    </section>
  );
}
