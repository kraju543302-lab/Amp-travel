// Inline SVG used whenever a vehicle photo is missing or fails to load.
export const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#0b1f3a"/><stop offset="1" stop-color="#183a68"/>
      </linearGradient></defs>
      <rect width="800" height="500" fill="url(#g)"/>
      <path d="M220 300l40-90h280l40 90v60h-40v-30H260v30h-40z" fill="#f97316" opacity=".9"/>
      <circle cx="285" cy="305" r="22" fill="#0b1f3a"/><circle cx="515" cy="305" r="22" fill="#0b1f3a"/>
      <text x="400" y="430" font-family="Arial" font-size="28" fill="#ffffff" text-anchor="middle" opacity=".8">AMP TRAVELS</text>
    </svg>`
  );

export function imageUrl(path) {
  if (!path) return PLACEHOLDER_IMAGE;
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  const base = import.meta.env.VITE_API_BASE_URL || '';
  return `${base}${path.startsWith('/') ? '' : '/'}${path}`;
}

export function formatINR(value) {
  const n = Number(value);
  if (Number.isNaN(n)) return '-';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

export function whatsappLink(number, text = '') {
  const digits = String(number || '').replace(/\D/g, '');
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${digits}${query}`;
}

export function telLink(phone) {
  return `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;
}

export function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export function formatDate(value) {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function errorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.message || err?.message || fallback;
}

export const PHONE_REGEX = /^(\+91[\s-]?)?[6-9]\d{9}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
