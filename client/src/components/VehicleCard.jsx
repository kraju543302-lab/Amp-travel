import { Link } from 'react-router-dom';
import { ArrowRight, Fuel, Snowflake, Users } from 'lucide-react';
import AvailabilityBadge from './AvailabilityBadge';
import ImageWithFallback from './ImageWithFallback';
import { formatINR } from '../utils/helpers';

export default function VehicleCard({ vehicle }) {
  const cover = Array.isArray(vehicle.images) ? vehicle.images[0] : null;

  return (
    <article className="card group flex flex-col overflow-hidden hover:-translate-y-1.5 hover:shadow-2xl">
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <ImageWithFallback
          src={cover}
          alt={`${vehicle.name} ${vehicle.model || ''}`.trim()}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <span className="absolute left-3 top-3 rounded-full bg-navy-900/90 px-3 py-1 text-xs font-semibold text-white">
          {vehicle.category}
        </span>
        <div className="absolute right-3 top-3">
          <AvailabilityBadge status={vehicle.availability} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold leading-snug">{vehicle.name}</h3>
        {vehicle.model && <p className="text-sm text-slate-500">{vehicle.model}</p>}

        <ul className="mt-4 grid grid-cols-3 gap-2 text-xs text-slate-600">
          <li className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2 py-2">
            <Users className="h-4 w-4 text-brand-500" /> {vehicle.seats} Seats
          </li>
          <li className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2 py-2">
            <Snowflake className="h-4 w-4 text-brand-500" /> {vehicle.ac ? 'AC' : 'Non-AC'}
          </li>
          <li className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2 py-2">
            <Fuel className="h-4 w-4 text-brand-500" /> {vehicle.fuel_type}
          </li>
        </ul>

        <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Starting from</p>
            <p className="text-xl font-extrabold text-navy-900">
              {formatINR(vehicle.price_per_km)}
              <span className="text-sm font-medium text-slate-500"> / km</span>
            </p>
          </div>
          <Link to={`/vehicles/${vehicle.id}`} className="btn-navy !px-4 !py-2.5">
            View Details <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
