import { useState } from 'react';
import { CheckCheck, Mail, Phone, Trash2 } from 'lucide-react';
import api from '../../api/client';
import ErrorState, { EmptyState } from '../../components/ErrorState';
import { PageLoader } from '../../components/Loader';
import useFetch from '../../hooks/useFetch';
import { errorMessage, formatDate, telLink } from '../../utils/helpers';

export default function AdminMessages() {
  const { data, loading, error, reload, setData } = useFetch(async (signal) => (await api.get('/contact', { signal })).data.messages, []);
  const [notice, setNotice] = useState('');

  async function markRead(m) {
    try {
      await api.patch(`/contact/${m.id}/read`);
      setData((list) => list.map((x) => (x.id === m.id ? { ...x, is_read: 1 } : x)));
    } catch (err) {
      setNotice(errorMessage(err));
    }
  }

  async function remove(m) {
    if (!window.confirm(`Delete the message from ${m.name}?`)) return;
    try {
      await api.delete(`/contact/${m.id}`);
      setData((list) => list.filter((x) => x.id !== m.id));
    } catch (err) {
      setNotice(errorMessage(err));
    }
  }

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Messages</h1>
        <p className="text-sm text-slate-500">Messages sent from the contact form.</p>
      </div>
      {notice && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{notice}</div>}

      {data.length === 0 ? (
        <EmptyState title="No messages yet" />
      ) : (
        <div className="grid gap-4">
          {data.map((m) => (
            <article key={m.id} className={`card p-5 ${m.is_read ? '' : 'border-l-4 border-l-brand-500'}`}>
              <div className="flex flex-col justify-between gap-3 sm:flex-row">
                <div className="min-w-0">
                  <h2 className="font-bold text-navy-900">
                    {m.name} {!m.is_read && <span className="badge ml-1 bg-brand-500/10 text-brand-600">New</span>}
                  </h2>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                    <a href={telLink(m.phone)} className="inline-flex items-center gap-1 hover:text-brand-600"><Phone className="h-3.5 w-3.5" /> {m.phone}</a>
                    {m.email && <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1 break-all hover:text-brand-600"><Mail className="h-3.5 w-3.5" /> {m.email}</a>}
                    <span className="text-slate-400">{formatDate(m.created_at)}</span>
                  </p>
                  <p className="mt-3 whitespace-pre-line text-slate-700">{m.message}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {!m.is_read && (
                    <button type="button" onClick={() => markRead(m)} className="btn-outline !px-3 !py-2" aria-label="Mark as read"><CheckCheck className="h-4 w-4" /></button>
                  )}
                  <button type="button" onClick={() => remove(m)} className="btn-danger !px-3 !py-2" aria-label="Delete message"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
