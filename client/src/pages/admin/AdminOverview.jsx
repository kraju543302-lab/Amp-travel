import { Link } from 'react-router-dom';
import { CarFront, CheckCircle2, Inbox, Mail, Plus } from 'lucide-react';
import api from '../../api/client';
import ErrorState from '../../components/ErrorState';
import { PageLoader } from '../../components/Loader';
import useFetch from '../../hooks/useFetch';
import { formatDate } from '../../utils/helpers';
import { StatusPill } from './AdminBookings';

export default function AdminOverview() {
  const { data, loading, error, reload } = useFetch(async (signal) => (await api.get('/admin/stats', { signal })).data, []);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const cards = [
    { label: 'Total Vehicles', value: data.stats.vehicles, icon: CarFront, to: '/admin/vehicles' },
    { label: 'Available Now', value: data.stats.availableVehicles, icon: CheckCircle2, to: '/admin/vehicles' },
    { label: 'New Inquiries', value: data.stats.newBookings, icon: Inbox, to: '/admin/bookings' },
    { label: 'Unread Messages', value: data.stats.unreadMessages, icon: Mail, to: '/admin/messages' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-sm text-slate-500">Here is what is happening with your business.</p>
        </div>
        <Link to="/admin/vehicles/new" className="btn-primary"><Plus className="h-4 w-4" /> Add Vehicle</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: IconCmp, to }) => (
          <Link key={label} to={to} className="card flex items-center gap-4 p-5 hover:-translate-y-0.5 hover:border-brand-500/40">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-brand-400">
              <IconCmp className="h-6 w-6" />
            </span>
            <div>
              <p className="text-3xl font-extrabold text-navy-900">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-bold">Recent booking inquiries</h2>
          <Link to="/admin/bookings" className="text-sm font-semibold text-brand-600">View all</Link>
        </div>
        {data.recentBookings.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No inquiries yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Route</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-5 py-3 font-medium text-navy-900">{b.customer_name}<span className="block text-xs font-normal text-slate-500">{b.phone}</span></td>
                    <td className="px-5 py-3">{b.vehicle_name || '-'}</td>
                    <td className="px-5 py-3">{b.pickup_location} &rarr; {b.destination}</td>
                    <td className="px-5 py-3 whitespace-nowrap">{formatDate(b.travel_date)}</td>
                    <td className="px-5 py-3"><StatusPill status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
