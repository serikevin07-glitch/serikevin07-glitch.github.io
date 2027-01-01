# Site officiel d’IGTMAPSIG

Ce dépôt est le site officiel d’IGTMAPSIG, à l’adresse https://serikevin07-glitch.github.io/. L’application elle-même vit dans son propre dépôt, à l’adresse https://serikevin07-glitch.github.io/sig-ci/.

Le site est **privé** pendant toute sa validation :

- un visiteur sans accès ne voit que la page « Accès réservé » ;
- les textes, les photos, les versions à télécharger et les coordonnées ne sont pas dans ce dépôt : ils viennent de la base Supabase, et la base (règles RLS) ne donne que le contenu validé, aux seules personnes autorisées ;
- la page porte la balise « noindex », et robots.txt écarte les moteurs de recherche du reste.

On s’y connecte avec son mot de passe et sa double authentification (l’administrateur), ou avec un code reçu par e-mail (une personne autorisée). La session est gardée pour l’onglet seulement : elle se ferme avec lui, ou après 30 minutes sans activité. La clé écrite dans le code est la clé publique de Supabase : elle ne donne aucun droit à elle seule.

## Privé ou public

C’est un réglage de la base. Seul l’administrateur le change, dans l’application (administration, onglet « 🌐 Site », version 3.34). Le code du site ne décide de rien : sans compte, il demande les textes à la base, et montre ce qu’elle donne.

- **Privé** : la base ne donne rien à un visiteur, qui voit « Accès réservé ».
- **Public** : la base donne à tout le monde les textes, les fonctionnalités et les versions validés. Les coordonnées, les messages et la liste des accès restent fermés. Le formulaire de contact n’apparaît que pour une personne autorisée, connectée par « Espace privé », en bas de la page.
- L’administrateur connecté a un bouton « 👁 Voir comme un visiteur » : il voit la page du visiteur avant même l’ouverture.
- Tant que la base n’a pas répondu, la page dit seulement « Ouverture… » : ni « privé », ni « public ».

Le jour de l’ouverture, une petite publication est aussi nécessaire pour les moteurs de recherche : enlever la balise « noindex » d’`index.html` (et son titre « accès réservé »), et les lignes « Disallow » de `robots.txt`, car Google doit pouvoir lire le code pour voir la page.

## Les fichiers

- `index.html` : la page (l’accès réservé, puis le site).
- `css/site.css` : la mise en page.
- `js/site.js` : l’ouverture (privé ou public), la connexion et l’affichage du contenu venu de la base.
- `js/tuto.js` : le tuto en vidéo, dans « Comment ça marche » : la vidéo complète et son sommaire sur un ordinateur, les petites vidéos de l’application sur un téléphone. Rien n’est téléchargé avant qu’on lance une vidéo.
- `video/tuto.mp4` : la vidéo complète, couchée (4 min 19). Faite pour être montrée à tout le monde, elle n’a rien de privé : le personnage et les données sont inventés, et l’adresse du site n’y est pas.
- `js/planete.js` : la planète animée (contours des terres : Natural Earth, domaine public).
- `js/noel.js`, `js/noel-decor.js` et `css/noel.css` : les décorations de Noël, du 24 décembre au 2 janvier (les mêmes que dans l’application). Le bouton 🎄, en bas à droite, les coupe.
- `js/supabase.js` : la bibliothèque de Supabase (licence MIT), la même que dans l’application.
- `fonts/` : les polices Inter et Space Grotesk (licence SIL Open Font License 1.1, voir les fichiers LICENCE).
- `img/` : le logo et les icônes d’IGTMAPSIG.
- `robots.txt`, `404.html`, `.nojekyll` (GitHub Pages publie les fichiers tels quels).
