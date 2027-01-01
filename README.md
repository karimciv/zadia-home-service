# ZADIA Home Service

Site web de ZADIA Home Service : services à domicile à Abidjan (nettoyage et plomberie au lancement).
Organiser les services, valoriser les compétences, créer des opportunités.

## Technologies

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Prévus : Neon (PostgreSQL), Clerk (connexion par téléphone), Vercel (hébergement), Cloudflare (domaine, sécurité, stockage R2)

## Lancer le site en local

1. `npm install`
2. Copier `.env.example` en `.env.local` et remplir les 4 valeurs (Neon, Clerk, CODE_SECRET).
3. Les tables Neon existent déjà : ne relancez pas la migration. Si le catalogue est vide : `npm run db:catalogue`.
4. `npm run dev`, puis ouvrir http://localhost:3000.

### Devenir administrateur

Créez votre compte sur le site, ouvrez une fois l'espace client, puis dans Neon (SQL Editor) :

```sql
update utilisateurs set role = 'admin' where email = 'votre-email';
```

La page `/admin` permet alors de valider les prestataires.

## Les espaces

- `/espace-client` : demander un service, comparer les devis, code de validation, note
- `/espace-pro` : candidature, demandes disponibles, devis, missions, gains
- `/admin` : candidatures des prestataires

Règles et accès à la base : `src/lib/metier.ts`.

## Vérifier avant de publier

```bash
npm run lint
npm run build
```

## Où modifier le contenu

- `src/config/site.ts` : nom, slogan, coordonnées de contact (à compléter), menu, services, paliers d'abonnement
- `src/app/` : une page par dossier (accueil, services, abonnements, devenir-prestataire, contact)
- `src/components/` : en-tête et pied de page

## Étapes suivantes

1. Déploiement Vercel (mêmes 4 variables), domaine Cloudflare
2. Paiement Mobile Money
3. Photos et pièces d'identité (Cloudflare R2)
4. Notifications, puis version installable (PWA)
