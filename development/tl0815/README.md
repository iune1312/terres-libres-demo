# TL-08.15 — Exploitations privées agricoles et industrielles

Base canonique : TL-08.14, commit e0ac54dd14b82d8653b95e8780e201fb321456b0 sur le dépôt de démonstration. Les 127 types de parcelles et les 38 types monumentaux historiques sont conservés. Le jeu HTML reste autonome.

## Utilisation

Économie > Exploitations > Ouvrir les exploitations privées, après économie familiale, marché local et emploi individuel. L'ouverture est irréversible pour la partie ; exporter une sauvegarde au préalable. Le régime antérieur reste inchangé tant que l'ouverture n'a pas eu lieu.

- Les 41 types productifs admissibles (cultures, élevage, exploitation forestière, extraction et manufactures, dont les anciennes appellations de champs/bois/carrières) peuvent appartenir à un ménage. Cession d'un site communal à un prix indicatif fondé sur les matériaux, état et cheptel ; paiement réel à la communauté. Pas de cession de bâtiment protégé, abandonné ou en chantier. Nouvelle construction : sélectionner le ménage comme maître d'ouvrage dans le chantier. Les infrastructures de stockage et la ferme-support restent communales.
- Même registre d'emplois que TL-08.14 : un poste dans les cultures, élevages et extractions, un à trois postes dans les industries de transformation selon leur stade existant. Les adultes déjà réservés ne peuvent pas être embauchés. Travail à son compte ou salaire direct, qualification propre au métier. Prévision du besoin en intrants et contrôle du financement. L'absence de débouché peut bloquer la production. Les travailleurs libres sont recrutés automatiquement ; les équipes communales non libérées ne sont pas automatiquement transférées.
- Agriculture : semis, récolte, jachère, fertilité, météo, irrigation et maturité des plantations conservés. Les semences et le fourrage sont achetés au marché sur le budget de la famille ; le fumier peut aussi être acheté. Pas de mutation du champ, du cheptel ou du gisement si l'opération ne peut pas être payée. Cheptel payé par le ménage ; abattage manuel mobilisant un adulte libre. Privatisation d'un attelage exclut son utilisation automatique par la communauté. Les mines conservent leur gisement et leur stade maximal.
- Les plans de travaux, matériaux, réserves salariales, entretien et agrandissements passent par les systèmes existants. L'agrandissement industriel peut ouvrir des postes supplémentaires ; les cultures progressent par aménagements, sans niveaux supplémentaires. Le propriétaire finance les travaux ; le joueur décide encore de la cession et des investissements.
- Les marchandises privées restent privées en transit puis au marché, et les ventes sont comptabilisées à l'encaissement effectif. La trésorerie est celle du ménage, sans caisse ni stock public parallèle. Le bilan par site ventile les recettes, achats d'intrants, rémunérations, entretien, investissements et restitutions. Ce bilan est un flux de trésorerie, pas un résultat comptable avec valorisation des stocks. On peut consulter l'activité et les emplois depuis chaque parcelle ; couche cartographique Exploitations.
- Sauvegardes schemaVersion 14 ; anciennes versions importables ; les clés locales précédentes sont préservées. Les nouveaux cours de fourrage et fumier sont initialisés pour les anciens marchés.

## Reproduction

```sh
python3 development/tl0815/build.py Terres-Libres-TL-08.14.html Terres-Libres-TL-08.15.html
node development/tl0815/verify.cjs Terres-Libres-TL-08.15.html
```

Dépendance de test : Node.js et @napi-rs/canvas. CAPTURE815=1 (dossier delivery0815 précréé) produit trois vues du moteur Canvas réel et une sauvegarde témoin. Les fixtures déclarent leurs bâtiments et soldes initiaux ; les conversions, productions, salaires, ventes, semis, récoltes et travaux sont exécutés par les actions du jeu.

## Limites

Pas encore de société commerciale, crédit, fermage, regroupement juridique de parcelles d'une ferme, stockage privé dans un grenier, transport privé, mortalité du cheptel par manque de nourriture, ni fiscalité des activités. Les règles de salaire, tarifs de cession et volumes sont provisoires. Les lots agricoles peuvent connaître une saturation de débouchés et l'élevage perdre les excédents plutôt que produire des stocks illimités. Le modèle public existant conserve ses règles historiques ; la nouvelle transaction atomique s'applique aux exploitations privées. Le rendu Canvas et les fonctions d'interface sont testés, pas Safari iPhone en conditions réelles.
