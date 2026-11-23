import { SITE } from '../data/site.js';

export default function AnnouncementBar() {
  return (
    <div className="bg-brand-ink px-4 py-2 text-center text-xs font-medium text-white">
      <span className="text-brand-peach">●</span> Envíos a todo el país vía Metro & Caribe Pack
      <span className="mx-3 hidden text-white/40 sm:inline">|</span>
      <a
        href={`https://wa.me/${SITE.whatsapp}`}
        target="_blank"
        rel="noreferrer"
        className="hidden underline-offset-4 hover:underline sm:inline"
      >
        WhatsApp {SITE.whatsappDisplay}
      </a>
    </div>
  );
}
