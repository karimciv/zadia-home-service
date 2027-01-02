import type { Metadata } from "next";
import { Contact, Espace } from "@/components/Espace";
import { Formulaire } from "@/components/Formulaire";
import { creerDemande } from "@/lib/actions";
import { utilisateurConnecte } from "@/lib/auth";
import { listerServices } from "@/lib/metier";

export const metadata: Metadata = { title: "Nouvelle demande" };

async function Saisie() {
  const moi = await utilisateurConnecte();
  const services = await listerServices();
  return (
    <Formulaire action={creerDemande} bouton="Envoyer ma demande" className="mt-6 space-y-4">
      <label className="etiquette">Service
        <select name="serviceId" required defaultValue="" className="champ">
          <option value="" disabled>Choisir…</option>
          {services.map((s) => <option key={s.id} value={s.id}>{s.categorie} : {s.nom}</option>)}
        </select>
      </label>
      <Contact telephone={moi.telephone} commune={moi.commune} />
      <label className="etiquette">Adresse précise
        <input name="adresse" required maxLength={300} placeholder="Quartier, rue, repère" className="champ" />
      </label>
      <label className="etiquette">Décrivez le besoin
        <textarea name="description" rows={4} maxLength={1000} className="champ" />
      </label>
      <label className="etiquette">Date souhaitée (facultatif)
        <input name="date" type="datetime-local" className="champ" />
      </label>
      <label className="flex gap-2 text-sm font-semibold"><input type="checkbox" name="urgente" /> C&apos;est urgent</label>
    </Formulaire>
  );
}

export default function Page() {
  return <Espace titre="Nouvelle demande"><Saisie /></Espace>;
}
