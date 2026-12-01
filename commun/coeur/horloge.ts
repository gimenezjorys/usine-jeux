// Horloge du jeu : le temps passe seulement quand l'affichage appelle avancer().
// Aucune lecture de l'heure ici : c'est ce qui permet d'accélérer le temps en test et de compiler pour Roblox.

export interface Horloge {
  secondes: number; // temps de jeu écoulé depuis le début de la partie
  enPause: boolean; // vrai pendant une pub ou un menu
  vitesse: number; // 1 en jeu normal, plus en test
}

export function creerHorloge(): Horloge {
  return { secondes: 0, enPause: false, vitesse: 1 };
}

// Fait passer le temps et renvoie les secondes de jeu réellement écoulées.
export function avancer(horloge: Horloge, secondesReelles: number): number {
  if (horloge.enPause || secondesReelles <= 0) return 0;
  const ecoule = secondesReelles * horloge.vitesse;
  horloge.secondes += ecoule;
  return ecoule;
}
