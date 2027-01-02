import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Espace } from "@/components/Espace";
import { Formulaire } from "@/components/Formulaire";
import { deciderCandidature } from "@/lib/actions";
import { utilisateurConnecte } from "@/lib/auth";
import { candidatures } from "@/lib/metier";

export const metadata: Metadata = { title: "Administration" };

async function Candidatures() {
  const moi = await utilisateurConnecte();
  if (moi.role !== "admin") notFound();
  const liste = await candidatures();
  return (
    <div className="mt-6 space-y-3">
      {!liste.length && <p className="text-muted">Aucune candidature.</p>}
      {liste.map((c) => (
        <div key={c.id} className="carte space-y-2">
          <p><b>{c.prenom} {c.nom}</b> · {c.telephone} · {c.commune}</p>
          <p className="text-sm text-muted">{c.metiers} · {c.experience} an(s) · statut : {c.statut.replace("_", " ")}</p>
          {c.description && <p>{c.description}</p>}
          <div className="flex flex-wrap gap-3">
            {(c.statut === "valide"
              ? [["suspendu", "Suspendre"]]
              : [["valide", "Valider"], ["refuse", "Refuser"]]
            ).map(([statut, libelle]) => (
              <Formulaire key={statut} action={deciderCandidature} bouton={libelle} secondaire={statut !== "valide"}>
                <input type="hidden" name="prestataireId" value={c.id} />
                <input type="hidden" name="statut" value={statut} />
              </Formulaire>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Page() {
  return <Espace titre="Candidatures prestataires"><Candidatures /></Espace>;
}
