import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Save, X } from 'lucide-react';
import api from '../../api/client';
import ErrorState from '../../components/ErrorState';
import Field from '../../components/Field';
import ImageWithFallback from '../../components/ImageWithFallback';
import { PageLoader, Spinner } from '../../components/Loader';
import { AVAILABILITY, CATEGORIES, FUEL_TYPES } from '../../utils/constants';
import { errorMessage } from '../../utils/helpers';

const MAX_IMAGES = 6;
const MAX_SIZE = 5 * 1024 * 1024;

const EMPTY = {
  name: '',
  model: '',
  category: CATEGORIES[0],
  seats: '4',
  luggage_capacity: '',
  ac: 'true',
  fuel_type: FUEL_TYPES[0],
  price_per_km: '',
  driver_charges: '',
  min_km: '250',
  availability: 'available',
  registration_number: '',
  features: '',
  description: '',
  featured: 'false',
};

export default function AdminVehicleForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [values, setValues] = useState(EMPTY);
  const [existing, setExisting] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (!editing) return;
    api
      .get(`/vehicles/admin/${id}`)
      .then(({ data }) => {
        const v = data.vehicle;
        setValues({
          name: v.name || '',
          model: v.model || '',
          category: v.category,
          seats: String(v.seats),
          luggage_capacity: v.luggage_capacity || '',
          ac: v.ac ? 'true' : 'false',
          fuel_type: v.fuel_type,
          price_per_km: String(v.price_per_km),
          driver_charges: String(v.driver_charges),
          min_km: String(v.min_km),
          availability: v.availability,
          registration_number: v.registration_number || '',
          features: (v.features || []).join('\n'),
          description: v.description || '',
          featured: v.featured ? 'true' : 'false',
        });
        setExisting(v.images || []);
      })
      .catch((err) => setLoadError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [editing, id]);

  const previews = useMemo(() => newFiles.map((f) => ({ file: f, url: URL.createObjectURL(f) })), [newFiles]);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };
  const cls = (k) => `input ${errors[k] ? 'input-error' : ''}`;

  function addFiles(e) {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    const problems = [];
    const accepted = [];
    picked.forEach((f) => {
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) problems.push(`${f.name}: only JPG, PNG or WEBP allowed.`);
      else if (f.size > MAX_SIZE) problems.push(`${f.name}: larger than 5 MB.`);
      else accepted.push(f);
    });
    const room = MAX_IMAGES - existing.length - newFiles.length;
    if (accepted.length > room) problems.push(`You can have at most ${MAX_IMAGES} images per vehicle.`);
    setNewFiles((prev) => [...prev, ...accepted.slice(0, Math.max(room, 0))]);
    setErrors((p) => ({ ...p, images: problems.join(' ') || undefined }));
  }

  function validate() {
    const e = {};
    if (values.name.trim().length < 2) e.name = 'Vehicle name is required.';
    const seats = Number(values.seats);
    if (!Number.isInteger(seats) || seats < 1 || seats > 100) e.seats = 'Seats must be 1 to 100.';
    if (!(Number(values.price_per_km) > 0)) e.price_per_km = 'Enter a price greater than 0.';
    if (values.driver_charges === '' || Number(values.driver_charges) < 0) e.driver_charges = 'Enter driver charges (0 or more).';
    if (!Number.isInteger(Number(values.min_km)) || Number(values.min_km) < 0) e.min_km = 'Enter minimum kilometres (0 or more).';
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    setServerError('');
    const found = validate();
    setErrors((p) => ({ images: p.images, ...found }));
    if (Object.keys(found).length) return;

    const form = new FormData();
    Object.entries(values).forEach(([k, v]) => form.append(k, typeof v === 'string' ? v.trim() : v));
    form.append('existing_images', JSON.stringify(existing));
    newFiles.forEach((f) => form.append('images', f));

    setSaving(true);
    try {
      if (editing) await api.put(`/vehicles/${id}`, form);
      else await api.post('/vehicles', form);
      navigate('/admin/vehicles');
    } catch (err) {
      if (err?.response?.data?.errors) setErrors(err.response.data.errors);
      setServerError(errorMessage(err));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader />;
  if (loadError) return <ErrorState message={loadError} />;

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link to="/admin/vehicles" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-navy-900 hover:text-brand-600">
          <ArrowLeft className="h-4 w-4" /> Back to vehicles
        </Link>
        <h1 className="text-2xl font-bold">{editing ? 'Edit Vehicle' : 'Add New Vehicle'}</h1>
      </div>

      {serverError && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{serverError}</div>}

      <section className="card space-y-5 p-6">
        <h2 className="text-lg font-bold">Basic details</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Vehicle name" required htmlFor="name" error={errors.name}>
            <input id="name" className={cls('name')} value={values.name} onChange={set('name')} placeholder="e.g. Toyota Innova Crysta" maxLength={120} />
          </Field>
          <Field label="Model / year" htmlFor="model" error={errors.model}>
            <input id="model" className={cls('model')} value={values.model} onChange={set('model')} placeholder="e.g. 2.4 GX 2023" maxLength={120} />
          </Field>
          <Field label="Category" required htmlFor="category" error={errors.category}>
            <select id="category" className={cls('category')} value={values.category} onChange={set('category')}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Registration number (private, owner only)" htmlFor="registration_number" error={errors.registration_number}>
            <input id="registration_number" className={cls('registration_number')} value={values.registration_number} onChange={set('registration_number')} placeholder="e.g. BR01 AB 1234" maxLength={30} />
          </Field>
          <Field label="Seating capacity" required htmlFor="seats" error={errors.seats}>
            <input id="seats" type="number" min={1} max={100} className={cls('seats')} value={values.seats} onChange={set('seats')} />
          </Field>
          <Field label="Luggage capacity" htmlFor="luggage_capacity" error={errors.luggage_capacity}>
            <input id="luggage_capacity" className={cls('luggage_capacity')} value={values.luggage_capacity} onChange={set('luggage_capacity')} placeholder="e.g. 3 large bags" maxLength={80} />
          </Field>
          <Field label="AC / Non-AC" htmlFor="ac">
            <select id="ac" className="input" value={values.ac} onChange={set('ac')}>
              <option value="true">AC</option>
              <option value="false">Non-AC</option>
            </select>
          </Field>
          <Field label="Fuel type" htmlFor="fuel_type" error={errors.fuel_type}>
            <select id="fuel_type" className={cls('fuel_type')} value={values.fuel_type} onChange={set('fuel_type')}>
              {FUEL_TYPES.map((f) => <option key={f}>{f}</option>)}
            </select>
          </Field>
        </div>
      </section>

      <section className="card space-y-5 p-6">
        <h2 className="text-lg font-bold">Pricing &amp; availability</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Price per km (INR)" required htmlFor="price_per_km" error={errors.price_per_km}>
            <input id="price_per_km" type="number" min="0" step="0.5" className={cls('price_per_km')} value={values.price_per_km} onChange={set('price_per_km')} />
          </Field>
          <Field label="Driver charges per day (INR)" required htmlFor="driver_charges" error={errors.driver_charges}>
            <input id="driver_charges" type="number" min="0" step="50" className={cls('driver_charges')} value={values.driver_charges} onChange={set('driver_charges')} />
          </Field>
          <Field label="Minimum km per day" required htmlFor="min_km" error={errors.min_km}>
            <input id="min_km" type="number" min="0" step="10" className={cls('min_km')} value={values.min_km} onChange={set('min_km')} />
          </Field>
          <Field label="Availability" htmlFor="availability">
            <select id="availability" className="input" value={values.availability} onChange={set('availability')}>
              {AVAILABILITY.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </Field>
          <Field label="Show on home page" htmlFor="featured">
            <select id="featured" className="input" value={values.featured} onChange={set('featured')}>
              <option value="false">No</option>
              <option value="true">Yes, feature this vehicle</option>
            </select>
          </Field>
        </div>
      </section>

      <section className="card space-y-5 p-6">
        <h2 className="text-lg font-bold">Features &amp; description</h2>
        <Field label="Features and facilities (one per line)" htmlFor="features" error={errors.features}>
          <textarea id="features" rows={5} className={cls('features')} value={values.features} onChange={set('features')} placeholder={'Reclining seats\nUSB charging\nMusic system\nCarrier'} />
        </Field>
        <Field label="Owner's description" htmlFor="description" error={errors.description}>
          <textarea id="description" rows={5} className={cls('description')} value={values.description} onChange={set('description')} maxLength={3000} />
        </Field>
      </section>

      <section className="card space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Photos</h2>
          <span className="text-xs text-slate-500">{existing.length + newFiles.length}/{MAX_IMAGES} &middot; JPG, PNG or WEBP, up to 5 MB each</span>
        </div>
        {errors.images && <p className="text-xs font-medium text-red-600" role="alert">{errors.images}</p>}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {existing.map((img, i) => (
            <div key={img} className="group relative overflow-hidden rounded-xl border border-slate-200">
              <ImageWithFallback src={img} alt="" className="aspect-[4/3] w-full object-cover" />
              {i === 0 && <span className="absolute left-2 top-2 badge bg-navy-900 text-white">Cover</span>}
              <button type="button" onClick={() => setExisting((l) => l.filter((x) => x !== img))} className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white shadow" aria-label="Remove image">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {previews.map((p, i) => (
            <div key={p.url} className="relative overflow-hidden rounded-xl border-2 border-dashed border-brand-500/60">
              <img src={p.url} alt="" className="aspect-[4/3] w-full object-cover" />
              <span className="absolute left-2 top-2 badge bg-brand-500 text-white">New</span>
              <button type="button" onClick={() => setNewFiles((l) => l.filter((_, n) => n !== i))} className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white shadow" aria-label="Remove new image">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {existing.length + newFiles.length < MAX_IMAGES && (
            <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 text-sm text-slate-500 transition hover:border-brand-500 hover:text-brand-600">
              <ImagePlus className="h-7 w-7" />
              Add photos
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={addFiles} />
            </label>
          )}
        </div>
        <p className="text-xs text-slate-500">The first photo is used as the cover image. Without photos a placeholder is shown.</p>
      </section>

      <div className="flex justify-end gap-3">
        <Link to="/admin/vehicles" className="btn-outline">Cancel</Link>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? <Spinner className="h-4 w-4 !text-white" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Vehicle'}
        </button>
      </div>
    </form>
  );
}
