# Marlo's Lucky Catch sur CrazyGames

Même méthode que Tatou (`jeux/tatou/promo/crazygames.md`) : le compte est celui d'un parent, Claude prépare tout, **le parent clique lui-même sur « Submit »**. Règles relues le 7 décembre 2026 : [couvertures et vidéo](https://docs.crazygames.com/requirements/game-covers/), [technique](https://docs.crazygames.com/requirements/technical/).

**Pas encore prêt** : il manque les planches 3, 5 à 9 (la 9 donne la miniature). Les couvertures et la vidéo se font après P8 (même méthode que `jeux/tatou/promo/images.ts`).

## Ce qu'on envoie

| Quoi | Fichier | Règle |
|---|---|---|
| Le jeu | `dist/marlo-crazygames.zip` (`npm run zip -- marlo` sur main) | `index.html` à la racine, moins de 20 Mo au premier chargement, 1 500 fichiers au plus |
| Couvertures | `images/crazygames-paysage-1920x1080.png`, `crazygames-portrait-800x1200.png`, `crazygames-carre-800x800.png` | sans bordure ni logo, seul texte : le titre |
| Vidéo | `images/crazygames-video-20s-1920x1080.mp4` + la même en portrait 2:3 | 15 à 20 s, sans son, sans curseur, 50 Mo au plus |

## Le formulaire, champ par champ

1. **Game title** : `Marlo's Lucky Catch`
2. **Game files** : `marlo-crazygames.zip`, HTML5, moteur `Phaser`.
3. **Orientation** : `Landscape`. **Mobile / touch** : oui. **Multiplayer** : non.
4. **Category** : `Casual` ; deuxième genre si possible : `Clicker`.
5. **Tags** : `Fishing`, `Collecting`, `Idle`, `Upgrade`, `Cute`, `Animal`, `2D`, `Mobile`.
6. **Short description** :
   > Cast, hook, collect: catch all 25 fish with Marlo the otter!
7. **Description** :
   > Marlo is a little otter in a yellow raincoat who dreams of the catch of a lifetime. Tap the water to cast, wait for the "!", tap to hook, then win the fight by tapping when the needle is in the green.
   >
   > Every fish has a size, a rarity ("1 in 5,000") and a price. Sell your bucket at the stall, or keep your best catches in the aquarium, where they earn coins even while you're away. Buy better baits and upgrades, then unlock new waters: Pond, River, Lake, Reef and the deep Abysses.
   >
   > Legendary fish only bite at the right moment: at night, in the rain, during a storm, or with the right bait. Read the clues in your journal! Reached the Abysses? Rebirth: start again stronger with gems and permanent boosts.
8. **Controls** :
   > Mobile: tap the water to cast, tap on "!" to hook, tap when the needle is in the green. Swipe or use the side arrows to change waters.
   > Keyboard: Space casts, hooks and pulls. 1 to 3 choose the bait, V sells.
9. **Languages** : English, French.
10. **SDK** : oui, CrazyGames SDK v3. Pubs : récompensées choisies par le joueur, et une pub de pause à un moment calme ; aucun achat.
11. **Usage of AI** : oui. Code et textes avec l'aide de Claude, images avec ElevenLabs puis ChatGPT, relus et testés par l'équipe.
12. **Launch** : `Basic Launch`. **Stop** : le parent relit et clique « Submit ».
