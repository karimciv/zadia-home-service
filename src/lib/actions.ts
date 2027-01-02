"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { utilisateurConnecte } from "@/lib/auth";
import * as metier from "@/lib/metier";
import { COMMUNES } from "@/lib/format";

export type Etat = { erreur?: string; message?: string };

const texte = (f: FormData, nom: string, max = 1000) => String(f.get(nom) ?? "").trim().slice(0, max);
const entier = (f: FormData, nom: string) => (texte(f, nom) === "" ? NaN : Number(texte(f, nom)));

function contact(f: FormData) {
  const telephone = texte(f, "telephone", 30).replace(/[\s.-]/g, "");
  if (!/^(\+225)?\d{10}$/.test(telephone)) throw new metier.ErreurMetier("Numéro invalide : 10 chiffres attendus.");
  const commune = texte(f, "commune", 50);
  if (!(COMMUNES as readonly string[]).includes(commune)) throw new metier.ErreurMetier("Choisissez une commune.");
  return { telephone: telephone.replace("+225", ""), commune };
}

/** Exécute une action et transforme les erreurs métier en message affichable. */
async function executer(travail: (utilisateurId: string) => Promise<string | void>): Promise<Etat> {
  const moi = await utilisateurConnecte();
  try {
    const message = await travail(moi.id);
    revalidatePath("/", "layout");
    return { message: message || "C'est enregistré." };
  } catch (e) {
    if (e instanceof metier.ErreurMetier) return { erreur: e.message };
    throw e;
  }
}

export async function creerDemande(_: Etat, f: FormData): Promise<Etat> {
  let id = "";
  const etat = await executer(async (moi) => {
    const adresse = texte(f, "adresse", 300);
    if (!adresse) throw new metier.ErreurMetier("Indiquez l'adresse.");
    const saisie = texte(f, "date");
    // Abidjan est à UTC+0.
    const dateSouhaitee = saisie ? new Date(`${saisie}Z`) : null;
    if (dateSouhaitee && Number.isNaN(dateSouhaitee.getTime())) throw new metier.ErreurMetier("Date invalide.");
    id = await metier.creerDemande(moi, {
      ...contact(f), serviceId: texte(f, "serviceId"), adresse, dateSouhaitee,
      description: texte(f, "description"), urgente: f.get("urgente") === "on",
    });
  });
  if (id) redirect(`/espace-client/demandes/${id}`);
  return etat;
}

export async function repondreDevis(_: Etat, f: FormData) {
  return executer((moi) => metier.repondreDevis(moi, texte(f, "devisId"), f.get("choix") === "accepter"));
}
export async function annulerDemande(_: Etat, f: FormData) {
  return executer((moi) => metier.annulerDemande(moi, texte(f, "demandeId")));
}
export async function genererCode(_: Etat, f: FormData) {
  return executer(async (moi) => {
    const code = await metier.genererCode(moi, texte(f, "demandeId"));
    return `Votre code : ${code}. Notez-le et donnez-le au prestataire seulement quand le travail est fini.`;
  });
}
export async function noter(_: Etat, f: FormData) {
  return executer((moi) => metier.noter(moi, texte(f, "demandeId"), entier(f, "note"), texte(f, "commentaire")));
}
export async function postuler(_: Etat, f: FormData) {
  return executer((moi) => {
    const experience = entier(f, "experience");
    if (!Number.isInteger(experience) || experience < 0 || experience > 60) {
      throw new metier.ErreurMetier("Nombre d'années invalide.");
    }
    return metier.postuler(moi, {
      ...contact(f), experience, description: texte(f, "description"),
      categorieIds: f.getAll("categories").map(String),
    });
  });
}
export async function envoyerDevis(_: Etat, f: FormData) {
  return executer((moi) => metier.envoyerDevis(
    moi, texte(f, "demandeId"), entier(f, "mainOeuvre"), entier(f, "pieces") || 0, texte(f, "detail")));
}
export async function demarrer(_: Etat, f: FormData) {
  return executer((moi) => metier.demarrer(moi, texte(f, "demandeId")));
}
export async function validerCode(_: Etat, f: FormData) {
  return executer((moi) => metier.validerCode(moi, texte(f, "demandeId"), texte(f, "code", 6)));
}
export async function deciderCandidature(_: Etat, f: FormData) {
  return executer((moi) => {
    const statut = texte(f, "statut");
    if (statut !== "valide" && statut !== "refuse" && statut !== "suspendu") {
      throw new metier.ErreurMetier("Décision inconnue.");
    }
    return metier.deciderCandidature(moi, texte(f, "prestataireId"), statut);
  });
}
