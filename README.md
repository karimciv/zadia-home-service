# ZADIA Home Service

Site web de ZADIA Home Service : services à domicile à Abidjan (nettoyage et plomberie au lancement).
Organiser les services, valoriser les compétences, créer des opportunités.

## Technologies

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Prévus : Neon (PostgreSQL), Clerk (connexion par téléphone), Vercel (hébergement), Cloudflare (domaine, sécurité, stockage R2)

## Lancer le site en local

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000.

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

1. Base de données Neon et modèle de données
2. Connexion avec Clerk (rôles client, prestataire, admin)
3. Parcours demande, devis, code de validation, note
4. Paiement Mobile Money
5. Déploiement Vercel, domaine Cloudflare
6. Version installable (PWA), puis application native
