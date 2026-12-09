// Le petit serveur de l'usine sur Cloudflare (docs/suivi.md). Trois adresses :
//   POST /compter   un paquet de jalons envoyé par un jeu (commun/web/suivi.ts) ; ajoute seulement à des compteurs
//   GET  /tableau   les chiffres de la page, en JSON (?jeu=tatou&portail=itch&jours=7)
//   GET  /          la page « Où partent les joueurs »
// Rien n'est gardé de celui qui joue : ni compte, ni adresse, ni numéro de partie (ce numéro sert seulement, en
// mémoire, à ne pas compter deux fois une étape renvoyée). Tout passe par un seul Durable Object (base SQLite).
import R from "./reglages.json" with { type: "json" };
import { creerFrein, jourDe, lirePaquet, seauDe, tableau } from "./regles.ts";
import type { LigneCompte } from "./regles.ts";
import { page } from "./page.ts";

// Le peu de Cloudflare dont on a besoin (sans dépendance de types).
interface Curseur { toArray(): Record<string, unknown>[] }
interface Sql { exec(requete: string, ...valeurs: unknown[]): Curseur }
interface EtatObjet { storage: { sql: Sql } }
interface Souche { fetch(requete: Request): Promise<Response> }
interface Espace { idFromName(nom: string): unknown; get(id: unknown): Souche }
interface Env { COMPTEUR: Espace }

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };

function json(statut: number, corps: unknown): Response {
  return new Response(JSON.stringify(corps), { status: statut, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}

export default {
  async fetch(requete: Request, env: Env): Promise<Response> {
    const url = new URL(requete.url);
    if (requete.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (requete.method === "GET" && url.pathname === "/") {
      return new Response(page(), { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }
    if ((requete.method === "POST" && url.pathname === "/compter") || (requete.method === "GET" && url.pathname === "/tableau")) {
      return env.COMPTEUR.get(env.COMPTEUR.idFromName("usine")).fetch(requete);
    }
    return json(404, { ok: false });
  },
};

export class Compteur {
  private sql: Sql;
  private vus = new Set<string>();
  private jalonsConnus = new Set<string>(); // « jeu:jalon » déjà dans la base
  private frein = creerFrein(Date.now);

  constructor(etat: EtatObjet) {
    this.sql = etat.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS compte (
      jeu TEXT NOT NULL, portail TEXT NOT NULL, jalon TEXT NOT NULL, jour TEXT NOT NULL, seau INTEGER NOT NULL, n INTEGER NOT NULL,
      PRIMARY KEY (jeu, portail, jalon, jour, seau))`);
    for (const l of this.sql.exec("SELECT DISTINCT jeu, jalon FROM compte").toArray()) this.jalonsConnus.add(`${String(l.jeu)}:${String(l.jalon)}`);
  }

  async fetch(requete: Request): Promise<Response> {
    if (requete.method === "POST") return this.compter(requete);
    return this.lire(new URL(requete.url));
  }

  private nombreDeJalons(jeu: string): number {
    let n = 0;
    for (const cle of this.jalonsConnus) if (cle.startsWith(`${jeu}:`)) n += 1;
    return n;
  }

  private async compter(requete: Request): Promise<Response> {
    if (!this.frein(requete.headers.get("CF-Connecting-IP") ?? "")) return json(429, { ok: false, raison: "trop_vite" });
    const paquet = lirePaquet(await requete.text());
    if (!paquet) return json(400, { ok: false, raison: "paquet" });
    const jour = jourDe(Date.now());
    // Une ligne écrite par (jalon, seau) du paquet.
    const comptes = new Map<string, number>();
    for (const { jalon, secondes } of paquet.jalons) {
      const vu = `${paquet.partie}:${jalon}`;
      if (this.vus.has(vu)) continue;
      const connu = `${paquet.jeu}:${jalon}`;
      if (!this.jalonsConnus.has(connu)) {
        if (this.nombreDeJalons(paquet.jeu) >= R.jalonsParJeuMax) continue;
        this.jalonsConnus.add(connu);
      }
      if (this.vus.size >= R.vusMax) this.vus.clear();
      this.vus.add(vu);
      const cle = `${jalon}\n${seauDe(secondes)}`;
      comptes.set(cle, (comptes.get(cle) ?? 0) + 1);
    }
    for (const [cle, n] of comptes) {
      const [jalon, seau] = cle.split("\n");
      this.sql.exec(
        "INSERT INTO compte (jeu, portail, jalon, jour, seau, n) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(jeu, portail, jalon, jour, seau) DO UPDATE SET n = n + excluded.n",
        paquet.jeu, paquet.portail, jalon, jour, Number(seau), n,
      );
    }
    return json(200, { ok: true });
  }

  // Les chiffres de la page : les jeux (joueurs qui ont ouvert, par portail), les étapes d'un jeu et ses joueurs par jour.
  private lire(url: URL): Response {
    const jeu = url.searchParams.get("jeu") ?? "";
    const portail = url.searchParams.get("portail") ?? "";
    const jours = Number(url.searchParams.get("jours")) || 0;
    const depuis = jours > 0 ? jourDe(Date.now() - (jours - 1) * 86400000) : "";
    const jeux = this.sql.exec("SELECT jeu, portail, SUM(n) AS joueurs FROM compte WHERE jalon = 'ouvert' GROUP BY jeu, portail").toArray();
    const filtre = "jeu = ? AND (? = '' OR portail = ?) AND jour >= ?";
    const lignes = this.sql.exec(`SELECT jalon, seau, SUM(n) AS n FROM compte WHERE ${filtre} GROUP BY jalon, seau`, jeu, portail, portail, depuis).toArray();
    const parJour = this.sql.exec(`SELECT jour, SUM(n) AS n FROM compte WHERE ${filtre} AND jalon = 'ouvert' GROUP BY jour ORDER BY jour`, jeu, portail, portail, depuis).toArray();
    const etapes = tableau(lignes.map((l) => ({ jalon: String(l.jalon), seau: Number(l.seau), n: Number(l.n) }) satisfies LigneCompte));
    return json(200, { jeux, etapes, parJour });
  }
}
