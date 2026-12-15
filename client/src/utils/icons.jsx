import {
  BadgeIndianRupee,
  Briefcase,
  Bus,
  Car,
  Clock,
  Compass,
  Globe,
  Heart,
  MapPinned,
  Plane,
  Route,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Users,
} from 'lucide-react';

const ICONS = {
  BadgeIndianRupee,
  Briefcase,
  Bus,
  Car,
  Clock,
  Compass,
  Globe,
  Heart,
  MapPinned,
  Plane,
  Route,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Users,
};

export function Icon({ name, fallback = 'Car', ...props }) {
  const Component = ICONS[name] || ICONS[fallback];
  return <Component {...props} />;
}
