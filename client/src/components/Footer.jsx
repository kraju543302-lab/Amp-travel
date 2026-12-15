import { Link } from 'react-router-dom';
import { Bus, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { telLink, whatsappLink } from '../utils/helpers';

export default function Footer() {
  const { settings } = useSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy-950 text-slate-300">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="mb-4 flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white">
              <Bus className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-extrabold text-white">{settings.company_name}</span>
          </Link>
          <p className="text-sm font-medium text-brand-400">{settings.tagline}</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">{settings.about_text}</p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider !text-white">Quick Links</h3>
          <ul className="space-y-2.5 text-sm">
            {[
              ['/', 'Home'],
              ['/about', 'About Us'],
              ['/services', 'Our Services'],
              ['/vehicles', 'Our Vehicles'],
              ['/book', 'Book a Vehicle'],
              ['/contact', 'Contact Us'],
            ].map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="transition hover:text-brand-400">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider !text-white">Popular Services</h3>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li>Local &amp; Outstation Taxi</li>
            <li>Airport Pickup &amp; Drop</li>
            <li>Tempo Traveller Rental</li>
            <li>Bus Rental</li>
            <li>Wedding Car Rental</li>
            <li>All India Tour Packages</li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider !text-white">Contact</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <span>{settings.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <a href={telLink(settings.phone)} className="hover:text-brand-400">
                {settings.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <a
                href={whatsappLink(settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-brand-400"
              >
                WhatsApp us
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <a href={`mailto:${settings.email}`} className="break-all hover:text-brand-400">
                {settings.email}
              </a>
            </li>
            {settings.working_hours && (
              <li className="flex gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <span>{settings.working_hours}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-slate-500 sm:flex-row">
          <p>
            &copy; {year} {settings.company_name}. All rights reserved.
          </p>
          <Link to="/admin/login" className="hover:text-brand-400">
            Owner login
          </Link>
        </div>
      </div>
    </footer>
  );
}
