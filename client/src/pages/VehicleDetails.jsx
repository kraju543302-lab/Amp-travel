import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, Check, Clock, Fuel, MessageCircle, Route, Snowflake, UserRound, Users } from 'lucide-react';
import api from '../api/client';
import AvailabilityBadge from '../components/AvailabilityBadge';
import BookingForm from '../components/BookingForm';
import ErrorState from '../components/ErrorState';
import ImageWithFallback from '../components/ImageWithFallback';
import { PageLoader } from '../components/Loader';
import { useSettings } from '../context/SettingsContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useFetch from '../hooks/useFetch';
import { formatINR, whatsappLink } from '../utils/helpers';

function Spec({ icon: IconCmp, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-brand-400">
        <IconCmp className="h-5 w-5" />
      </span>
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
        <p className="font-semibold text-navy-900">{value}</p>
      </div>
    </div>
  );
}

export default function VehicleDetails() {
  const { id } = useParams();
  const { settings } = useSettings();
  const { data: vehicle, loading, error, reload } = useFetch(
    async (signal) => (await api.get(`/vehicles/${id}`, { signal })).data.vehicle,
    [id]
  );
  const [active, setActive] = useState(0);
  useEffect(() => setActive(0), [id]);

  useDocumentTitle(vehicle ? `${vehicle.name} ${vehicle.model || ''}`.trim() : 'Vehicle Details', vehicle?.description?.slice(0, 150));

  if (loading) return <PageLoader label="Loading vehicle..." />;
  if (error) {
    return (
      <div className="container-x py-20">
        <ErrorState message={error} onRetry={reload} />
        <p className="mt-6 text-center">
          <Link to="/vehicles" className="font-semibold text-brand-600">Back to all vehicles</Link>
        </p>
      </div>
    );
  }
  if (!vehicle) return null;

  const images = vehicle.images?.length ? vehicle.images : [null];
  const title = `${vehicle.name} ${vehicle.model || ''}`.trim();
  const waText = `Hello ${settings.company_name}, I am interested in booking the ${title}. Please share availability and fare.`;

  return (
    <>
      <section className="border-b border-slate-100 bg-slate-50 py-4">
        <div className="container-x">
          <Link to="/vehicles" className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-900 hover:text-brand-600">
            <ArrowLeft className="h-4 w-4" /> Back to vehicles
          </Link>
        </div>
      </section>

      <section className="py-12">
        <div className="container-x grid gap-10 lg:grid-cols-5">
          {/* Gallery */}
          <div className="lg:col-span-3">
            <div className="overflow-hidden rounded-2xl bg-slate-100 shadow-card">
              <ImageWithFallback src={images[active]} alt={title} className="aspect-[16/10] w-full object-cover" loading="eager" />
            </div>
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`Show image ${i + 1}`}
                    className={`overflow-hidden rounded-xl border-2 transition ${i === active ? 'border-brand-500' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  >
                    <ImageWithFallback src={img} alt="" className="aspect-[4/3] w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {vehicle.description && (
              <div className="mt-10">
                <h2 className="text-2xl font-bold">About this vehicle</h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-600">{vehicle.description}</p>
              </div>
            )}

            {vehicle.features?.length > 0 && (
              <div className="mt-10">
                <h2 className="text-2xl font-bold">Features &amp; Facilities</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {vehicle.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-slate-700">
                      <Check className="h-5 w-5 shrink-0 rounded-full bg-green-100 p-1 text-green-600" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Summary */}
          <aside className="lg:col-span-2">
            <div className="card sticky top-28 p-6 sm:p-8">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="badge bg-navy-900 text-white">{vehicle.category}</span>
                  <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">{vehicle.name}</h1>
                  {vehicle.model && <p className="text-slate-500">{vehicle.model}</p>}
                </div>
                <AvailabilityBadge status={vehicle.availability} />
              </div>

              <div className="mt-6 rounded-2xl bg-navy-900 p-5 text-white">
                <p className="text-xs uppercase tracking-widest text-white/60">Per kilometre rate</p>
                <p className="mt-1 font-display text-3xl font-extrabold text-brand-400">
                  {formatINR(vehicle.price_per_km)}
                  <span className="text-base font-medium text-white/70"> / km</span>
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-sm">
                  <div>
                    <p className="text-white/60">Driver charges</p>
                    <p className="font-semibold">{formatINR(vehicle.driver_charges)} / day</p>
                  </div>
                  <div>
                    <p className="text-white/60">Minimum distance</p>
                    <p className="font-semibold">{vehicle.min_km} km / day</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <Spec icon={Users} label="Seating" value={`${vehicle.seats} seats`} />
                <Spec icon={Briefcase} label="Luggage" value={vehicle.luggage_capacity || 'On request'} />
                <Spec icon={Snowflake} label="Air conditioning" value={vehicle.ac ? 'AC' : 'Non-AC'} />
                <Spec icon={Fuel} label="Fuel type" value={vehicle.fuel_type} />
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <a href="#book" className="btn-primary" aria-disabled={vehicle.availability !== 'available'}>
                  Booking Inquiry
                </a>
                <a href={whatsappLink(settings.whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn bg-green-500 text-white hover:bg-green-600">
                  <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
                </a>
              </div>
              {vehicle.availability !== 'available' && (
                <p className="mt-3 text-xs text-amber-700">This vehicle is currently not available. Contact us for alternatives.</p>
              )}
              <p className="mt-4 flex items-start gap-2 text-xs text-slate-500">
                <Route className="mt-0.5 h-4 w-4 shrink-0" /> Tolls, parking and state taxes are extra. Final fare is confirmed by the owner.
              </p>
              <p className="mt-2 flex items-start gap-2 text-xs text-slate-500">
                <UserRound className="mt-0.5 h-4 w-4 shrink-0" /> Professional driver included.
                <Clock className="ml-1 mt-0.5 h-4 w-4 shrink-0" /> Night charges may apply.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section id="book" className="scroll-mt-28 bg-slate-50 py-16">
        <div className="container-x max-w-3xl">
          <h2 className="mb-2 text-center text-3xl font-bold">Booking Inquiry for {vehicle.name}</h2>
          <p className="mb-8 text-center text-slate-600">Fill in your trip details and we will get back to you quickly.</p>
          {vehicle.availability === 'available' ? (
            <BookingForm lockedVehicleId={String(vehicle.id)} />
          ) : (
            <div className="card p-8 text-center">
              <p className="text-slate-600">This vehicle is not available right now.</p>
              <Link to="/vehicles" className="btn-primary mt-5">See other vehicles</Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
