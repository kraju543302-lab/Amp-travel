import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, MapPin, Navigation, Quote, Search, Star, Users } from 'lucide-react';
import api from '../api/client';
import ErrorState, { EmptyState } from '../components/ErrorState';
import { CardSkeletons } from '../components/Loader';
import Reveal from '../components/Reveal';
import SectionHeading from '../components/SectionHeading';
import ServiceCard from '../components/ServiceCard';
import VehicleCard from '../components/VehicleCard';
import { useSettings } from '../context/SettingsContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useFetch from '../hooks/useFetch';
import { TESTIMONIALS, WHY_CHOOSE_US } from '../utils/constants';
import { Icon } from '../utils/icons';
import { todayISO } from '../utils/helpers';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1920&q=70';

function HeroSearch() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ pickup: '', destination: '', date: '', passengers: '2' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function onSubmit(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries(form).forEach(([k, v]) => v && params.set(k, v));
    navigate(`/book?${params.toString()}`);
  }

  const fieldWrap = 'flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/30';
  const bare = 'w-full border-0 bg-transparent py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0';

  return (
    <form
      onSubmit={onSubmit}
      aria-label="Booking inquiry search"
      className="grid gap-3 rounded-2xl bg-white p-4 shadow-2xl sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_0.7fr_auto] lg:p-5"
    >
      <label className={fieldWrap}>
        <MapPin className="h-5 w-5 shrink-0 text-brand-500" />
        <input className={bare} placeholder="Pickup location" value={form.pickup} onChange={set('pickup')} aria-label="Pickup location" />
      </label>
      <label className={fieldWrap}>
        <Navigation className="h-5 w-5 shrink-0 text-brand-500" />
        <input className={bare} placeholder="Destination" value={form.destination} onChange={set('destination')} aria-label="Destination" />
      </label>
      <label className={fieldWrap}>
        <CalendarDays className="h-5 w-5 shrink-0 text-brand-500" />
        <input type="date" min={todayISO()} className={bare} value={form.date} onChange={set('date')} aria-label="Travel date" />
      </label>
      <label className={fieldWrap}>
        <Users className="h-5 w-5 shrink-0 text-brand-500" />
        <input type="number" min={1} max={100} className={bare} value={form.passengers} onChange={set('passengers')} aria-label="Passengers" />
      </label>
      <button type="submit" className="btn-primary sm:col-span-2 lg:col-span-1">
        <Search className="h-4 w-4" /> Check Vehicles
      </button>
    </form>
  );
}

