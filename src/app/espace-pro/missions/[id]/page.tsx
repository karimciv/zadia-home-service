import { notFound } from "next/navigation";
import { Espace, Statut } from "@/components/Espace";
import { Formulaire } from "@/components/Formulaire";
import { demarrer, validerCode } from "@/lib/actions";
import { utilisateurConnecte } from "@/lib/auth";
import { detailMission } from "@/lib/metier";
import { fcfa, quand } from "@/lib/format";

async function Mission({ params }: { params: Promise<{ id: string }> }) {
  const moi = await utilisateurConnecte();
  const { id } = await params;
  const m = await detailMission(moi.id, id);
  if (!m) notFound();
  const commission = Math.round((m.total * Number(m.commissionPourcent)) / 100);
  const cachee = <input type="hidden" name="demandeId" value={m.id} />;

  return (
    <div className="mt-6 space-y-4">
      <div className="carte space-y-2">
        <Statut s={m.statut} />
        <p className="text-lg font-bold">{m.service}</p>
        <p>{m.adresse}, {m.commune}</p>
        <p>Client : {m.client || "Client"} · <a className="underline" href={`tel:${m.telephone}`}>{m.telephone}</a></p>
        <p className="text-muted">{quand(m.dateSouhaitee)}</p>
        {m.description && <p>{m.description}</p>}
        <p>Devis {fcfa(m.total)} · commission {fcfa(commission)} · <b>votre part {fcfa(m.total - commission)}</b></p>
      </div>
      {m.statut === "acceptee" && <Formulaire action={demarrer} bouton="Démarrer l'intervention">{cachee}</Formulaire>}
      {m.statut === "en_intervention" && (
        <Formulaire action={validerCode} bouton="Terminer la mission" className="carte space-y-3">
          {cachee}
          <label className="etiquette">Code à 6 chiffres donné par le client
            <input name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required className="champ" />
          </label>
        </Formulaire>
      )}
    </div>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Espace titre="Ma mission"><Mission params={params} /></Espace>;
}
