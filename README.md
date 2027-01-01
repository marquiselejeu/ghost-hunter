# Ghost Tracker 👻

Jeu mobile humoristique en réalité augmentée : la caméra du téléphone filme le monde réel, des esprits cartoon et translucides s'y cachent ou s'y baladent, et on les traque en tournant le téléphone (gyroscope) pour les aspirer.

## Jouer

Ouvre la page GitHub Pages du dépôt sur ton téléphone Android (Chrome), puis autorise la caméra et les capteurs de mouvement. La caméra exige une page en HTTPS : c'est pour ça que le jeu est servi par GitHub Pages.

Sur ordinateur, le jeu démarre en mode démo : glisse la souris ou utilise les flèches pour regarder autour de toi, et Espace pour aspirer.

## Le QG

- **Grades** : 7 grades, de « Stagiaire du placard » à « Grand Maître du Drap ». L'XP vient des captures ; chaque grade débloque des esprits, des modes et des recettes.
- **Modes** : Balade hantée (libre), Chrono-Frousse (90 s), Invasion ! (vagues, 3 fuites max), Panne de courant (lampe torche, points ×2).
- **Inventaire** : le bocal (capacité limitée) et le sac à dos. Vends un esprit pour des crédits ou recycle-le en énergie.
- **Boutique** : moteur d'aspirateur, bocal XXL, radar, consommables et couleurs du rayon.
- **Labo** : énergie + esprits du bocal = gadgets utilisables en chasse (sablier, laque, turbo, piège, appât royal).
- **Défis** : 3 défis du jour et 13 trophées.
- **Spectropédie** : les 12 esprits, le pourcentage découvert et une fiche drôle pour chacun.

## Illustrations

Le jeu dessine tout lui-même, mais il utilise automatiquement une image si elle existe (PNG à fond transparent) :

| Fichier | Rôle |
| --- | --- |
| `img/logo.png` | logo de l'écran titre |
| `img/ghosts/<id>.png` | un esprit : `bob`, `gerard`, `mamie`, `bebe`, `wifi`, `frigo`, `comptable`, `timide`, `selfie`, `raleur`, `chaussette`, `roi` |
| `img/ui/<nom>.png` | icônes du QG : `inventaire`, `boutique`, `labo`, `spectropedie`, `defis` |
| `img/ui/grade0.png` … `grade6.png` | badges de grade |

## Fichiers

- `index.html` : tout le jeu, en un seul fichier (canvas, caméra arrière, orientation de l'appareil, sauvegarde locale).
