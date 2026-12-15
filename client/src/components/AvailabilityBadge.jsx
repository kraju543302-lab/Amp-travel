const STYLES = {
  available: 'bg-green-100 text-green-700',
  booked: 'bg-amber-100 text-amber-700',
  maintenance: 'bg-red-100 text-red-700',
};
const LABELS = {
  available: 'Available',
  booked: 'Booked',
  maintenance: 'Under Maintenance',
};

export default function AvailabilityBadge({ status }) {
  return (
    <span className={`badge ${STYLES[status] || 'bg-slate-100 text-slate-600'}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {LABELS[status] || status}
    </span>
  );
}
