import type { Metadata } from "next";
import Link from "next/link";
import { Contact, Espace, Statut } from "@/components/Espace";
import { Formulaire } from "@/components/Formulaire";
import { envoyerDevis, postuler } from "@/lib/actions";
import { utilisateurConnecte } from "@/lib/auth";
import { demandesOuvertes, listerCategoriesOuvertes, mesMissions, prestataireDe } from "@/lib/metier";
import { fcfa, quand } from "@/lib/format";

export const metadata: Metadata = { title: "Espace prestataire" };

async function Tableau() {
  const moi = await utilisateurConnecte();
  const p = await prestataireDe(moi.id);

  if (!p) {
    const categories = await listerCategoriesOuvertes();
    return (
      <Formulaire action={postuler} bouton="Envoyer ma candidature" className="mt-6 space-y-4">
        <p className="text-muted">Présentez votre métier. ZADIA étudie chaque candidature avant de l&apos;accepter.</p>
        <fieldset>
          <legend className="text-sm font-semibold">Vos métiers</legend>
          {categories.map((c) => (
            <label key={c.id} className="mt-1 flex gap-2"><input type="checkbox" name="categories" value={c.id} /> {c.nom}</label>
          ))}
        </fieldset>
        <Contact telephone={moi.telephone} commune={moi.commune} />
        <label className="etiquette">Années d&apos;expérience
          <input name="experience" type="number" min={0} max={60} required className="champ" />
        </label>
        <label className="etiquette">Votre expérience
          <textarea name="description" rows={4} maxLength={1000} className="champ" />
        </label>
      </Formulaire>
    );
  }

  if (p.statut !== "valide") {
    const messages = {
      en_attente: "Candidature reçue. ZADIA va l'étudier et vous contacter.",
      refuse: "Votre candidature n'a pas été retenue.",
      suspendu: "Votre compte prestataire est suspendu. Contactez ZADIA.",
    };
    return <p className="carte mt-6">{messages[p.statut]}</p>;
  }

  const [ouvertes, missions] = await Promise.all([demandesOuvertes(moi.id), mesMissions(moi.id)]);
  const gains = missions.filter((m) => m.statut === "terminee")
    .reduce((s, m) => s + m.total - Math.round((m.total * Number(m.commissionPourcent)) / 100), 0);

  return (
    <div className="mt-6 space-y-8">
      <div className="grid grid-cols-3 gap-2 text-center text-xs sm:text-base">
        <p className="carte !px-2"><b className="block text-base sm:text-xl">{missions.filter((m) => m.statut === "terminee").length}</b>terminées</p>
        <p className="carte !px-2"><b className="block text-base sm:text-xl">{p.noteMoyenne ?? "–"}</b>note sur 5</p>
        <p className="carte !px-2"><b className="block text-base sm:text-xl">{fcfa(gains)}</b>après commission</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-brand">Mes missions</h2>
        {!missions.length && <p className="text-muted">Aucune mission pour le moment.</p>}
        {missions.map((m) => (
          <Link key={m.id} href={`/espace-pro/missions/${m.id}`} className="carte flex flex-wrap items-center justify-between gap-2 hover:bg-brand-soft">
            <span><b>{m.service}</b> · {m.commune} · {fcfa(m.total)}</span>
            <Statut s={m.statut} />
          </Link>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-brand">Demandes disponibles</h2>
        {!ouvertes.length && <p className="text-muted">Aucune demande dans vos métiers pour l&apos;instant.</p>}
        {ouvertes.map((d) => (
          <div key={d.id} className="carte space-y-2">
            <p><b>{d.service}</b> · {d.commune} {d.urgente && <span className="font-bold text-red-700">· URGENT</span>}</p>
            <p className="text-sm text-muted">{quand(d.dateSouhaitee)}</p>
            {d.description && <p>{d.description}</p>}
            {d.monDevis !== null ? (
              <p className="font-semibold text-brand">Votre devis envoyé : {fcfa(d.monDevis)}</p>
            ) : (
              <details>
                <summary className="cursor-pointer font-semibold text-brand">Proposer un devis</summary>
                <Formulaire action={envoyerDevis} bouton="Envoyer le devis" className="mt-3 space-y-3">
                  <input type="hidden" name="demandeId" value={d.id} />
                  <label className="etiquette">Main-d&apos;œuvre (FCFA)
                    <input name="mainOeuvre" type="number" min={0} step={1} required className="champ" />
                  </label>
                  <label className="etiquette">Pièces et produits (FCFA)
                    <input name="pieces" type="number" min={0} step={1} defaultValue={0} className="champ" />
                  </label>
                  <label className="etiquette">Détail
                    <textarea name="detail" rows={2} className="champ" />
                  </label>
                </Formulaire>
              </details>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}

export default function Page() {
  return <Espace titre="Espace prestataire"><Tableau /></Espace>;
}
