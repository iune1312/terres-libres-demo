# TL-08.6 — Économie de la construction
Base : TL-08.5, commit 52a59ab5b7b63069e782568e8aa06dabc4a33f06. Extension du même HTML solo. 

## Fonctionnement
- Les 47 constructions existantes gardent leurs implantations et leur progression globale. Les recettes simples héritées restent accessibles au petit hameau ; les bâtiments couverts compatibles peuvent utiliser une ossature ouvragée (planches, outils, charpentier formé) ou une maçonnerie liée (briques, liant, sable, maçon et maître d'œuvre formés). Les marchandises sont celles du stock, des ateliers et des convois existants. Débit unique au lancement, aucun sous-chantier ou convoi de chantier obligatoire.
- Six métiers : manœuvre, charpentier, maçon, tailleur de pierre, couvreur, maître d'œuvre. Chaque adulte est identifié de manière stable par ménage et rang d'adulte. Sélection individuelle ou groupée, affectation exclusive et verrouillage après lancement. La formation de base consomme une unité de travail du mois et transfère 2 deniers au ménage; l'expérience augmente aussi avec les journées réellement travaillées. Les compétences et une maîtrise d'œuvre qualifiée augmentent la progression et la qualité finale.
- Les salaires sont dus uniquement sur les journées effectuées, par tranches de quatre jours arrondies au denier supérieur (1/2/3 d selon profession). Une réserve contractuelle, calculée comme borne supérieure du coût réel, est prélevée au lancement, puis versée progressivement aux ménages. Le restant est restitué à la mise en service. Les interruptions volontaires ne déclenchent aucune paie. Les fonds réservés ne peuvent pas être dépensés une seconde fois.
- La communauté finance les travaux publics ; une maison réservée peut être attribuée manuellement à un ménage qui achète ses matériaux au stock public au prix du marché existant et finance son équipe. Le propriétaire est inscrit dans le dossier du bâtiment. Les routes et places restent publiques. Les budgets des ménages et la trésorerie existants sont utilisés, sans création d'argent.
- Interface : Économie > Chantiers, Métiers, Stocks, Marché ; dossier parcellaire avec technique, propriétaire, qualité, résistance indicative, rémunérations. Sauvegardes v6 distinctes des registres v1–v5. Les projets déjà lancés de v5 conservent leurs matériaux payés et le contrat ancien (aucun salaire rétroactif ou nouveau débit).
 
## Reproduire et vérifier
```sh
python3 development/tl086/build.py Terres-Libres-TL-08.5.html Terres-Libres-TL-08.6.html
node development/tl086/verify.cjs Terres-Libres-TL-08.6.html
```
242 contrôles via le moteur JavaScript du HTML, dont les 47 cycles complets, ancien registre v4, migration des chantiers v5, formation non destructive, comptes public/privé, contrats, recettes, restriction des droits, qualité et vitesse, rejeu des paies, exclusivité. Le rendu de carte natif utilise @napi-rs/canvas. Pas de validation navigateur ou iPhone.

## Limites
- Les prix, recettes, seuils et salaires sont des valeurs de jeu provisoires, pas une reconstitution des coûts historiques. Les adultes ont des identifiants stables, pas encore des personnages nommés. La production reste agrégée, les équipes de chantiers sont individualisées.
- La qualité et la résistance sont enregistrées ; leurs conséquences sur vieillissement, entretien, capacité et visuels ne sont pas encore simulées. Les techniques ne changent pas encore les sprites ni le style régional. Les métiers ne constituent pas encore des entreprises autonomes.
- Propriété privée limitée aux logements, attribution manuelle par choix du maître d'ouvrage. Le stock de construction reste public et le privé peut en acheter les matériaux au lancement. Occupation locative, droits, crédits, initiative autonome, entrepreneurs/corporations et taxation ne sont pas intégrés. Les anciennes commandes d'amélioration publique ne peuvent pas servir à modifier les maisons privées.
- Les travaux d'amélioration, conversion, extensions, restauration, démolition ou annulation d'un chantier financé restent à migrer. Catalogue complet TL-04 absent de TL-08.5 demeure à intégrer. Les niveaux de voirie et logements restent 4 et 10.
