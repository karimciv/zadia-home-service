import type { Metadata } from "next";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contactez ZADIA Home Service pour commander un service, vous abonner ou rejoindre le réseau.",
};

export default function ContactPage() {
  const { email, phone, whatsapp } = site.contact;
  const aDesCoordonnees = Boolean(email || phone || whatsapp);

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-extrabold">Contact</h1>
      <p className="mt-3 text-muted">
        Une question, une demande de service, un abonnement ou une candidature de prestataire ? Écrivez-nous.
      </p>

      <div className="mt-8 rounded-2xl border border-line p-6">
        <h2 className="text-xl font-bold text-brand">Nous joindre</h2>
        {aDesCoordonnees ? (
          <ul className="mt-3 space-y-2">
            {email && <li>E-mail : {email}</li>}
            {phone && <li>Téléphone : {phone}</li>}
            {whatsapp && <li>WhatsApp : {whatsapp}</li>}
          </ul>
        ) : (
          <p className="mt-3 text-muted">
            Les coordonnées seront publiées très bientôt. La commande en ligne arrivera avec l&apos;ouverture de
            la plateforme.
          </p>
        )}
        <p className="mt-4 text-sm text-muted">{site.city}</p>
      </div>
    </div>
  );
}
