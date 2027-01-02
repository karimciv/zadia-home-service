export const COMMUNES = [
  "Abobo", "Adjamé", "Anyama", "Attécoubé", "Bingerville", "Cocody", "Koumassi",
  "Marcory", "Plateau", "Port-Bouët", "Songon", "Treichville", "Yopougon",
] as const;

export const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;

export const quand = (d: Date | null) =>
  d ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Abidjan" }).format(d)
    : "Dès que possible";

export const STATUTS = {
  nouvelle: "En attente de devis",
  devis_envoye: "Devis reçu",
  acceptee: "Acceptée",
  en_intervention: "Intervention en cours",
  terminee: "Terminée",
  refusee: "Refusée",
  annulee: "Annulée",
} as const;
