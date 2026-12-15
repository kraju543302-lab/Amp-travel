import { useEffect, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import api from '../../api/client';
import Field from '../../components/Field';
import { Spinner } from '../../components/Loader';
import { useSettings } from '../../context/SettingsContext';
import { DEFAULT_SETTINGS } from '../../utils/constants';
import { EMAIL_REGEX, errorMessage } from '../../utils/helpers';

export default function AdminSettings() {
  const { settings, refresh } = useSettings();
  const [form, setForm] = useState(settings);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => setForm(settings), [settings]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setSaved(false);
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };
  const cls = (k) => `input ${errors[k] ? 'input-error' : ''}`;

  async function onSubmit(e) {
    e.preventDefault();
    setServerError('');
    setSaved(false);
    const found = {};
    if (!form.company_name?.trim()) found.company_name = 'Company name is required.';
    if (!form.owner_name?.trim()) found.owner_name = 'Owner name is required.';
    if (!/^\+?[\d\s-]{8,16}$/.test(form.phone || '')) found.phone = 'Enter a valid phone number.';
    if (!/^\d{10,15}$/.test(String(form.whatsapp || '').replace(/\D/g, ''))) found.whatsapp = 'Enter WhatsApp number with country code, e.g. 919876543210.';
    if (!EMAIL_REGEX.test(form.email || '')) found.email = 'Enter a valid email.';
    if (form.map_embed_url && !/^https:\/\/www\.google\.com\/maps\/embed/.test(form.map_embed_url.trim())) {
      found.map_embed_url = 'Use the "Embed a map" link from Google Maps (starts with https://www.google.com/maps/embed).';
    }
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload = {};
    Object.keys(DEFAULT_SETTINGS).forEach((k) => (payload[k] = String(form[k] ?? '').trim()));
    setSaving(true);
    try {
      await api.put('/settings', payload);
      await refresh();
      setSaved(true);
    } catch (err) {
      if (err?.response?.data?.errors) setErrors(err.response.data.errors);
      setServerError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Company Settings</h1>
        <p className="text-sm text-slate-500">These details appear in the header, footer, contact page and WhatsApp links.</p>
      </div>
      {serverError && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{serverError}</div>}
      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700" role="status">
          <CheckCircle2 className="h-4 w-4" /> Settings saved. The website now shows the updated details.
        </div>
      )}

      <section className="card space-y-5 p-6">
        <h2 className="text-lg font-bold">Company</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Company name" required htmlFor="company_name" error={errors.company_name}>
            <input id="company_name" className={cls('company_name')} value={form.company_name || ''} onChange={set('company_name')} maxLength={60} />
          </Field>
          <Field label="Tagline" htmlFor="tagline" error={errors.tagline}>
            <input id="tagline" className={cls('tagline')} value={form.tagline || ''} onChange={set('tagline')} maxLength={120} />
          </Field>
        </div>
        <Field label="Short company description" htmlFor="about_text" error={errors.about_text}>
          <textarea id="about_text" rows={4} className={cls('about_text')} value={form.about_text || ''} onChange={set('about_text')} maxLength={1000} />
        </Field>
      </section>

      <section className="card space-y-5 p-6">
        <h2 className="text-lg font-bold">Contact details</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Owner name" required htmlFor="owner_name" error={errors.owner_name}>
            <input id="owner_name" className={cls('owner_name')} value={form.owner_name || ''} onChange={set('owner_name')} maxLength={80} />
          </Field>
          <Field label="Business phone" required htmlFor="phone" error={errors.phone}>
            <input id="phone" type="tel" className={cls('phone')} value={form.phone || ''} onChange={set('phone')} maxLength={20} />
          </Field>
          <Field label="WhatsApp number (with country code)" required htmlFor="whatsapp" error={errors.whatsapp} hint="Digits only, e.g. 919876543210">
            <input id="whatsapp" className={cls('whatsapp')} value={form.whatsapp || ''} onChange={set('whatsapp')} maxLength={20} />
          </Field>
          <Field label="Email" required htmlFor="email" error={errors.email}>
            <input id="email" type="email" className={cls('email')} value={form.email || ''} onChange={set('email')} maxLength={150} />
          </Field>
        </div>
        <Field label="Business address" htmlFor="address" error={errors.address}>
          <textarea id="address" rows={2} className={cls('address')} value={form.address || ''} onChange={set('address')} maxLength={300} />
        </Field>
        <Field label="Working hours" htmlFor="working_hours" error={errors.working_hours}>
          <input id="working_hours" className={cls('working_hours')} value={form.working_hours || ''} onChange={set('working_hours')} maxLength={100} />
        </Field>
        <Field label="Google Maps embed link (optional)" htmlFor="map_embed_url" error={errors.map_embed_url} hint="In Google Maps: Share → Embed a map → copy the src URL. If empty, the address above is used.">
          <input id="map_embed_url" className={cls('map_embed_url')} value={form.map_embed_url || ''} onChange={set('map_embed_url')} maxLength={1000} placeholder="https://www.google.com/maps/embed?pb=..." />
        </Field>
      </section>

      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? <Spinner className="h-4 w-4 !text-white" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
}
