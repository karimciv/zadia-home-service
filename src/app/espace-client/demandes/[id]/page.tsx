import { notFound } from "next/navigation";
import { Espace, Statut } from "@/components/Espace";
import { Formulaire } from "@/components/Formulaire";
import { annulerDemande, genererCode, noter, repondreDevis } from "@/lib/actions";
import { utilisateurConnecte } from "@/lib/auth";
import { detailClient } from "@/lib/metier";
import { fcfa, quand } from "@/lib/format";

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const moi = await utilisateurConnecte();
  const { id } = await params;
  const detail = await detailClient(moi.id, id);
  if (!detail) notFound();
  const { d, service, offres, evaluation } = detail;
  const cachee = <input type="hidden" name="demandeId" value={d.id} />;

  return (
    <div className="mt-6 space-y-6">
      <div className="carte space-y-2">
        <Statut s={d.statut} />
        <p className="text-lg font-bold">{service}</p>
        <p className="text-muted">{d.adresse}, {d.commune} · {quand(d.dateSouhaitee)}</p>
        {d.description && <p>{d.description}</p>}
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-brand">Devis</h2>
        {!offres.length && <p className="text-muted">Aucun devis pour le moment. Revenez un peu plus tard.</p>}
        {offres.map((o) => (
          <div key={o.devis.id} className="carte space-y-2">
            <p className="text-lg font-bold">{fcfa(o.devis.totalFcfa)}</p>
            <p className="text-sm text-muted">
              Main-d&apos;œuvre {fcfa(o.devis.montantMainOeuvreFcfa)} · pièces {fcfa(o.devis.montantPiecesFcfa)}
            </p>
            <p className="text-sm">
              {o.prenom || "Prestataire"} · niveau {o.niveau} · {o.note ? `${o.note}/5 (${o.avis} avis)` : "pas encore noté"}
            </p>
            {o.devis.detail && <p>{o.devis.detail}</p>}
            {o.devis.statut === "accepte" && <p className="font-semibold">Devis accepté · téléphone : {o.telephone}</p>}
            {o.devis.statut === "refuse" && <p className="text-sm text-muted">Non retenu</p>}
            {o.devis.statut === "propose" && d.statut === "devis_envoye" && (
              <div className="flex flex-wrap gap-3">
                <Formulaire action={repondreDevis} bouton="Accepter">
                  <input type="hidden" name="devisId" value={o.devis.id} />
                  <input type="hidden" name="choix" value="accepter" />
                </Formulaire>
                <Formulaire action={repondreDevis} bouton="Refuser" secondaire>
                  <input type="hidden" name="devisId" value={o.devis.id} />
                  <input type="hidden" name="choix" value="refuser" />
                </Formulaire>
              </div>
            )}
          </div>
        ))}
      </section>

      {(d.statut === "acceptee" || d.statut === "en_intervention") && (
        <section className="carte space-y-2">
          <h2 className="text-xl font-bold text-brand">Code de validation</h2>
          <p className="text-sm text-muted">Le code ne s&apos;affiche qu&apos;une fois. Un nouveau code remplace l&apos;ancien.</p>
          <Formulaire action={genererCode} bouton="Afficher un code">{cachee}</Formulaire>
        </section>
      )}

      {d.statut === "terminee" && (evaluation ? (
        <p className="carte">Votre note : <b>{evaluation.note}/5</b> {evaluation.commentaire}</p>
      ) : (
        <section className="carte">
          <h2 className="text-xl font-bold text-brand">Noter le prestataire</h2>
          <Formulaire action={noter} bouton="Envoyer ma note" className="mt-3 space-y-3">
            {cachee}
            <label className="etiquette">Note
              <select name="note" required defaultValue="" className="champ">
                <option value="" disabled>Choisir…</option>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}/5</option>)}
              </select>
            </label>
            <label className="etiquette">Commentaire
              <textarea name="commentaire" rows={3} className="champ" />
            </label>
          </Formulaire>
        </section>
      ))}

      {["nouvelle", "devis_envoye", "acceptee"].includes(d.statut) && (
        <Formulaire action={annulerDemande} bouton="Annuler la demande" secondaire>{cachee}</Formulaire>
      )}
    </div>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Espace titre="Ma demande"><Detail params={params} /></Espace>;
}
