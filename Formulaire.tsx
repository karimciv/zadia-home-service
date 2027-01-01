"use client";

import { useActionState } from "react";
import type { Etat } from "@/lib/actions";

/** Formulaire relié à une action serveur : bouton, attente, message d'erreur ou de succès. */
export function Formulaire({ action, bouton, secondaire, className = "space-y-3", children }: {
  action: (etat: Etat, donnees: FormData) => Promise<Etat>;
  bouton: string;
  secondaire?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const [etat, envoyer, enCours] = useActionState(action, {});
  return (
    <form action={envoyer} className={className}>
      {children}
      <button disabled={enCours} className={secondaire ? "bouton-secondaire" : "bouton"}>
        {enCours ? "Patientez…" : bouton}
      </button>
      <p aria-live="polite" className={etat.erreur ? "font-semibold text-red-700" : "font-semibold text-brand"}>
        {etat.erreur ?? etat.message}
      </p>
    </form>
  );
}
