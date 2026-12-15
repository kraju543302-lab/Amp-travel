import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send, UserRound } from 'lucide-react';
import api from '../api/client';
import Field from '../components/Field';
import { Spinner } from '../components/Loader';
import { useSettings } from '../context/SettingsContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { EMAIL_REGEX, PHONE_REGEX, errorMessage, telLink, whatsappLink } from '../utils/helpers';

const EMPTY = { name: '', phone: '', email: '', message: '' };

export default function Contact() {
  const { settings } = useSettings();
  useDocumentTitle('Contact Us', 'Contact AMP TRAVELS by phone, WhatsApp, email or visit our office.');
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [sent, setSent] = useState(false);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };
  const cls = (k) => `input ${errors[k] ? 'input-error' : ''}`;

  function validate() {
    const e = {};
    if (values.name.trim().length < 2) e.name = 'Enter your name.';
    if (!PHONE_REGEX.test(values.phone.trim())) e.phone = 'Enter a valid 10-digit mobile number.';
    if (values.email.trim() && !EMAIL_REGEX.test(values.email.trim())) e.email = 'Enter a valid email address.';
    if (values.message.trim().length < 10) e.message = 'Please write at least 10 characters.';
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    setServerError('');
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try {
      await api.post('/contact', {
        name: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
      });
      setSent(true);
      setValues(EMPTY);
    } catch (err) {
      if (err?.response?.data?.errors) setErrors(err.response.data.errors);
      setServerError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  const mapSrc =
    settings.map_embed_url ||
    `https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`;

  const info = [
    { icon: UserRound, label: 'Owner', value: settings.owner_name },
    { icon: Phone, label: 'Phone', value: settings.phone, href: telLink(settings.phone) },
    { icon: MessageCircle, label: 'WhatsApp', value: 'Chat with us', href: whatsappLink(settings.whatsapp, `Hello ${settings.company_name}`), external: true },
    { icon: Mail, label: 'Email', value: settings.email, href: `mailto:${settings.email}` },
    { icon: MapPin, label: 'Address', value: settings.address },
    { icon: Clock, label: 'Working hours', value: settings.working_hours },
  ].filter((i) => i.value);

  return (
    <>
      <section className="bg-navy-900 py-16 text-center sm:py-20">
        <div className="container-x">
          <h1 className="text-4xl font-extrabold !text-white sm:text-5xl">Contact Us</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/75">We are here to plan your next journey. Reach out any time.</p>
        </div>
      </section>

      <section className="py-16">
        <div className="container-x grid gap-10 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            {info.map(({ icon: IconCmp, label, value, href, external }) => {
              const body = (
                <>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-brand-400">
                    <IconCmp className="h-6 w-6" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs uppercase tracking-wide text-slate-500">{label}</span>
                    <span className="block break-words font-semibold text-navy-900">{value}</span>
                  </span>
                </>
              );
              const base = 'card flex items-center gap-4 p-4';
              return href ? (
                <a key={label} href={href} className={`${base} hover:-translate-y-0.5 hover:border-brand-500/40`} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  {body}
                </a>
              ) : (
                <div key={label} className={base}>{body}</div>
              );
            })}
          </div>

          <div className="lg:col-span-3">
            {sent ? (
              <div className="card p-10 text-center" role="status">
                <CheckCircle2 className="mx-auto h-16 w-16 text-green-500" />
                <h2 className="mt-4 text-2xl font-bold">Message sent!</h2>
                <p className="mt-2 text-slate-600">Thank you for contacting us. We will get back to you shortly.</p>
                <button type="button" className="btn-outline mt-6" onClick={() => setSent(false)}>Send another message</button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="card space-y-5 p-6 sm:p-8">
                <h2 className="text-2xl font-bold">Send us a message</h2>
                {serverError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{serverError}</div>
                )}
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Your Name" required htmlFor="c-name" error={errors.name}>
                    <input id="c-name" className={cls('name')} value={values.name} onChange={set('name')} maxLength={100} autoComplete="name" />
                  </Field>
                  <Field label="Phone Number" required htmlFor="c-phone" error={errors.phone}>
                    <input id="c-phone" type="tel" className={cls('phone')} value={values.phone} onChange={set('phone')} maxLength={16} autoComplete="tel" />
                  </Field>
                </div>
                <Field label="Email (optional)" htmlFor="c-email" error={errors.email}>
                  <input id="c-email" type="email" className={cls('email')} value={values.email} onChange={set('email')} maxLength={150} autoComplete="email" />
                </Field>
                <Field label="Message" required htmlFor="c-message" error={errors.message}>
                  <textarea id="c-message" rows={5} className={cls('message')} value={values.message} onChange={set('message')} maxLength={2000} />
                </Field>
                <button type="submit" className="btn-primary w-full sm:w-auto" disabled={submitting}>
                  {submitting ? <Spinner className="h-4 w-4 !text-white" /> : <Send className="h-4 w-4" />}
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="container-x mt-14">
          <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-card">
            <iframe
              title={`${settings.company_name} location on Google Maps`}
              src={mapSrc}
              className="h-80 w-full sm:h-96"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </>
  );
}
