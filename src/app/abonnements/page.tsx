import type { Metadata } from "next";
import Link from "next/link";
import { paliersAbonnement } from "@/config/site";

export const metadata: Metadata = {
  title: "Abonnements",
  description: "Les formules d'abonnement ZADIA Home Service : prestations régulières et réductions.",
};

const avantages = [
  "Réductions sur vos prestations",
  "Priorité de planification",
  "Suivi régulier",
  "Accès à certains packs de services",
  "Conditions préférentielles",
  "Avantages de fidélité",
];

export default function AbonnementsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <h1 className="text-4xl font-extrabold">Abonnements</h1>
      <p className="mt-3 text-muted">
        Pour les clients qui ont des besoins réguliers : nettoyage régulier, entretien du logement ou des
        bureaux, maintenance, packs de services. Vous planifiez vos prestations sur une période et
        bénéficiez d&apos;avantages.
      </p>

      <h2 className="mt-10 text-2xl font-bold text-brand">Réductions selon le niveau de souscription</h2>
      <div className="mt-4 overflow-hidden rounded-2xl border border-line">
        <table className="w-full text-left">
          <thead className="bg-brand-soft text-sm uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-3">Niveau de souscription</th>
              <th className="px-5 py-3">Réduction</th>
            </tr>
          </thead>
          <tbody>
            {paliersAbonnement.map((p) => (
              <tr key={p.niveau} className="border-t border-line">
                <td className="px-5 py-4 font-medium">{p.niveau}</td>
                <td className="px-5 py-4 font-bold text-brand">{p.reduction}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">
        Ces pourcentages sont indicatifs et pourront être ajustés. Les conditions précises seront définies dans
        le contrat d&apos;abonnement.
      </p>

      <h2 className="mt-10 text-2xl font-bold text-brand">Les avantages</h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {avantages.map((a) => (
          <li key={a} className="rounded-lg bg-brand-soft px-4 py-3">
            {a}
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-2xl font-bold text-brand">Paiement échelonné</h2>
      <p className="mt-3 text-muted">
        Pour certaines catégories de clients disposant de revenus réguliers, le coût de l&apos;abonnement pourra
        être réparti sur plusieurs échéances. Le respect des échéances est nécessaire pour conserver les
        avantages de la formule.
      </p>

      <div className="mt-10">
        <Link href="/contact" className="rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark">
          Me renseigner sur les abonnements
        </Link>
      </div>
    </div>
  );
}
