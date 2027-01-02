import Link from "next/link";
import { servicesBientot, servicesLancement, site } from "@/config/site";

const etapes = [
  { n: "1", titre: "Vous commandez", texte: "Ouvrez l'application, choisissez votre service et confirmez votre demande en quelques clics." },
  { n: "2", titre: "ZADIA organise", texte: "Nous analysons votre besoin, choisissons le professionnel adapté et planifions l'intervention." },
  { n: "3", titre: "Le service est réalisé", texte: "Le professionnel intervient. Vous validez le travail avec un code, puis vous le notez." },
];

const piliers = [
  { titre: "Sélection", texte: "Nos professionnels passent par une vérification d'identité, un entretien et une évaluation technique avant d'intégrer le réseau." },
  { titre: "Organisation", texte: "Nous gérons les demandes, les rendez-vous et la coordination des interventions pour vous." },
  { titre: "Suivi", texte: "Photos du travail réalisé, code de validation, note de satisfaction : la qualité est suivie à chaque étape." },
];

export default function Home() {
  return (
    <>
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-300">{site.city}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">
            Vos services à domicile, commandés en quelques clics.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/90">
            Nettoyage, plomberie et bien plus. {site.name} sélectionne les professionnels, organise
            l&apos;intervention et suit la qualité pour vous.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/espace-client/nouvelle"
              className="rounded-full bg-accent px-6 py-3 font-bold text-ink hover:bg-amber-400"
            >
              Commander un service
            </Link>
            <Link
              href="/devenir-prestataire"
              className="rounded-full border border-white/60 px-6 py-3 font-semibold hover:bg-white/10"
            >
              Devenir prestataire
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-extrabold text-ink">Comment ça marche</h2>
        <p className="mt-2 text-muted">Un besoin, quelques clics, ZADIA organise, le service est réalisé.</p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {etapes.map((e) => (
            <div key={e.n} className="rounded-2xl border border-line p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-lg font-bold text-white">
                {e.n}
              </span>
              <h3 className="mt-4 text-xl font-bold">{e.titre}</h3>
              <p className="mt-2 text-muted">{e.texte}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-brand-soft">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-extrabold">Nos services</h2>
          <p className="mt-2 text-muted">Disponibles dès le lancement à Abidjan.</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {servicesLancement.map((s) => (
              <div key={s.title} className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-brand">{s.title}</h3>
                <ul className="mt-3 space-y-1 text-muted">
                  {s.items.map((i) => (
                    <li key={i}>• {i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted">
            Bientôt : {servicesBientot.slice(0, 5).join(", ")} et d&apos;autres métiers.{" "}
            <Link href="/services" className="font-semibold text-brand underline">
              Voir tous les services
            </Link>
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-extrabold">Pourquoi choisir ZADIA</h2>
        <p className="mt-2 max-w-2xl text-muted">
          ZADIA n&apos;est pas une simple plateforme ouverte à tous : c&apos;est un réseau professionnel
          sélectionné et contrôlé.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {piliers.map((p) => (
            <div key={p.titre} className="rounded-2xl border border-line p-6">
              <h3 className="text-xl font-bold text-brand">{p.titre}</h3>
              <p className="mt-2 text-muted">{p.texte}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold md:text-3xl">Vous avez un métier ? Rejoignez le réseau.</h2>
            <p className="mt-2 max-w-xl text-white/80">
              Missions régulières, formation, évolution : ZADIA accompagne les jeunes et les professionnels
              dans leur progression.
            </p>
          </div>
          <Link
            href="/devenir-prestataire"
            className="rounded-full bg-accent px-6 py-3 font-bold text-ink hover:bg-amber-400"
          >
            Postuler
          </Link>
        </div>
      </section>
    </>
  );
}
