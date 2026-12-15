import { useState } from 'react';
import { Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import api from '../../api/client';
import ErrorState, { EmptyState } from '../../components/ErrorState';
import Field from '../../components/Field';
import { PageLoader, Spinner } from '../../components/Loader';
import useFetch from '../../hooks/useFetch';
import { SERVICE_ICON_OPTIONS } from '../../utils/constants';
import { errorMessage } from '../../utils/helpers';
import { Icon } from '../../utils/icons';

const EMPTY = { title: '', description: '', icon: 'Car', sort_order: '0', active: 'true' };

export default function AdminServices() {
  const { data, loading, error, reload } = useFetch(async (signal) => (await api.get('/services/admin/all', { signal })).data.services, []);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  function startEdit(s) {
    setEditingId(s.id);
    setForm({ title: s.title, description: s.description || '', icon: s.icon || 'Car', sort_order: String(s.sort_order ?? 0), active: s.active ? 'true' : 'false' });
    setErrors({});
    setServerError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function reset() {
    setEditingId(null);
    setForm(EMPTY);
    setErrors({});
    setServerError('');
  }

  async function onSubmit(e) {
    e.preventDefault();
    setServerError('');
    const found = {};
    if (form.title.trim().length < 2) found.title = 'Title is required.';
    if (form.description.trim().length < 5) found.description = 'Add a short description.';
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      icon: form.icon,
      sort_order: Number(form.sort_order) || 0,
      active: form.active === 'true',
    };
    setSaving(true);
    try {
      if (editingId) await api.put(`/services/${editingId}`, payload);
      else await api.post('/services', payload);
      reset();
      reload();
    } catch (err) {
      if (err?.response?.data?.errors) setErrors(err.response.data.errors);
      setServerError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function remove(s) {
    if (!window.confirm(`Delete service "${s.title}"?`)) return;
    try {
      await api.delete(`/services/${s.id}`);
      if (editingId === s.id) reset();
      reload();
    } catch (err) {
      setServerError(errorMessage(err));
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Services</h1>
        <p className="text-sm text-slate-500">Services shown on the website. Lower order numbers appear first.</p>
      </div>

      <form onSubmit={onSubmit} noValidate className="card space-y-5 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{editingId ? 'Edit service' : 'Add a service'}</h2>
          {editingId && (
            <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-red-600">
              <X className="h-4 w-4" /> Cancel edit
            </button>
          )}
        </div>
        {serverError && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{serverError}</div>}
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Title" required htmlFor="s-title" error={errors.title}>
            <input id="s-title" className={`input ${errors.title ? 'input-error' : ''}`} value={form.title} onChange={set('title')} maxLength={120} />
          </Field>
          <Field label="Icon" htmlFor="s-icon">
            <select id="s-icon" className="input" value={form.icon} onChange={set('icon')}>
              {SERVICE_ICON_OPTIONS.map((i) => <option key={i}>{i}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Description" required htmlFor="s-desc" error={errors.description}>
          <textarea id="s-desc" rows={3} className={`input ${errors.description ? 'input-error' : ''}`} value={form.description} onChange={set('description')} maxLength={500} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Display order" htmlFor="s-order">
            <input id="s-order" type="number" className="input" value={form.sort_order} onChange={set('sort_order')} />
          </Field>
          <Field label="Visible on website" htmlFor="s-active">
            <select id="s-active" className="input" value={form.active} onChange={set('active')}>
              <option value="true">Yes</option>
              <option value="false">No (hidden)</option>
            </select>
          </Field>
        </div>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? <Spinner className="h-4 w-4 !text-white" /> : editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editingId ? 'Update Service' : 'Add Service'}
        </button>
      </form>

      {loading ? (
        <PageLoader />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState title="No services yet" text="Use the form above to add your first service." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((s) => (
            <div key={s.id} className={`card flex gap-4 p-5 ${s.active ? '' : 'opacity-60'}`}>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-brand-400">
                <Icon name={s.icon} className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold">{s.title} {!s.active && <span className="badge ml-1 bg-slate-100 text-slate-500">Hidden</span>}</h3>
                <p className="mt-1 text-sm text-slate-600">{s.description}</p>
                <p className="mt-1 text-xs text-slate-400">Order: {s.sort_order}</p>
              </div>
              <div className="flex shrink-0 flex-col gap-2">
                <button type="button" onClick={() => startEdit(s)} className="btn-outline !px-3 !py-2" aria-label={`Edit ${s.title}`}><Pencil className="h-4 w-4" /></button>
                <button type="button" onClick={() => remove(s)} className="btn-danger !px-3 !py-2" aria-label={`Delete ${s.title}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