export default function Home() {
  const { settings } = useSettings();
  useDocumentTitle(
    null,
    'AMP TRAVELS - taxi, outstation cabs, airport transfers, tempo traveller, bus rental and all-India tour packages.'
  );

  const vehicles = useFetch(async (signal) => (await api.get('/vehicles', { params: { featured: 1, limit: 6 }, signal })).data.vehicles, []);
  const services = useFetch(async (signal) => (await api.get('/services', { signal })).data.services, []);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-navy-900">
        <div
          className="absolute inset-0 -z-10 bg-cover bg-center"
          style={{ backgroundImage: `url(${HERO_IMAGE})` }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/95 via-navy-900/80 to-navy-900/40" aria-hidden="true" />

        <div className="container-x pb-36 pt-20 sm:pt-28 lg:pb-44">
          <div className="max-w-3xl animate-fade-up">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-brand-400 backdrop-blur">
              <Star className="h-3.5 w-3.5 fill-current" /> Trusted travel partner across India
            </span>
            <h1 className="text-4xl font-extrabold leading-tight !text-white sm:text-5xl lg:text-6xl">
              {settings.company_name}
            </h1>
            <p className="mt-3 font-display text-2xl font-semibold text-brand-400 sm:text-3xl">{settings.tagline}</p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Comfortable cars, tempo travellers and buses with professional drivers for local trips, outstation journeys,
              family tours, weddings, corporate travel and all-India tours.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/vehicles" className="btn-primary">
                Explore Vehicles <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/book" className="btn-ghost-light">
                Book Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Search card overlapping hero */}
      <div className="container-x relative z-10 -mt-24 lg:-mt-28">
        <HeroSearch />
      </div>

      {/* Featured vehicles */}
      <section className="py-20" aria-labelledby="featured-heading">
        <div className="container-x">
          <SectionHeading
            eyebrow="Our Fleet"
            title="Featured Vehicles"
            subtitle="Hand-picked, well-maintained vehicles for every kind of journey."
          />
          {vehicles.loading ? (
            <CardSkeletons />
          ) : vehicles.error ? (
            <ErrorState message={vehicles.error} onRetry={vehicles.reload} />
          ) : vehicles.data?.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {vehicles.data.map((v, i) => (
                <Reveal key={v.id} delay={i * 80}>
                  <VehicleCard vehicle={v} />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState title="Vehicles coming soon" text="Our fleet is being updated. Please check back shortly or contact us directly." />
          )}
          <div className="mt-10 text-center">
            <Link to="/vehicles" className="btn-outline">
              View All Vehicles <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Popular services */}
      <section className="bg-slate-50 py-20">
        <div className="container-x">
          <SectionHeading
            eyebrow="What We Offer"
            title="Popular Travel Services"
            subtitle="From a quick city ride to a month-long India tour, we have you covered."
          />
          {services.loading ? (
            <CardSkeletons />
          ) : services.error ? (
            <ErrorState message={services.error} onRetry={services.reload} />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {(services.data || []).slice(0, 6).map((s, i) => (
                <Reveal key={s.id} delay={i * 80}>
                  <ServiceCard service={s} />
                </Reveal>
              ))}
            </div>
          )}
          <div className="mt-10 text-center">
            <Link to="/services" className="btn-navy">
              All Services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="py-20">
        <div className="container-x">
          <SectionHeading
            eyebrow="Why AMP TRAVELS"
            title="Why Choose Us"
            subtitle="We treat every trip as a responsibility, not just a booking."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map((item, i) => (
              <Reveal key={item.title} delay={i * 80}>
                <div className="h-full rounded-2xl border border-slate-100 p-6 text-center transition hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-card">
                  <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-500/10 text-brand-600">
                    <Icon name={item.icon} className="h-8 w-8" />
                  </span>
                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-navy-900 py-20">
        <div className="container-x">
          <SectionHeading eyebrow="Testimonials" title="What Our Customers Say" light />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.name} delay={i * 80}>
                <figure className="flex h-full flex-col rounded-2xl bg-white/5 p-6 ring-1 ring-white/10 transition hover:bg-white/10">
                  <Quote className="mb-3 h-7 w-7 text-brand-500" />
                  <blockquote className="flex-1 text-sm leading-relaxed text-white/85">{t.text}</blockquote>
                  <div className="mt-4 flex gap-0.5 text-brand-400" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, n) => (
                      <Star key={n} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <figcaption className="mt-3">
                    <p className="font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-white/60">{t.place}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 to-brand-500 px-6 py-14 text-center shadow-glow sm:px-12">
            <div className="absolute -left-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
            <div className="absolute -bottom-16 -right-10 h-64 w-64 rounded-full bg-white/10" />
            <div className="relative">
              <h2 className="text-3xl font-extrabold !text-white sm:text-4xl">Planning a trip? Let&apos;s get you moving.</h2>
              <p className="mx-auto mt-3 max-w-xl text-white/90">
                Share your route and date and we will get back with the best vehicle and fare.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link to="/book" className="btn bg-white text-navy-900 hover:bg-navy-900 hover:text-white">
                  Book Now
                </Link>
                <Link to="/vehicles" className="btn border border-white/60 text-white hover:bg-white/10">
                  Explore Vehicles
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
