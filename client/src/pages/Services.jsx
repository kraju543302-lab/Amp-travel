import { Link } from 'react-router-dom';
import api from '../api/client';
import ErrorState, { EmptyState } from '../components/ErrorState';
import { CardSkeletons } from '../components/Loader';
import Reveal from '../components/Reveal';
import ServiceCard from '../components/ServiceCard';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useFetch from '../hooks/useFetch';

export default function Services() {
  useDocumentTitle('Our Services', 'Local and outstation taxi, airport transfers, family tours, corporate travel, wedding cars, tempo traveller and bus rental.');
  const { data, loading, error, reload } = useFetch(async (signal) => (await api.get('/services', { signal })).data.services, []);

  return (
    <>
      <section className="bg-navy-900 py-16 text-center sm:py-20">
        <div className="container-x">
          <h1 className="text-4xl font-extrabold !text-white sm:text-5xl">Our Services</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/75">
            Every kind of journey, handled with care by professional drivers.
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="container-x">
          {loading ? (
            <CardSkeletons count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : data?.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.map((s, i) => (
                <Reveal key={s.id} delay={(i % 3) * 80}>
                  <ServiceCard service={s} />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState title="No services listed yet" text="Please contact us to know what we can arrange for you." />
          )}

          <div className="mt-14 rounded-3xl bg-slate-50 p-8 text-center sm:p-12">
            <h2 className="text-2xl font-bold sm:text-3xl">Need something customised?</h2>
            <p className="mx-auto mt-2 max-w-xl text-slate-600">
              Tell us your route, group size and dates and we will build a plan and a quote around it.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/book" className="btn-primary">Book Now</Link>
              <Link to="/contact" className="btn-outline">Contact Us</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
