import { lienWhatsApp } from "@/config/site";

/** Bouton WhatsApp flottant. Invisible tant qu'aucun numéro n'est renseigné dans site.ts. */
export function BoutonWhatsApp() {
  const lien = lienWhatsApp();
  if (!lien) return null;
  return (
    <a
      href={lien}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Écrire à ZADIA sur WhatsApp"
      className="fixed bottom-5 right-5 z-50 rounded-full bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow-lg hover:opacity-90"
    >
      WhatsApp
    </a>
  );
}
