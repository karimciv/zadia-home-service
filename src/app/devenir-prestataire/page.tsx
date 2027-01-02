import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Devenir prestataire",
  description: "Rejoignez le réseau de professionnels ZADIA Home Service : sélection, formation et évolution.",
};

const selection = [
  "Étude de votre profil",
  "Entretien",
  "Vérification de l'expérience et des références",
  "Évaluation technique et test pratique",
  "Période d'observation",
  "Formation aux standards ZADIA",
];

const niveaux = [
  { n: 1, nom: "Agent en intégration" },
  { n: 2, nom: "Agent opérationnel" },
  { n: 3, nom: "Agent confirmé" },
  { n: 4, nom: "Agent référent" },
  { n: 5, nom: "Responsable d'équipe" },
  { n: 6, nom: "Superviseur / coordinateur" },
];

export default function DevenirPrestatairePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <h1 className="text-4xl font-extrabold">Devenir prestataire</h1>
      <p className="mt-3 text-muted">
        ZADIA offre des missions régulières, de la formation et un vrai parcours d&apos;évolution aux jeunes et
        aux professionnels de services à domicile.
      </p>

      <h2 className="mt-10 text-2xl font-bold text-brand">Comment rejoindre le réseau</h2>
      <p className="mt-2 text-muted">
        L&apos;accès au réseau n&apos;est pas automatique : chaque candidat est sélectionné pour garantir la qualité.
        Une vérification d&apos;identité (pièce d&apos;identité, numéro de téléphone, photo) est demandée.
      </p>
      <ol className="mt-4 space-y-2">
        {selection.map((s, i) => (
          <li key={s} className="flex gap-3 rounded-lg bg-brand-soft px-4 py-3">
            <span className="font-bold text-brand">{i + 1}.</span>
            {s}
          </li>
        ))}
      </ol>

      <h2 className="mt-10 text-2xl font-bold text-brand">Un parcours qui évolue avec vous</h2>
      <p className="mt-2 text-muted">
        Compétence, expérience, performance, responsabilité, puis opportunités financières.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {niveaux.map((n) => (
          <div key={n.n} className="rounded-xl border border-line px-4 py-3">
            <span className="text-sm font-bold text-accent">Niveau {n.n}</span>
            <p className="font-semibold">{n.nom}</p>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <Link href="/espace-pro" className="rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark">
          Je veux postuler
        </Link>
      </div>
    </div>
  );
}
