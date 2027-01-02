import { Suspense } from "react";
import { COMMUNES, STATUTS } from "@/lib/format";

/** Cadre commun : le titre s'affiche tout de suite, les données de la base ensuite. */
export function Espace({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">{titre}</h1>
      <Suspense fallback={<p className="mt-6 text-muted">Chargement…</p>}>{children}</Suspense>
    </div>
  );
}

export const Statut = ({ s }: { s: keyof typeof STATUTS }) => (
  <span className="rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand">{STATUTS[s]}</span>
);

export function Contact({ telephone, commune }: { telephone: string | null; commune: string | null }) {
  return (
    <>
      <label className="etiquette">Téléphone
        <input name="telephone" type="tel" required defaultValue={telephone ?? ""} placeholder="07 00 00 00 00" className="champ" />
      </label>
      <label className="etiquette">Commune
        <select name="commune" required defaultValue={commune ?? ""} className="champ">
          <option value="" disabled>Choisir…</option>
          {COMMUNES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
    </>
  );
}
