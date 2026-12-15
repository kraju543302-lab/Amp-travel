import { MessageCircle } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { whatsappLink } from '../utils/helpers';

export default function WhatsAppFloat() {
  const { settings } = useSettings();
  return (
    <a
      href={whatsappLink(settings.whatsapp, `Hello ${settings.company_name}, I want to enquire about a vehicle booking.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-lg transition hover:scale-110 hover:bg-green-600"
    >
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}
