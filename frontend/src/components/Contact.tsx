import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ApiError, sendMessage } from '../lib/api';
import {
  CONTACT_FIELDS,
  EMPTY_CONTACT_FORM,
  MESSAGE_MAX,
  SUBJECT_MAX,
  firstErrorField,
  validateContactForm,
  type ContactErrors,
  type ContactFormValues,
} from '../lib/contact';
import type { ContactResponse, Profile } from '../types';

interface ContactProps {
  profile: Profile | null;
  inquiry: { subject: string; nonce: number } | null;
}

type SubmitStatus = 'idle' | 'submitting';

export function Contact({ profile, inquiry }: ContactProps) {
  const [form, setForm] = useState<ContactFormValues>(EMPTY_CONTACT_FORM);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState<ContactResponse | null>(null);

  const availability = profile?.availability ?? 'Open to opportunities';
  const location = profile?.location ?? 'Kathmandu, Nepal';
  const submitting = status === 'submitting';

  useEffect(() => {
    if (!inquiry) {
      return;
    }

    setForm((previous) => ({ ...previous, subject: inquiry.subject }));
    setErrors({});
    setSubmitError(null);
    setSuccess(null);
  }, [inquiry]);

  function clearFieldError(field: keyof ContactFormValues) {
    if (field === 'website') {
      return;
    }

    setErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }

      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const field = event.target.name as keyof ContactFormValues;
    const value = event.target.value;

    setForm((previous) => ({ ...previous, [field]: value }));
    setSubmitError(null);
    clearFieldError(field);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    const nextErrors = validateContactForm(form);
    setErrors(nextErrors);
    setSubmitError(null);

    const firstInvalid = firstErrorField(nextErrors);

    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    setStatus('submitting');

    try {
      const response = await sendMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        website: form.website,
      });

      setSuccess(response);
      setForm((previous) => ({
        ...EMPTY_CONTACT_FORM,
        name: previous.name,
        email: previous.email,
      }));
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fields) {
          const nextFieldErrors: ContactErrors = {};

          for (const field of CONTACT_FIELDS) {
            const message = error.fields[field];
            if (message) {
              nextFieldErrors[field] = message;
            }
          }

          setErrors(nextFieldErrors);

          const firstServerError = firstErrorField(nextFieldErrors);
          if (firstServerError) {
            document.getElementById(`contact-${firstServerError}`)?.focus();
          }
        }

        setSubmitError(error.message);
      } else {
        setSubmitError('Something went wrong. Please try again.');
      }
    } finally {
      setStatus('idle');
    }
  }

  function resetForm() {
    setForm(EMPTY_CONTACT_FORM);
    setErrors({});
    setSubmitError(null);
    setSuccess(null);

    window.setTimeout(() => {
      document.getElementById('contact-name')?.focus();
    }, 0);
  }

  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap contact-grid">
        <div className="contact-copy">
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title">
            Have a question?
            <br />
            Let&apos;s talk.
          </h2>
          <p className="contact-copy__lede">
            Share a role, research question or project idea. I usually reply within two working
            days.
          </p>

          <div className="contact-status">
            <span className="status-dot" aria-hidden="true" />
            <div>
              <strong>{availability}</strong>
              <span>{location}</span>
            </div>
          </div>

          <div className="contact-links">
            <a className="text-link" href="mailto:thesogeking098@gmail.com">
              thesogeking098@gmail.com
            </a>
            <a
              className="text-link"
              href="https://github.com/0x6c75666679"
              target="_blank"
              rel="noreferrer"
            >
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="contact-panel">
          {success ? (
            <div className="form-success" role="status" aria-live="polite">
              <span className="form-success__mark" aria-hidden="true">
                ✓
              </span>
              <p className="eyebrow">Message received</p>
              <h3>Thanks, {success.name.split(' ')[0]}.</h3>
              <p>{success.message}</p>
              <p className="form-success__ref">
                <span>Reference</span>
                <code>{success.reference}</code>
              </p>
              <button type="button" className="btn" onClick={resetForm}>
                Send another message
              </button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                {submitError && (
                  <p className="form-error" id="contact-form-error" role="alert">
                    {submitError}
                  </p>
                )}

                <div className="hp" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={handleChange}
                  />
                </div>

                <div className="field">
                  <label htmlFor="contact-name">Name</label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your name"
                    maxLength={80}
                    value={form.name}
                    onChange={handleChange}
                    aria-invalid={errors.name ? true : undefined}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  />
                  {errors.name && (
                    <p className="field__error" id="contact-name-error">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="contact-email">Email</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="you@example.com"
                    maxLength={254}
                    value={form.email}
                    onChange={handleChange}
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  />
                  {errors.email && (
                    <p className="field__error" id="contact-email-error">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="field field--full">
                  <label htmlFor="contact-subject">
                    Subject <span className="field__optional">(optional)</span>
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    placeholder="A short subject"
                    maxLength={SUBJECT_MAX}
                    value={form.subject}
                    onChange={handleChange}
                    aria-invalid={errors.subject ? true : undefined}
                    aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  />
                  {errors.subject && (
                    <p className="field__error" id="contact-subject-error">
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div className="field field--full">
                  <div className="field__label-row">
                    <label htmlFor="contact-message">Message</label>
                    <span className="field__count" id="contact-message-count">
                      {form.message.length} / {MESSAGE_MAX}
                    </span>
                  </div>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={6}
                    placeholder="Tell me about the role, project or question…"
                    maxLength={MESSAGE_MAX}
                    value={form.message}
                    onChange={handleChange}
                    aria-invalid={errors.message ? true : undefined}
                    aria-describedby={`contact-message-count${errors.message ? ' contact-message-error' : ''}`}
                  />
                  {errors.message && (
                    <p className="field__error" id="contact-message-error">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn--solid" disabled={submitting}>
                    {submitting ? (
                      <>
                        <span className="spinner" aria-hidden="true" />
                        Sending…
                      </>
                    ) : (
                      <>
                        Send message
                        <span className="btn__arrow" aria-hidden="true">
                          →
                        </span>
                      </>
                    )}
                  </button>
                  <p className="form-note">Your details are only used to reply to this message.</p>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
