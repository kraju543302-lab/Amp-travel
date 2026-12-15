import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Icon } from '../utils/icons';

export default function ServiceCard({ service, compact = false }) {
  return (
    <div className="card group relative h-full overflow-hidden p-6 hover:-translate-y-1.5 hover:border-brand-500/40 hover:shadow-2xl">
      <span className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-500/10 transition-transform duration-500 group-hover:scale-[2.5]" />
      <div className="relative">
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-brand-400 transition-colors duration-300 group-hover:bg-brand-500 group-hover:text-white">
          <Icon name={service.icon} className="h-7 w-7" />
        </span>
        <h3 className="text-lg font-bold">{service.title}</h3>
        {!compact && <p className="mt-2 text-sm leading-relaxed text-slate-600">{service.description}</p>}
        <Link
          to={`/book`}
          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:gap-2"
        >
          Enquire now <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
