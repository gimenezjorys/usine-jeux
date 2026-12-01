// Textes affichés : on choisit la langue du joueur parmi celles du jeu, puis t("cle", { n: 3 })
// remplace {n} dans le texte. Une clé absente s'affiche telle quelle (ça se voit, ça ne plante pas).

export type Dictionnaire = Record<string, string>;

export interface Traducteur {
  langue: string;
  t(cle: string, valeurs?: Record<string, string | number>): string;
  nombre(valeur: number): string;
}

// preferees : navigator.languages, par exemple ["fr-FR", "en-US"].
export function choisirLangue(disponibles: readonly string[], preferees: readonly string[], parDefaut: string): string {
  for (const code of preferees) {
    const langue = code.toLowerCase().split("-")[0];
    if (disponibles.includes(langue)) return langue;
  }
  return parDefaut;
}

export function creerTraducteur(langue: string, dictionnaire: Dictionnaire): Traducteur {
  // Arrondi vers le bas, avec une décimale sous 10 (« 0,5 par seconde ») : on n'affiche jamais plus qu'on a.
  const format = new Intl.NumberFormat(langue, { maximumFractionDigits: 1 });
  const nombre = (valeur: number): string => format.format(valeur < 10 ? Math.floor(valeur * 10) / 10 : Math.floor(valeur));
  return {
    langue,
    nombre,
    t: (cle, valeurs = {}) => {
      let texte = dictionnaire[cle] ?? cle;
      for (const [nom, valeur] of Object.entries(valeurs)) {
        texte = texte.split(`{${nom}}`).join(typeof valeur === "number" ? nombre(valeur) : valeur);
      }
      return texte;
    },
  };
}
