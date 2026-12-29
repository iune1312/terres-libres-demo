# TL-08.8 — Réintégration du patrimoine architectural

Base : TL-08.7, commit d6690651fe730af9e5f526ce9084fe5b9b55cfc1.

## Catalogue
- 38 entrées historiques originales de TL-04.32 : 33 édifices, dont les deux cathédrales gothiques, l'abbaye historique, basilique, églises, halles/palais/hôtels, donjon, maison forte, château, logis, abbatiale, galeries et bâtiments monastiques ; 5 plans complets (2 abbayes, 3 châteaux).
- 13 modules militaires/cours (porte, courtines, tours, communs, jardins, puits, écurie), raccords de fortification sur le réseau de modules.
- 14 variantes de 6 familles portuaires (quai, angle, débarcadère, jetée, entrepôt, chantier naval) issues de TL-04.25C. La géométrie des bateaux procéduraux originaux et des ouvrages n'a pas été remplacée par des icônes ni des illustrations. Progression de 2 ou 3 stades par projet.
- Les 62 entrées de TL-08.7 restent en place, soit 127 au total.

## Contrats de simulation
L'emprise cadastrale entière est dérivée du modèle et de son orientation ; l'ouvrage historique a un seul propriétaire, une seule fiche, un seul projet. Les travaux réservent chaque case et débitent les ressources de la totalité ; sélection, collision, construction, accès, récolte, démolition et sauvegarde utilisent cette emprise. Le dessin rend un modèle une seule fois même si son ancre est hors du halo visible. Une parcelle est de 25 × 25 m.
Les monuments historiques ne pivotent qu'au stade du projet. Les plans préassemblés sont des projets composés uniques ; les modules religieux/civils/militaires individuels restent construisibles. Les plans sont ceux d'origine, avec cours de service et mobilier repris.
Les ports ont quatre orientations, vérifient la géographie et le réseau terrestre. Les jetées maritimes restent en eau, n'étendent pas la frontière d'exploitation terrestre et doivent être raccordées ; la carte ne possède pas encore de bathymétrie ni de chenaux navigables précis. Les bateaux visualisés ne sont pas une flotte simulée. La sélection des quais/entrepôts n'augmente pas encore les stocks ou les capacités commerciales. Aucun transport naval n'est simulé.
Sauvegarde v8 : import v1–v7 conservé, clés anciennes non écrasées.
Les devis par surface sont provisoires. Les anciens édifices utilisent les dimensions/types restaurés à une configuration déterminée, sans exposer l'éditeur historique de toiture ou d'agrandissement paramétrique. Les plans préassemblés ne permettent pas de modifier chaque sous-module indépendamment. Les raccords très complexes, les quatre orientations de chacun des modèles et les performances mobile n'ont pas tous été vérifiés visuellement. La simulation de siège, des institutions et des services reste hors périmètre.

## Reproduction
```sh
python3 development/tl088/build.py Terres-Libres-TL-08.7.html Terres-Libres-TL-08.8.html
node development/tl088/verify.cjs Terres-Libres-TL-08.8.html
```
Le test charge l'intégralité du jeu HTML dans un contexte JS et rend des captures du véritable Canvas avec @napi-rs/canvas lorsque CAPTURE88=1. Les rendus montrent des villes témoins, avec rues et maisons préimplantées pour le test, et des ouvrages construits par le système de chantiers. Les sources graphiques proviennent exclusivement des anciens fichiers Terres Libres. Aucune vérification Chrome/iPhone n'est revendiquée.
