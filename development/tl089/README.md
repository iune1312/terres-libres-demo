# TL-08.9 — Insertion urbaine
Base TL-08.8 : c646fcbd26ef463ce8ccbf3d075a9fbe29d063d0.
Catalogue intact : 127 types, dont les 38 édifices/plans historiques.

- Traitement de la voirie par côté : façade intégrée, maison riveraine, limite bâtie, place, monument. Le raccord s'étend jusqu'à la chaussée en conservant ses tracés et largeurs. Les intersections urbaines pavées deviennent des surfaces continues ; routes rurales, champs et dégagements diagonaux ne sont pas automatiquement pavés.
- Seuils des maisons tournés vers la voie ; marges latérales indépendantes pour les alignements mitoyens, sans changer l'emprise cadastrale. Les revêtements manuels sont conservés, y compris pour les cours des résidences intégrées.
- Accès des portes des complexes historiques calés sur l'orientation du module ; cours de service à sol stabilisé et non pavage intégral systématique.
- Diagnostic « Insertion urbaine » dans les fiches de parcelles ; lancement de travaux d'intégration depuis la fiche de la rue. Les validations de chantier, coûts, réservations, niveaux de voirie (4) et d'habitat (10), propriété et capacités de logement restent ceux du jeu. Aucune conversion automatique ni modification des économies.
- Schéma de sauvegarde v8 maintenu. La ville témoin compte 66 implantations, avec maisons et rues préimplantées pour l'essai, un palais communal construit via les chantiers et une lisière agricole. Elle n'est pas ajoutée comme nouveau scénario.

## Reproduction
```sh
python3 development/tl089/build.py Terres-Libres-TL-08.8.html Terres-Libres-TL-08.9.html
node development/tl089/verify.cjs Terres-Libres-TL-08.9.html
```
951 contrôles réussis, dont les 925 antérieurs et 26 supplémentaires. Le test charge le vrai HTML et rend les captures depuis le Canvas avec @napi-rs/canvas (CAPTURE89=1 ; répertoire delivery089).
Le script compare.cjs rend exactement le même état de ville dans TL-08.8 pour comparaison.
Le script browser89.cjs prépare un contrôle Chromium mobile ; l'exécutable Chromium était absent de l'environnement au moment de la livraison, donc le test navigateur n'a pas été validé. Pas de test sur iPhone physique.

## Limites
Ce chantier améliore les raccordements et le rendu, pas l'autonomie de la croissance urbaine. Le joueur planifie toujours les constructions et les alignements. Des parcelles non bâties et des retraits volontaires restent possibles. Les coûts et la démographie conservent leurs paramètres antérieurs.
