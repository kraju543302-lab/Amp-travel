import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle, Send } from 'lucide-react';
import api from '../api/client';
import Field from './Field';
import { Spinner } from './Loader';
import { useSettings } from '../context/SettingsContext';
import { PHONE_REGEX, errorMessage, formatDate, todayISO, whatsappLink } from '../utils/helpers';

const EMPTY = {
  vehicle_id: '',
  pickup_location: '',
  destination: '',
  travel_date: '',
  pickup_time: '',
  passengers: '1',
  customer_name: '',
  phone: '',
  message: '',
};

function validate(values) {
  const e = {};
  if (!values.vehicle_id) e.vehicle_id = 'Please select a vehicle.';
  if (values.pickup_location.trim().length < 3) e.pickup_location = 'Enter the pickup location.';
  if (values.destination.trim().length < 3) e.destination = 'Enter the destination.';
  if (!values.travel_date) e.travel_date = 'Select a travel date.';
  else if (values.travel_date < todayISO()) e.travel_date = 'Travel date cannot be in the past.';
  if (!values.pickup_time) e.pickup_time = 'Select a pickup time.';
  const p = Number(values.passengers);
  if (!Number.isInteger(p) || p < 1 || p > 100) e.passengers = 'Enter 1 to 100 passengers.';
  if (values.customer_name.trim().length < 2) e.customer_name = 'Enter your name.';
  if (!PHONE_REGEX.test(values.phone.trim())) e.phone = 'Enter a valid 10-digit Indian mobile number.';
  return e;
}

