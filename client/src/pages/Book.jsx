import { useSearchParams } from 'react-router-dom';
import { Clock, Phone, ShieldCheck } from 'lucide-react';
import BookingForm from '../components/BookingForm';
import { useSettings } from '../context/SettingsContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { telLink } from '../utils/helpers';

export default function Book() {
  const { settings } = useSettings();
  useDocumentTitle('Book a Vehicle', 'Submit a booking inquiry for taxi, tempo traveller or bus rental with AMP TRAVELS.');
  const [params] = useSearchParams();

  const initialValues = {
    vehicle_id: params.get('vehicle') || '',
    pickup_location: params.get('pickup') || '',
    destination: params.get('destination') || '',
    travel_date: params.get('date') || '',
    passengers: params.get('passengers') || '1',
  };

  return (
    <>
      <section className="bg-navy-900 py-16 text-center sm:py-20">
        <div className="container-x">
          <h1 className="text-4xl font-extrabold !text-white sm:text-5xl">Book Your Vehicle</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/75">
            Send us your trip details. We will confirm availability and fare by call or WhatsApp.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container-x grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <BookingForm initialValues={initialValues} />
          </div>
          <aside className="space-y-5">
            <div className="card p-6">
              <h2 className="text-lg font-bold">Prefer to talk?</h2>
              <p className="mt-2 text-sm text-slate-600">Call us directly for urgent bookings.</p>
              <a href={telLink(settings.phone)} className="btn-navy mt-4 w-full">
                <Phone className="h-4 w-4" /> {settings.phone}
              </a>
            </div>
            <div className="card flex gap-4 p-6">
              <ShieldCheck className="h-8 w-8 shrink-0 text-brand-500" />
              <div>
                <h3 className="font-bold">Safe &amp; reliable</h3>
                <p className="mt-1 text-sm text-slate-600">Verified drivers and well-maintained vehicles on every trip.</p>
              </div>
            </div>
            <div className="card flex gap-4 p-6">
              <Clock className="h-8 w-8 shrink-0 text-brand-500" />
              <div>
                <h3 className="font-bold">Quick response</h3>
                <p className="mt-1 text-sm text-slate-600">{settings.working_hours || 'We reply to every inquiry as soon as possible.'}</p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
