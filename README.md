# Ghost Tracker 👻

Jeu mobile humoristique en réalité augmentée : la caméra du téléphone filme le monde réel, des esprits cartoon et translucides s'y cachent ou s'y baladent, et on les traque en tournant le téléphone (gyroscope) pour les aspirer.

## Jouer

Ouvre la page GitHub Pages du dépôt sur ton téléphone Android (Chrome), puis autorise la caméra et les capteurs de mouvement. La caméra exige une page en HTTPS : c'est pour ça que le jeu est servi par GitHub Pages.

Sur ordinateur, le jeu démarre en mode démo : glisse la souris ou utilise les flèches pour regarder autour de toi, et Espace pour aspirer.

## Dans le jeu

- **Menu principal** : Jouer / Continuer, Comment jouer, Réglages (nom de l'agence, son, vibrations).
- **Onglets** : QG, Missions, Boutique, Arsenal, Esprits (la Spectropédie).
- **Missions** : 12 missions de clients (objectifs, esprits interdits, nuit, boss), 3 contrats du jour tirés au sort et 3 commandes du jour à livrer depuis le bocal. Jusqu'à 3 étoiles par mission.
- **Lieux** : chez toi (caméra), manoir, supermarché, camping, métro, cimetière. Réussir la première mission d'un lieu en fait une destination pour toutes les chasses. En mission, on peut aussi rester chez soi : les meubles du lieu s'incrustent alors dans l'image de la caméra.
- **Boutique** : 5 armes, 3 équipements de vision (dont l'infrarouge), 4 lampes, 5 gadgets, des objets, des améliorations et des couleurs.
- **Économie** : la cote de chaque esprit change tous les jours (70 % à 150 % de sa valeur). Les commandes paient bien plus.
- **Esprits** : 21, dont des nocturnes (dans le noir ou après 20 h), des invisibles (infrarouge ou UV) et des exclusivités de lieu.
- **Modes** : Balade hantée, Chrono-Frousse, Invasion !, Panne de courant. **Labo**, **défis du jour** et **21 trophées**.

## Illustrations

Le jeu dessine tout lui-même. Pour remplacer un dessin ou un emoji par une image, dépose le fichier au bon endroit **et ajoute son chemin à `ART_LIST`** à la fin de `js/donnees.js`.

| Fichier | Rôle |
| --- | --- |
| `img/affiche.jpg` | affiche du menu principal, format paysage, sujet au centre |
| `img/logo.png` | logo (plus affiché dans le jeu) |
| `img/ghosts/<id>.png` | un esprit (identifiants dans `TYPES`) |
| `img/gear/<id>.png` | une arme, une lampe, un gadget (`GEAR`) ou un objet (`ITEMS`) |
| `img/clients/<id>.png` | un client (`CLIENTS`) |
| `img/decor/<id>.jpg` | un lieu, image paysage 3:2 : `salon`, `manoir`, `supermarche`, `camping`, `metro`, `cimetiere` |
| `img/ui/<nom>.png` | icônes : `inventaire`, `boutique`, `labo`, `spectropedie`, `defis`, `missions`, `arsenal`, `commandes` |
| `img/ui/grade0.png` … `grade6.png` | badges de grade |

## Fichiers

- `index.html`, `style.css` : les écrans et leur habillage.
- `js/donnees.js` : esprits, équipement, missions, prix. C'est ici qu'on règle l'équilibrage.
- `js/esprits.js`, `js/decors.js` : dessins des esprits et des lieux.
- `js/jeu.js` : la partie, les menus et la sauvegarde locale.
- Ouvrir le jeu avec `#debug` expose `window.GH` pour les tests.