export default function BookingForm({ initialValues = {}, lockedVehicleId = null }) {
  const { settings } = useSettings();
  const [vehicles, setVehicles] = useState([]);
  const [vehiclesError, setVehiclesError] = useState('');
  const [values, setValues] = useState({ ...EMPTY, ...initialValues, vehicle_id: lockedVehicleId || initialValues.vehicle_id || '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  useEffect(() => {
    api
      .get('/vehicles')
      .then((res) => setVehicles(res.data.vehicles))
      .catch((err) => setVehiclesError(errorMessage(err, 'Could not load vehicles.')));
  }, []);

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => String(v.id) === String(values.vehicle_id)),
    [vehicles, values.vehicle_id]
  );

  const set = (name) => (e) => {
    setValues((prev) => ({ ...prev, [name]: e.target.value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const cls = (name) => `input ${errors[name] ? 'input-error' : ''}`;

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await api.post('/bookings', {
        ...values,
        vehicle_id: Number(values.vehicle_id),
        passengers: Number(values.passengers),
        customer_name: values.customer_name.trim(),
        phone: values.phone.trim(),
      });
      setSubmitted({ ...values, vehicle_name: selectedVehicle?.name });
    } catch (err) {
      const fieldErrors = err?.response?.data?.errors;
      if (fieldErrors) setErrors(fieldErrors);
      setServerError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    const text =
      `Hello ${settings.company_name}, I just submitted a booking inquiry.\n` +
      `Vehicle: ${submitted.vehicle_name || '-'}\n` +
      `Pickup: ${submitted.pickup_location}\nDestination: ${submitted.destination}\n` +
      `Date: ${formatDate(submitted.travel_date)} at ${submitted.pickup_time}\n` +
      `Passengers: ${submitted.passengers}\nName: ${submitted.customer_name}\nPhone: ${submitted.phone}`;
    return (
      <div className="card p-8 text-center sm:p-10" role="status">
        <CheckCircle2 className="mx-auto h-16 w-16 text-green-500" />
        <h3 className="mt-4 text-2xl font-bold">Inquiry Submitted Successfully!</h3>
        <p className="mx-auto mt-2 max-w-md text-slate-600">
          Thank you, {submitted.customer_name}. Our team will call you on {submitted.phone} shortly to confirm your
          booking. For a faster reply, message us on WhatsApp.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={whatsappLink(settings.whatsapp, text)} target="_blank" rel="noopener noreferrer" className="btn bg-green-500 text-white hover:bg-green-600">
            <MessageCircle className="h-4 w-4" /> Contact Owner on WhatsApp
          </a>
          <button type="button" className="btn-outline" onClick={() => { setSubmitted(null); setValues({ ...EMPTY, vehicle_id: lockedVehicleId || '' }); }}>
            Make another inquiry
          </button>
          <Link to="/vehicles" className="btn-outline">Browse vehicles</Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-6 sm:p-8">
      {serverError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {serverError}
        </div>
      )}
      {vehiclesError && <p className="text-sm text-red-600">{vehiclesError}</p>}

      <Field label="Select Vehicle" required htmlFor="vehicle_id" error={errors.vehicle_id}>
        <select
          id="vehicle_id"
          className={cls('vehicle_id')}
          value={values.vehicle_id}
          onChange={set('vehicle_id')}
          disabled={Boolean(lockedVehicleId)}
        >
          <option value="">Choose a vehicle...</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id} disabled={v.availability !== 'available' && String(v.id) !== String(values.vehicle_id)}>
              {v.name} {v.model || ''} - {v.category} ({v.seats} seats)
              {v.availability !== 'available' ? ' - not available' : ''}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Pickup Location" required htmlFor="pickup_location" error={errors.pickup_location}>
          <input id="pickup_location" className={cls('pickup_location')} value={values.pickup_location} onChange={set('pickup_location')} placeholder="e.g. Patna Railway Station" maxLength={200} />
        </Field>
        <Field label="Destination" required htmlFor="destination" error={errors.destination}>
          <input id="destination" className={cls('destination')} value={values.destination} onChange={set('destination')} placeholder="e.g. Varanasi" maxLength={200} />
        </Field>
        <Field label="Travel Date" required htmlFor="travel_date" error={errors.travel_date}>
          <input id="travel_date" type="date" min={todayISO()} className={cls('travel_date')} value={values.travel_date} onChange={set('travel_date')} />
        </Field>
        <Field label="Pickup Time" required htmlFor="pickup_time" error={errors.pickup_time}>
          <input id="pickup_time" type="time" className={cls('pickup_time')} value={values.pickup_time} onChange={set('pickup_time')} />
        </Field>
        <Field label="Number of Passengers" required htmlFor="passengers" error={errors.passengers} hint={selectedVehicle ? `This vehicle seats ${selectedVehicle.seats}.` : undefined}>
          <input id="passengers" type="number" min={1} max={100} className={cls('passengers')} value={values.passengers} onChange={set('passengers')} />
        </Field>
        <Field label="Your Name" required htmlFor="customer_name" error={errors.customer_name}>
          <input id="customer_name" className={cls('customer_name')} value={values.customer_name} onChange={set('customer_name')} placeholder="Full name" maxLength={100} autoComplete="name" />
        </Field>
      </div>

      <Field label="Contact Number" required htmlFor="phone" error={errors.phone}>
        <input id="phone" type="tel" inputMode="tel" className={cls('phone')} value={values.phone} onChange={set('phone')} placeholder="10-digit mobile number" maxLength={16} autoComplete="tel" />
      </Field>

      <Field label="Additional Details (optional)" htmlFor="message" error={errors.message}>
        <textarea id="message" rows={3} className={cls('message')} value={values.message} onChange={set('message')} placeholder="Luggage, return trip, special requirements..." maxLength={1000} />
      </Field>

      <button type="submit" className="btn-primary w-full" disabled={submitting}>
        {submitting ? <Spinner className="h-4 w-4 !text-white" /> : <Send className="h-4 w-4" />}
        {submitting ? 'Submitting...' : 'Submit Booking Inquiry'}
      </button>
      <p className="text-center text-xs text-slate-500">This is an inquiry, not a confirmed booking. We will contact you to confirm availability and fare.</p>
    </form>
  );
}
