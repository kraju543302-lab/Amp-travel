import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, HeartHandshake, Target } from 'lucide-react';
import Reveal from '../components/Reveal';
import SectionHeading from '../components/SectionHeading';
import { useSettings } from '../context/SettingsContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { WHY_CHOOSE_US } from '../utils/constants';
import { Icon } from '../utils/icons';

const ABOUT_IMAGES = [
  'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=70',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=70',
];

const POINTS = [
  'Well-maintained, sanitised vehicles',
  'Experienced and courteous drivers',
  'Clear pricing with no hidden charges',
  'On-time pickups, every time',
  'Support available round the clock',
  'Custom plans for groups and events',
];

export default function About() {
  const { settings } = useSettings();
  useDocumentTitle('About Us', `Learn about ${settings.company_name}, our mission and our commitment to safe, comfortable journeys.`);

  return (
    <>
      <section className="bg-navy-900 py-16 text-center sm:py-20">
        <div className="container-x">
          <h1 className="text-4xl font-extrabold !text-white sm:text-5xl">About {settings.company_name}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/75">{settings.tagline}</p>
        </div>
      </section>

      <section className="py-20">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionHeading align="left" eyebrow="Who We Are" title="Travel you can rely on" />
            <p className="-mt-6 leading-relaxed text-slate-600">{settings.about_text}</p>
            <p className="mt-4 leading-relaxed text-slate-600">
              Whether it is a quick airport transfer, a family pilgrimage, a corporate roster or a grand wedding
              procession, our team plans each journey with the same care: the right vehicle, a trained driver and a
              fair price.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {POINTS.map((p) => (
                <li key={p} className="flex items-start gap-2 text-sm font-medium text-navy-900">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" /> {p}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={120} className="relative grid grid-cols-2 gap-4">
            <img src={ABOUT_IMAGES[0]} alt="Travel essentials laid out for a journey" loading="lazy" className="h-72 w-full rounded-2xl bg-navy-800 object-cover shadow-card sm:h-96" />
            <img src={ABOUT_IMAGES[1]} alt="Tourist bus on a scenic road" loading="lazy" className="mt-10 h-72 w-full rounded-2xl bg-navy-700 object-cover shadow-card sm:h-96" />
          </Reveal>
        </div>
      </section>

      <section className="bg-slate-50 py-20">
        <div className="container-x grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Target,
              title: 'Our Mission',
              text: 'To make road travel across India safe, comfortable and affordable by pairing quality vehicles with professional, trustworthy drivers.',
            },
            {
              icon: Eye,
              title: 'Our Vision',
              text: 'To be the most trusted name in vehicle rental and tour services, known for reliability and honest service in every city we serve.',
            },
            {
              icon: HeartHandshake,
              title: 'Our Commitment',
              text: 'Every journey starts with a safety check and ends with a satisfied customer. Your comfort and safety are our responsibility.',
            },
          ].map(({ icon: IconCmp, title, text }, i) => (
            <Reveal key={title} delay={i * 100}>
              <div className="card h-full p-8 hover:-translate-y-1">
                <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-brand-400">
                  <IconCmp className="h-7 w-7" />
                </span>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-20">
        <div className="container-x">
          <SectionHeading eyebrow="Why Us" title={`Why Choose ${settings.company_name}`} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map((item, i) => (
              <Reveal key={item.title} delay={i * 80}>
                <div className="h-full rounded-2xl border border-slate-100 p-6 text-center transition hover:-translate-y-1 hover:shadow-card">
                  <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-500/10 text-brand-600">
                    <Icon name={item.icon} className="h-8 w-8" />
                  </span>
                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/book" className="btn-primary">Book Your Journey</Link>
          </div>
        </div>
      </section>
    </>
  );
}
