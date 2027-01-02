import type { Metadata } from "next";
import Link from "next/link";
import { Espace, Statut } from "@/components/Espace";
import { utilisateurConnecte } from "@/lib/auth";
import { demandesDuClient } from "@/lib/metier";
import { quand } from "@/lib/format";

export const metadata: Metadata = { title: "Espace client" };

async function Demandes() {
  const moi = await utilisateurConnecte();
  const liste = await demandesDuClient(moi.id);
  return (
    <>
      <Link href="/espace-client/nouvelle" className="bouton mt-6 inline-block">Nouvelle demande</Link>
      <h2 className="mt-8 text-xl font-bold text-brand">Mes demandes</h2>
      {!liste.length && <p className="mt-3 text-muted">Aucune demande pour le moment.</p>}
      <ul className="mt-3 space-y-3">
        {liste.map(({ d, service }) => (
          <li key={d.id}>
            <Link href={`/espace-client/demandes/${d.id}`} className="carte flex flex-wrap items-center justify-between gap-2 hover:bg-brand-soft">
              <span><b>{service}</b> · {d.commune}<br /><span className="text-sm text-muted">{quand(d.dateSouhaitee)}</span></span>
              <Statut s={d.statut} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Page() {
  return <Espace titre="Espace client"><Demandes /></Espace>;
}
