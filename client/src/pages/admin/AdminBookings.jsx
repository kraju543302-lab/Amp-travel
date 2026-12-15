import { useMemo, useState } from 'react';
import { MessageCircle, Phone, Trash2 } from 'lucide-react';
import api from '../../api/client';
import ErrorState, { EmptyState } from '../../components/ErrorState';
import { PageLoader } from '../../components/Loader';
import useFetch from '../../hooks/useFetch';
import { BOOKING_STATUSES } from '../../utils/constants';
import { errorMessage, formatDate, telLink, whatsappLink } from '../../utils/helpers';

const PILL = {
  new: 'bg-blue-100 text-blue-700',
  contacted: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-green-100 text-green-700',
  completed: 'bg-slate-200 text-slate-700',
  cancelled: 'bg-red-100 text-red-700',
};

export function StatusPill({ status }) {
  return <span className={`badge capitalize ${PILL[status] || 'bg-slate-100 text-slate-600'}`}>{status}</span>;
}

export default function AdminBookings() {
  const { data, loading, error, reload, setData } = useFetch(async (signal) => (await api.get('/bookings', { signal })).data.bookings, []);
  const [filter, setFilter] = useState('all');
  const [notice, setNotice] = useState('');

  const rows = useMemo(() => (data || []).filter((b) => filter === 'all' || b.status === filter), [data, filter]);

  async function changeStatus(b, status) {
    setNotice('');
    try {
      await api.patch(`/bookings/${b.id}`, { status });
      setData((list) => list.map((x) => (x.id === b.id ? { ...x, status } : x)));
    } catch (err) {
      setNotice(errorMessage(err));
    }
  }

  async function remove(b) {
    if (!window.confirm(`Delete the inquiry from ${b.customer_name}?`)) return;
    try {
      await api.delete(`/bookings/${b.id}`);
      setData((list) => list.filter((x) => x.id !== b.id));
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
          <h1 className="text-2xl font-bold">Booking Inquiries</h1>
          <p className="text-sm text-slate-500">{data.length} total inquiries from customers.</p>
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input !w-auto" aria-label="Filter by status">
          <option value="all">All statuses</option>
          {BOOKING_STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>

      {notice && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{notice}</div>}

      {rows.length === 0 ? (
        <EmptyState title="No inquiries found" text="New booking inquiries from customers will appear here." />
      ) : (
        <div className="grid gap-4">
          {rows.map((b) => (
            <article key={b.id} className="card p-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row">
                <div className="grid flex-1 gap-x-8 gap-y-3 text-sm sm:grid-cols-2 xl:grid-cols-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-400">Customer</p>
                    <p className="font-semibold text-navy-900">{b.customer_name}</p>
                    <p className="text-slate-600">{b.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-400">Vehicle</p>
                    <p className="font-semibold text-navy-900">{b.vehicle_name || 'Vehicle removed'}</p>
                    <p className="text-slate-600">{b.passengers} passenger{b.passengers === 1 ? '' : 's'}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-400">Trip</p>
                    <p className="font-semibold text-navy-900">{b.pickup_location} &rarr; {b.destination}</p>
                    <p className="text-slate-600">{formatDate(b.travel_date)} at {String(b.pickup_time).slice(0, 5)}</p>
                  </div>
                  {b.message && (
                    <div className="sm:col-span-2 xl:col-span-3">
                      <p className="text-xs uppercase tracking-wide text-slate-400">Notes</p>
                      <p className="whitespace-pre-line text-slate-600">{b.message}</p>
                    </div>
                  )}
                  <p className="text-xs text-slate-400 sm:col-span-2 xl:col-span-3">Received {formatDate(b.created_at)}</p>
                </div>

                <div className="flex flex-row flex-wrap items-center gap-2 lg:w-56 lg:flex-col lg:items-stretch">
                  <select value={b.status} onChange={(e) => changeStatus(b, e.target.value)} className="input !py-2 capitalize" aria-label={`Status for ${b.customer_name}`}>
                    {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <div className="flex gap-2">
                    <a href={telLink(b.phone)} className="btn-navy flex-1 !px-3 !py-2" aria-label="Call customer"><Phone className="h-4 w-4" /></a>
                    <a href={whatsappLink(`91${String(b.phone).replace(/\D/g, '').slice(-10)}`, `Hello ${b.customer_name}, regarding your booking inquiry with AMP TRAVELS...`)} target="_blank" rel="noopener noreferrer" className="btn flex-1 bg-green-500 !px-3 !py-2 text-white hover:bg-green-600" aria-label="WhatsApp customer"><MessageCircle className="h-4 w-4" /></a>
                    <button type="button" onClick={() => remove(b)} className="btn-danger !px-3 !py-2" aria-label="Delete inquiry"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
