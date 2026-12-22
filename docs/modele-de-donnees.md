# Modèle de données ZADIA Home Service

Le schéma exécutable est dans `src/db/schema.ts`. La migration SQL est dans `drizzle/`.

## Schéma des entités et des associations

```mermaid
erDiagram
    UTILISATEURS ||--o| PRESTATAIRES : "peut être"
    UTILISATEURS ||--o{ DEMANDES : "passe (client)"
    UTILISATEURS ||--o{ ABONNEMENTS : "souscrit"
    UTILISATEURS ||--o{ LITIGES : "ouvre"
    CATEGORIES ||--o{ SERVICES : "regroupe"
    CATEGORIES }o--o{ PRESTATAIRES : "exerce (prestataire_categories)"
    SERVICES ||--o{ DEMANDES : "concerne"
    PRESTATAIRES |o--o{ DEMANDES : "est affecté à"
    DEMANDES ||--o{ DEVIS : "reçoit"
    PRESTATAIRES ||--o{ DEVIS : "établit"
    DEMANDES ||--o| INTERVENTIONS : "donne lieu à"
    DEVIS ||--o{ INTERVENTIONS : "est retenu pour"
    INTERVENTIONS ||--o{ PHOTOS_INTERVENTION : "contient"
    INTERVENTIONS ||--o{ PAIEMENTS : "est réglée par"
    INTERVENTIONS ||--o| EVALUATIONS : "reçoit"
    INTERVENTIONS ||--o{ LITIGES : "peut avoir"
    UTILISATEURS ||--o{ EVALUATIONS : "rédige"
    PRESTATAIRES ||--o{ EVALUATIONS : "est noté par"
```

## Cardinalités (pour le MCD en Merise)

| Association | Côté A | Côté B |
|---|---|---|
| Un utilisateur est (ou non) un prestataire | Utilisateur : 0,1 | Prestataire : 1,1 |
| Un client passe des demandes | Utilisateur : 1,1 | Demande : 0,n |
| Une catégorie regroupe des services | Catégorie : 1,1 | Service : 0,n |
| Un prestataire exerce des catégories | Prestataire : 0,n | Catégorie : 0,n |
| Une demande concerne un service | Demande : 1,1 | Service : 0,n |
| Une demande est affectée à un prestataire | Demande : 0,1 | Prestataire : 0,n |
| Une demande reçoit des devis | Demande : 1,1 | Devis : 0,n |
| Un devis est établi par un prestataire | Devis : 1,1 | Prestataire : 0,n |
| Une demande donne lieu à une intervention | Demande : 0,1 | Intervention : 1,1 |
| Une intervention contient des photos | Intervention : 1,1 | Photo : 0,n |
| Une intervention est réglée par des paiements | Intervention : 1,1 | Paiement : 0,n |
| Une intervention reçoit une évaluation | Intervention : 0,1 | Évaluation : 1,1 |
| Une intervention peut avoir des litiges | Intervention : 1,1 | Litige : 0,n |

Les tables `prestataire_categories` (association plusieurs-à-plusieurs) et `photos_intervention` (entité dépendante) sont les seules tables d'association du modèle.

## Règles de gestion appliquées par la base

- La note d'une évaluation est comprise entre 1 et 5.
- Le niveau d'un prestataire est compris entre 1 et 6.
- Le total d'un devis est égal à la main-d'œuvre plus les pièces.
- Dans un paiement, le montant est égal à la commission plus la part du prestataire.
- Une intervention ne peut avoir qu'une évaluation, et une demande qu'une intervention.
- Le taux de commission d'une catégorie est compris entre 0 et 100 (15 % par défaut).

## Choix de conception à connaître

- **Commission copiée dans le paiement** : le taux, la commission et la part du prestataire sont enregistrés au moment du paiement. Si tu changes ensuite le taux d'une catégorie, l'historique reste juste.
- **Code de validation jamais en clair** : la base garde seulement son empreinte (`code_validation_hash`) et un compteur d'essais pour limiter les tentatives. L'application enverra le code au client et le comparera à l'empreinte.
- **Fichiers hors base** : photos et pièces d'identité vont sur Cloudflare R2. La base ne garde que la clé de stockage.
- **Montants en FCFA entiers** : il n'y a pas de centimes en FCFA.
- **Identité chez Clerk** : `utilisateurs.clerk_id` relie la fiche à l'utilisateur Clerk. Le mot de passe et la vérification du téléphone restent gérés par Clerk, jamais par la base.
- **Géolocalisation** : latitude et longitude sont déjà prévues sur les demandes. Une extension PostGIS pourra être ajoutée plus tard pour chercher les prestataires proches.

## Ce qui n'est pas encore modélisé (volontairement)

- Messages du chat (version 2).
- Solde prépayé du prestataire pour couvrir la commission des paiements en cash.
- Notifications.
- Parcours de formation des niveaux 1 à 6 au-delà du simple niveau actuel.
