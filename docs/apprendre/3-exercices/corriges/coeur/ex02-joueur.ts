// Exercice 2 : typer un objet avec une interface, dont un champ facultatif.

export interface Joueur {
  nom: string;
  niveau: number;
  experience: number;
  titre?: string; // facultatif : un id de titre (le texte affiché est dans textes.fr.json)
}

export function creerJoueur(nom: string): Joueur {
  return { nom, niveau: 1, experience: 0 }; // pas de titre au début : le champ est absent
}

// Ajoute de l'expérience et monte de niveau tant qu'un seuil est atteint ; renvoie le nombre de niveaux gagnés.
// seuils[0] : l'expérience totale pour passer au niveau 2, seuils[1] : au niveau 3, etc.
export function gagnerExperience(joueur: Joueur, n: number, seuils: number[], niveauTitre: number): number {
  if (n <= 0) return 0;
  joueur.experience += n;
  let gagnes = 0;
  let seuil: number | undefined = seuils[joueur.niveau - 1]; // undefined après le dernier seuil
  while (seuil !== undefined && joueur.experience >= seuil) {
    joueur.niveau += 1;
    gagnes += 1;
    seuil = seuils[joueur.niveau - 1];
  }
  if (joueur.niveau >= niveauTitre && joueur.titre === undefined) joueur.titre = "veteran";
  return gagnes;
}
