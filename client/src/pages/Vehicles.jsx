import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client';
import ErrorState, { EmptyState } from '../components/ErrorState';
import { CardSkeletons } from '../components/Loader';
import Reveal from '../components/Reveal';
import VehicleCard from '../components/VehicleCard';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useFetch from '../hooks/useFetch';
import { CATEGORIES } from '../utils/constants';

export default function Vehicles() {
  useDocumentTitle('Our Vehicles', 'Browse hatchbacks, sedans, SUVs, luxury cars, tempo travellers, mini buses and buses available for rent.');
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const search = params.get('search') || '';
  const [searchInput, setSearchInput] = useState(search);

  // Debounce typing so we do not hit the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput === search) return;
      const next = new URLSearchParams(params);
      if (searchInput) next.set('search', searchInput);
      else next.delete('search');
      setParams(next, { replace: true });
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]); // eslint-disable-line react-hooks/exhaustive-deps

  const { data, loading, error, reload } = useFetch(
    async (signal) => (await api.get('/vehicles', { params: { category: category || undefined, search: search || undefined }, signal })).data.vehicles,
    [category, search]
  );

  function chooseCategory(value) {
    const next = new URLSearchParams(params);
    if (value) next.set('category', value);
    else next.delete('category');
    setParams(next);
  }

  const chip = (active) =>
    `rounded-full border px-4 py-2 text-sm font-medium transition ${
      active ? 'border-brand-500 bg-brand-500 text-white shadow-glow' : 'border-slate-200 bg-white text-navy-900 hover:border-brand-500 hover:text-brand-600'
    }`;

  return (
    <>
      <section className="bg-navy-900 py-16 text-center sm:py-20">
        <div className="container-x">
          <h1 className="text-4xl font-extrabold !text-white sm:text-5xl">Our Vehicles</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/75">
            Choose the right vehicle for your trip, from city hatchbacks to luxury coaches.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="container-x">
          <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              <button type="button" className={chip(!category)} onClick={() => chooseCategory('')}>All</button>
              {CATEGORIES.map((c) => (
                <button key={c} type="button" className={chip(category === c)} onClick={() => chooseCategory(c)}>
                  {c}
                </button>
              ))}
            </div>
            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name or model"
                aria-label="Search vehicles"
                className="input !pl-10"
              />
            </div>
          </div>

          {loading ? (
            <CardSkeletons count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : data?.length ? (
            <>
              <p className="mb-5 text-sm text-slate-500">{data.length} vehicle{data.length === 1 ? '' : 's'} found</p>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.map((v, i) => (
                  <Reveal key={v.id} delay={(i % 3) * 80}>
                    <VehicleCard vehicle={v} />
                  </Reveal>
                ))}
              </div>
            </>
          ) : (
            <EmptyState title="No vehicles found" text="Try a different category or search term.">
              <button type="button" className="btn-outline" onClick={() => { setSearchInput(''); setParams({}); }}>
                Clear filters
              </button>
            </EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
