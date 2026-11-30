'use client';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { contactPage } from '@/content/contact';
import { serviceOptions } from '@/content/services';
import { propertyTypes, quoteSchema, type QuoteField } from '@/lib/quote-schema';

type Status = 'idle' | 'loading' | 'success' | 'error';
type Errors = Partial<Record<QuoteField, string>>;

const FIELD_ORDER: QuoteField[] = ['name', 'phone', 'email', 'location', 'service', 'propertyType', 'message'];

const fieldCls = (invalid: boolean) =>
  'type-body-lg w-full rounded-none border-0 border-b bg-transparent px-0 py-3 text-ink placeholder:text-ink-50 focus:outline-none focus-visible:outline-none focus:ring-0 transition-colors ' +
  (invalid ? 'border-error' : 'border-ink-10 hover:border-ink-50 focus:border-ink');

export function QuoteForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Errors>({});
  const form = useRef<HTMLFormElement>(null);
  const success = useRef<HTMLDivElement>(null);
  const { form: copy } = contactPage;

  const read = () => {
    const fd = new FormData(form.current!);
    const get = (k: string) => (fd.get(k) as string | null) ?? '';
    return {
      name: get('name'),
      phone: get('phone'),
      email: get('email') || undefined,
      location: get('location'),
      service: get('service'),
      propertyType: get('propertyType'),
      message: get('message') || undefined,
      company: get('company'),
    };
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'loading') return;
    const data = read();
    // honeypot filled → almost certainly a bot: show success, send nothing
    if (data.company) {
      setStatus('success');
      return;
    }
    const parsed = quoteSchema.safeParse(data);
    if (!parsed.success) {
      const errs: Errors = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as QuoteField;
        if (k && !errs[k]) errs[k] = issue.message;
      }
      setErrors(errs);
      const first = FIELD_ORDER.find((k) => errs[k]);
      if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setStatus('loading');
    try {
      const res = await fetch('/api/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(parsed.data) });
      if (!res.ok) throw new Error('Request failed');
      setStatus('success');
      requestAnimationFrame(() => success.current?.focus());
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div ref={success} tabIndex={-1} role="status" className="border-t border-ink-10 pt-u-48 outline-none">
        <p className="type-label">{copy.label}</p>
        <p className="type-display-lg mt-u-24">{copy.success.title}</p>
        <p className="type-body-lg mt-u-24">{copy.success.text}</p>
      </div>
    );
  }

  const err = (k: QuoteField) =>
    errors[k] ? (
      <p id={`${k}-error`} className="type-body mt-2 text-error-ink">
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: QuoteField) => ({ 'aria-invalid': !!errors[k] || undefined, 'aria-describedby': errors[k] ? `${k}-error` : undefined });
  const label = (k: string, text: string, required = false) => (
    <label htmlFor={k} className="type-label-muted text-ink-60">
      {text}
      {required ? <span aria-hidden="true"> *</span> : <span className="normal-case"> (optional)</span>}
    </label>
  );

  return (
    <form ref={form} noValidate onSubmit={onSubmit} aria-labelledby="quote-form-title" className="border-t border-ink-10 pt-u-24">
      <h2 id="quote-form-title" className="type-label">
        {copy.label}
      </h2>
      <p className="type-body mt-2 text-ink-60">Fields marked * are required.</p>

      <div className="mt-u-32 grid grid-cols-1 gap-x-grid gap-y-u-32 sm:grid-cols-2">
        <div className="sm:col-span-2">
          {label('name', 'Name', true)}
          <input id="name" name="name" type="text" autoComplete="name" required className={fieldCls(!!errors.name)} {...a11y('name')} />
          {err('name')}
        </div>
        <div>
          {label('phone', 'Phone', true)}
          <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required className={fieldCls(!!errors.phone)} {...a11y('phone')} />
          {err('phone')}
        </div>
        <div>
          {label('email', 'Email')}
          <input id="email" name="email" type="email" autoComplete="email" className={fieldCls(!!errors.email)} {...a11y('email')} />
          {err('email')}
        </div>
        <div className="sm:col-span-2">
          {label('location', 'City / ZIP', true)}
          <input id="location" name="location" type="text" autoComplete="postal-code" required className={fieldCls(!!errors.location)} {...a11y('location')} />
          {err('location')}
        </div>
        <div>
          {label('service', 'Service', true)}
          <select id="service" name="service" required defaultValue="" className={fieldCls(!!errors.service) + ' appearance-none bg-[length:10px] bg-[right_center] bg-no-repeat'} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%23211A19' fill='none'/%3E%3C/svg%3E\")" }} {...a11y('service')}>
            <option value="" disabled>
              Choose…
            </option>
            {serviceOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {err('service')}
        </div>
        <fieldset {...a11y('propertyType')}>
          <legend className="type-label-muted text-ink-60">
            Property type<span aria-hidden="true"> *</span>
          </legend>
          <div className="mt-3 flex gap-u-24">
            {propertyTypes.map((t, i) => (
              <label key={t} className="type-body-lg flex cursor-pointer items-center gap-2">
                <input type="radio" name="propertyType" value={t} defaultChecked={i === 0} className="h-4 w-4 accent-ink" />
                {t}
              </label>
            ))}
          </div>
          {err('propertyType')}
        </fieldset>
        <div className="sm:col-span-2">
          {label('message', 'Message')}
          <textarea id="message" name="message" rows={4} className={fieldCls(!!errors.message) + ' resize-y'} placeholder="Tell us about the room, the roof, or the problem." {...a11y('message')} />
          {err('message')}
        </div>
        {/* honeypot: hidden from people and assistive tech; bots tend to fill it */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="company">Company</label>
          <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      <div className="mt-u-48 flex flex-wrap items-center gap-u-24">
        <Button type="submit" label={status === 'loading' ? copy.sending : copy.submit} tone="dark" arrow disabled={status === 'loading'} className="min-w-[12rem] disabled:cursor-wait disabled:opacity-80" />
        <p className="sr-only" aria-live="polite">
          {status === 'loading' ? copy.sending : ''}
        </p>
      </div>
      {status === 'error' && (
        <p role="alert" className="type-body-lg mt-u-24 text-error-ink">
          {copy.error}
        </p>
      )}
    </form>
  );
}
