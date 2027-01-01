import Link from "next/link";
import { site } from "@/config/site";

export function Footer() {
  const { email, phone, whatsapp } = site.contact;
  return (
    <footer className="border-t border-line bg-brand-soft">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="text-lg font-extrabold text-brand">{site.name}</p>
          <p className="mt-2 text-sm text-muted">{site.tagline}</p>
          <p className="mt-2 text-sm text-muted">{site.city}</p>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-ink">Navigation</p>
          <ul className="mt-3 space-y-2 text-sm">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-muted hover:text-brand">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-ink">Contact</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {email && <li>{email}</li>}
            {phone && <li>{phone}</li>}
            {whatsapp && <li>WhatsApp : {whatsapp}</li>}
            {!email && !phone && !whatsapp && <li>Coordonnées bientôt disponibles.</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-muted">
        © {site.year} {site.name}. Tous droits réservés.
      </div>
    </footer>
  );
}
