// Exercice 3 : unions (« ceci ou rien ») et générique (une fonction pour tous les types).

// Renvoie l'élément qui a cet id, ou undefined. T peut être n'importe quel objet qui a un id texte.
export function trouverParId<T extends { id: string }>(liste: T[], id: string): T | undefined {
  return liste.find((element) => element.id === id);
}

export interface Article {
  id: string;
  prix: number;
  solde?: number; // prix pendant les soldes, s'il y en a
}

// Le prix à payer, ou undefined si l'article n'existe pas.
export function prixAPayer(articles: Article[], id: string): number | undefined {
  const article = trouverParId(articles, id);
  if (article === undefined) return undefined; // ici TypeScript sait qu'article existe
  return article.solde ?? article.prix; // ?? : le prix soldé s'il est là, sinon le prix normal
}

// Compte les éléments sans .length (web) ni .size() (roblox-ts) : marche des deux côtés.
export function taille<T>(liste: T[]): number {
  let n = 0;
  for (const _ of liste) n += 1;
  return n;
}
