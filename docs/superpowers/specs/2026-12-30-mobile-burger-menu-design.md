# Menu burger sur mobile — design

## Intention
Sur téléphone, les quatre entrées du bandeau d'un utilisateur connecté (Ma bibliothèque, Rechercher des livres, Mes statistiques, Se déconnecter) passent sur plusieurs lignes et prennent de la place. On les range dans un menu burger.

## Objectifs
- Sous 640 px (`sm` de Tailwind) : bandeau = « BlaBlaBook » + bouton burger ☰ à droite.
- Le bouton ouvre un panneau sous le bandeau : les trois liens empilés, puis « Se déconnecter », séparé par un trait. Le lien de la page courante reste mis en avant (`aria-current`).
- Fermeture : au choix d'un lien (changement de route), au second appui sur le bouton (qui devient ✕), à la touche Échap (le focus revient sur le bouton).
- Accessibilité : bouton nommé « Menu », `aria-expanded`, `aria-controls`.

## Non-objectifs
- Aucun changement sur ordinateur (≥ 640 px).
- Visiteur non connecté : pas de burger, « Se connecter » / « S'inscrire » restent tels quels.

## Approches
1. **Retenue** : un composant client qui enveloppe la nav existante et le bouton de déconnexion. Sur mobile, il les masque derrière un bouton ; sur ordinateur, il les affiche comme aujourd'hui. Une seule copie des liens dans le DOM.
2. Écartée : dupliquer la nav (une version mobile, une version ordinateur). Les liens apparaîtraient deux fois, ce qui rendrait ambigus les sélecteurs des tests e2e et les lecteurs d'écran.
3. Écartée : `<details>/<summary>` sans JS. Pas de fermeture au changement de route ni à Échap avec retour du focus.

## Test
Test e2e Playwright en taille téléphone : ouvrir le menu, aller sur « Mes statistiques ». Le test `smoke` existant (taille ordinateur) doit continuer de passer.
