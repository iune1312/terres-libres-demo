# TL-08.16 — Équilibre économique

Version dérivée du HTML principal TL-08.15. Le jeu reste autonome et conserve les parcelles, monuments, interfaces et sauvegardes antérieures. Le nouveau schéma est v15.

## Corrections
- Déchargements partiels, vivres prioritaires, réserves de capacité au marché et au dépôt, stocks en attente plafonnés, vieillissement des denrées en transit.
- Achats d'intrants sur le marché par les exploitations publiques et privées ; réserve de semences accessible pour les semis, pas pour l'alimentation.
- Opérations agricoles/extractives appliquées après vérification des ressources et salaires ; production suspendue lorsqu'une sortie principale ne peut être stockée.
- Diagnostic Équilibre économique dans Bilan. Les plafonds et réserves sont des paramètres proposés, à équilibrer.

## Reproduction
Depuis la racine du dépôt, avec Python 3, Node.js et @napi-rs/canvas installés :
```sh
python3 development/tl0816/build.py Terres-Libres-TL-08.15.html Terres-Libres-TL-08.16.html
node development/tl0816/verify.cjs Terres-Libres-TL-08.16.html
node development/tl0816/simulate.cjs Terres-Libres-TL-08.15.html baseline.json
node development/tl0816/simulate.cjs Terres-Libres-TL-08.16.html after.json
```
1397 contrôles réussis, 127 types de parcelles. Les fichiers baseline.json et after.json détaillent quatre scénarios déterministes de 48 mois chacun, avec parcelles, équipes, budgets et stocks initiaux prédéfinis. Aucune construction ou décision du joueur supplémentaire pendant la simulation. Les captures proviennent du rendu Canvas ; pas de test Safari iPhone.

## Limites
Le bourg mixte termine avec 3 deniers publics, trois ménages sans liquidités, et 97 deniers de salaires publics non payés cumulés (contre 87 avant). Les ventes privées sont de 306 deniers contre 491. Le scénario sans convoyeur conserve ses 684 rations manquantes ; le scénario pauvre en ressources en conserve 363. Les pertes de marchandises ne sont pas directement comparables : la nouvelle comptabilité inclut des pertes auparavant non suivies. Pas de nouveau système fiscal, ni de dette salariale ou faillite juridique. TL-08.17 doit traiter la solvabilité des acteurs et le financement des services publics.
