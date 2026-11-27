import { Instagram, MapPin, MessageCircle, Truck } from 'lucide-react';
import { SITE } from '../data/site.js';

export default function Footer() {
  return (
    <footer className="mx-auto max-w-7xl px-4 pb-6 pt-8 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-brand-ink px-6 py-12 text-white sm:rounded-[2.5rem] sm:px-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-peach/30 blur-3xl" />
          <div className="absolute -bottom-28 left-10 h-64 w-64 rounded-full bg-brand-sky/20 blur-3xl" />
        </div>

        <div className="relative grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-3xl font-extrabold">{SITE.name}</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/70">
              Cosmética, perfumería de autor y marroquinería fina para realzar tu belleza natural.
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex items-center gap-2 text-brand-peach">
                <MapPin className="h-4 w-4 shrink-0" /> {SITE.location}
              </li>
              <li className="flex items-center gap-2 text-white/80">
                <Truck className="h-4 w-4 shrink-0 text-brand-peach" /> Envíos a todo el país vía Metro & Caribe Pack
              </li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-bold">Contacto</p>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li>
                <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white">
                  <MessageCircle className="h-4 w-4" /> WhatsApp {SITE.whatsappDisplay}
                </a>
              </li>
              <li>
                <a href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white">
                  <Instagram className="h-4 w-4" /> @{SITE.instagram}
                </a>
              </li>
              <li>
                <a href={`https://tiktok.com/@${SITE.tiktok}`} target="_blank" rel="noreferrer" className="hover:text-white">
                  TikTok @{SITE.tiktok}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-bold">Horario de atención</p>
            <p className="mt-4 text-sm leading-relaxed text-white/70">{SITE.schedule}, por WhatsApp.</p>
            <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer" className="btn-peach mt-5 !px-5 !py-2.5">
              Escríbenos
            </a>
          </div>
        </div>

        <p className="relative mt-12 border-t border-white/10 pt-6 text-xs text-white/50">
          © {new Date().getFullYear()} {SITE.name}. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
