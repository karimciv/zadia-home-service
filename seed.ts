import { config } from "dotenv";
import { getDb, categories, services } from "./index";

config({ path: ".env.local" });

// Données de départ : les deux métiers du lancement (nettoyage et plomberie).
// Les autres métiers existent mais ne sont pas encore ouverts.
const catalogue = [
  {
    nom: "Nettoyage et entretien",
    slug: "nettoyage",
    ouvertAuLancement: true,
    services: [
      "Nettoyage de maison ou d'appartement",
      "Nettoyage de bureaux et commerces",
      "Nettoyage de canapés et tapis",
      "Nettoyage de vitres",
      "Nettoyage après construction",
    ],
  },
  {
    nom: "Plomberie",
    slug: "plomberie",
    ouvertAuLancement: true,
    services: ["Débouchage", "Réparation de fuites", "Installation sanitaire", "Dépannage urgent"],
  },
  { nom: "Climatisation", slug: "climatisation", ouvertAuLancement: false, services: [] },
  { nom: "Électricité", slug: "electricite", ouvertAuLancement: false, services: [] },
  { nom: "Électroménager", slug: "electromenager", ouvertAuLancement: false, services: [] },
];

async function main() {
  const db = getDb();
  for (const c of catalogue) {
    const [cat] = await db
      .insert(categories)
      .values({ nom: c.nom, slug: c.slug, ouvertAuLancement: c.ouvertAuLancement })
      .onConflictDoUpdate({ target: categories.slug, set: { nom: c.nom, ouvertAuLancement: c.ouvertAuLancement } })
      .returning();
    for (const nom of c.services) {
      // Évite les doublons si le script est relancé.
      const existe = await db.query.services.findFirst({
        where: (s, { and, eq }) => and(eq(s.categorieId, cat.id), eq(s.nom, nom)),
      });
      if (!existe) await db.insert(services).values({ categorieId: cat.id, nom });
    }
  }
  console.log("Catalogue de départ enregistré.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
