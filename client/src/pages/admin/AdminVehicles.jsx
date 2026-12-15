import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import api from '../../api/client';
import ErrorState, { EmptyState } from '../../components/ErrorState';
import ImageWithFallback from '../../components/ImageWithFallback';
import { PageLoader } from '../../components/Loader';
import useFetch from '../../hooks/useFetch';
import { AVAILABILITY } from '../../utils/constants';
import { errorMessage } from '../../utils/helpers';

function PriceCell({ vehicle, onSaved, onError }) {
  const [value, setValue] = useState(String(vehicle.price_per_km));
  const [saving, setSaving] = useState(false);

  async function save() {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) {
      onError('Enter a valid price per km.');
      setValue(String(vehicle.price_per_km));
      return;
    }
    if (n === Number(vehicle.price_per_km)) return;
    setSaving(true);
    try {
      await api.patch(`/vehicles/${vehicle.id}/quick`, { price_per_km: n });
      onSaved(vehicle.id, { price_per_km: n });
    } catch (err) {
      onError(errorMessage(err));
      setValue(String(vehicle.price_per_km));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex items-center gap-1">
      <span className="text-slate-400">&#8377;</span>
      <input
        type="number"
        min="1"
        step="0.5"
        value={value}
        disabled={saving}
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        aria-label={`Price per km for ${vehicle.name}`}
        className="input !w-24 !px-2 !py-1.5"
      />
      <span className="text-xs text-slate-500">/km</span>
    </div>
  );
}

export default function AdminVehicles() {
  const { data, loading, error, reload, setData } = useFetch(async (signal) => (await api.get('/vehicles/admin/all', { signal })).data.vehicles, []);
  const [notice, setNotice] = useState('');

  const patchLocal = (id, patch) => setData((list) => list.map((v) => (v.id === id ? { ...v, ...patch } : v)));

  async function changeAvailability(vehicle, availability) {
    setNotice('');
    try {
      await api.patch(`/vehicles/${vehicle.id}/quick`, { availability });
      patchLocal(vehicle.id, { availability });
    } catch (err) {
      setNotice(errorMessage(err));
    }
  }

  async function remove(vehicle) {
    if (!window.confirm(`Delete "${vehicle.name}"? This cannot be undone.`)) return;
    setNotice('');
    try {
      await api.delete(`/vehicles/${vehicle.id}`);
      setData((list) => list.filter((v) => v.id !== vehicle.id));
    } catch (err) {
      setNotice(errorMessage(err));
    }
  }

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Vehicles</h1>
          <p className="text-sm text-slate-500">Add, edit, price and manage availability of your fleet.</p>
        </div>
        <Link to="/admin/vehicles/new" className="btn-primary"><Plus className="h-4 w-4" /> Add Vehicle</Link>
      </div>

      {notice && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{notice}</div>}

      {data.length === 0 ? (
        <EmptyState title="No vehicles yet" text="Add your first vehicle to show it on the website.">
          <Link to="/admin/vehicles/new" className="btn-primary"><Plus className="h-4 w-4" /> Add Vehicle</Link>
        </EmptyState>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Availability</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <ImageWithFallback src={v.images?.[0]} alt="" className="h-12 w-16 rounded-lg object-cover" />
                      <div>
                        <p className="font-semibold text-navy-900">{v.name}</p>
                        <p className="text-xs text-slate-500">{v.model}{v.registration_number ? ` · ${v.registration_number}` : ''}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{v.category}</td>
                  <td className="px-4 py-3">{v.seats}</td>
                  <td className="px-4 py-3"><PriceCell vehicle={v} onSaved={patchLocal} onError={setNotice} /></td>
                  <td className="px-4 py-3">
                    <select
                      value={v.availability}
                      onChange={(e) => changeAvailability(v, e.target.value)}
                      aria-label={`Availability of ${v.name}`}
                      className="input !w-auto !py-1.5"
                    >
                      {AVAILABILITY.map((a) => (
                        <option key={a.value} value={a.value}>{a.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link to={`/admin/vehicles/${v.id}/edit`} className="btn-outline !px-3 !py-2" aria-label={`Edit ${v.name}`}>
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button type="button" onClick={() => remove(v)} className="btn-danger !px-3 !py-2" aria-label={`Delete ${v.name}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
