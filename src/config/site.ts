// Informations générales du site. À compléter avec les vraies coordonnées avant la mise en ligne.
export const site = {
  name: "ZADIA Home Service",
  shortName: "ZADIA",
  tagline: "Organiser les services, valoriser les compétences, créer des opportunités",
  description:
    "Commandez vos services à domicile à Abidjan en quelques clics : nettoyage, plomberie et plus. ZADIA sélectionne, organise et suit chaque intervention.",
  city: "Abidjan, Côte d'Ivoire",
  year: 2026,
  // Laisser vide tant que les coordonnées ne sont pas définies : elles ne s'affichent pas.
  contact: {
    email: "",
    phone: "",
    whatsapp: "",
  },
  nav: [
    { href: "/services", label: "Services" },
    { href: "/abonnements", label: "Abonnements" },
    { href: "/devenir-prestataire", label: "Devenir prestataire" },
    { href: "/espace-client", label: "Espace client" },
    { href: "/espace-pro", label: "Espace prestataire" },
    { href: "/contact", label: "Contact" },
  ],
} as const;

export const servicesLancement = [
  {
    title: "Nettoyage et entretien",
    items: [
      "Maisons et appartements",
      "Bureaux et commerces",
      "Canapés et tapis",
      "Vitres",
      "Nettoyage après construction",
    ],
  },
  {
    title: "Plomberie",
    items: ["Débouchage", "Réparation de fuites", "Installation sanitaire", "Dépannage urgent"],
  },
] as const;

export const servicesBientot = [
  "Climatisation",
  "Réfrigération",
  "Électroménager",
  "Électricité",
  "Menuiserie",
  "Peinture",
  "Vitrerie",
  "Réparation de téléviseurs",
  "Entretien de jardins et espaces extérieurs",
] as const;

// Paliers de réduction de travail, à ajuster après étude de rentabilité (dossier de présentation).
export const paliersAbonnement = [
  { niveau: "100 000 à 200 000 FCFA", reduction: "5 %" },
  { niveau: "200 000 à 300 000 FCFA", reduction: "10 %" },
  { niveau: "300 000 à 400 000 FCFA", reduction: "15 %" },
] as const;
