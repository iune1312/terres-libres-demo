# TL-08.10 — Morphologie de la voirie
Base TL-08.9 : 644a655c5d67b5b747d72bd89a53859a418c51c3.

## Fonctionnalités
- Ruelle de 2 m : quatrième largeur (2, 3, 5,5, 9 mètres), distincte des quatre niveaux de voirie. Aucun type supplémentaire dans le catalogue.
- Tracé régulier ou sinueux, sélectionnable par chantier. Les segments droits cardinaux de largeur inférieure à 9 m peuvent se décaler jusqu'à 13 unités de rendu (environ 2 m) au sein de leur parcelle. Les raccords aux virages, intersections, places, monuments et tronçons réguliers reviennent à l'axe ; chaque frontière commune est calculée selon les coordonnées mondiales. La largeur de la chaussée ne change pas. Le solveur de façades utilise le véritable tracé.
- Passage de cour couvert, libre sur environ 1,9 m au sol : automatique (comportement hérité), fermé, ou aménagement couvert garanti par chantier sur une résidence urbaine intégrée de niveau 6 ou supérieur, hors commerce et arcades. Le passage est un vide réel sous les étages ; la géométrie des ailes et dégagements est vérifiée avant chantier et lors des modifications suivantes. Il faut fermer le passage avant des travaux incompatibles. Pas de nouveau droit public, pas de cheminement de personnes simulé.
- Couche cartographique « Passages » optionnelle, à la suite des couches Fertilité et Travail, affichant les accès de cour effectivement résolus. Elle n'altère ni save ni terrain.
- Devis provisoires pour tracé / passage, même moteur de chantiers, équipes et paiements. Périmètres, propriété, logements, commerce et 127 entrées préservés.
- Schéma v9, clé dédiée, sauvegardes v1–v8 importables ; clé v8 laissée intacte. Une sauvegarde v9 ne doit pas être chargée dans une ancienne version.

## Reproduction
```sh
python3 development/tl0810/build.py Terres-Libres-TL-08.9.html Terres-Libres-TL-08.10.html
node development/tl0810/verify.cjs Terres-Libres-TL-08.10.html
```
CAPTURE810=1 rend les captures du Canvas réel dans delivery0810, notamment la couche Passages. La ville témoin compte 66 implantations, et une petite rue témoin permet de visualiser le passage. Données de test préimplantées, pas de génération urbaine automatique. Contrôles de régression du moteur, raccords sur les deux axes, invariance du cadrage, contrat de travaux et migration de sauvegarde.
 
## Limites
Les rues peuvent être sinueuses localement et les façades riveraines se modulent, mais il n'y a pas de cadastral irrégulier polygonal ni d'urbanisation autonome. Les coins et intersections conservent leur géométrie antérieure. Certains accotements de rue restent larges dans les parcelles sans façades intégrées ; le 2 m désigne la chaussée, non la largeur cadastrale. Les transports ne simulent pas encore un gabarit d'attelage ou un réseau de piétons. La vue plongeante peut masquer la rue derrière des bâtiments hauts ; la couche Passages permet de voir le cheminement géométrique. Le test iPhone réel n'a pas été effectué.
