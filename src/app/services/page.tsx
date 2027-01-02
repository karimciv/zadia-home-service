import type { Metadata } from "next";
import Link from "next/link";
import { servicesBientot, servicesLancement } from "@/config/site";

export const metadata: Metadata = {
  title: "Services",
  description: "Les services à domicile proposés par ZADIA Home Service à Abidjan.",
};

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <h1 className="text-4xl font-extrabold">Nos services</h1>
      <p className="mt-3 max-w-2xl text-muted">
        L&apos;offre démarre avec le nettoyage et la plomberie, puis s&apos;élargit progressivement selon les
        besoins du marché.
      </p>

      <h2 className="mt-10 text-2xl font-bold text-brand">Disponibles au lancement</h2>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        {servicesLancement.map((s) => (
          <div key={s.title} className="rounded-2xl border border-line p-6">
            <h3 className="text-xl font-bold">{s.title}</h3>
            <ul className="mt-3 space-y-1 text-muted">
              {s.items.map((i) => (
                <li key={i}>• {i}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-2xl font-bold text-brand">Bientôt disponibles</h2>
      <ul className="mt-4 grid gap-2 text-muted sm:grid-cols-2 md:grid-cols-3">
        {servicesBientot.map((s) => (
          <li key={s} className="rounded-lg bg-brand-soft px-4 py-3">
            {s}
          </li>
        ))}
      </ul>

      <div className="mt-12">
        <Link href="/espace-client/nouvelle" className="rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark">
          Commander un service
        </Link>
      </div>
    </div>
  );
}
