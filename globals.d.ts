export {};

export type Role = "client" | "prestataire" | "admin";

declare global {
  // Rôle lu dans le jeton de session (réglage « Customize session token » de Clerk)
  interface CustomJwtSessionClaims {
    metadata: {
      role?: Role;
    };
  }

  // Rôle enregistré côté serveur dans les métadonnées publiques de l'utilisateur Clerk
  interface UserPublicMetadata {
    role?: Role;
  }
}
