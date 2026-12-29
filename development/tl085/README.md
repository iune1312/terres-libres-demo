# TL-08.5 — Construction intégrée à la partie solo

Base officielle : TL-08.4, commit afbe5c0451d7273e1116db4c3ccf77d696ac25de. Le HTML autonome et index.html sont identiques. Anciennes versions et ancien dépôt privé non modifiés. Ce dossier documente et permet de refaire l'intégration, sans laboratoire jouable parallèle.

## Fonctionnalités
- Catalogue contextuel des 47 types déjà jouables dans TL-08.4 : réservation sur la carte, devis, planification de parcelles contiguës, préparation sans dépenses ni production. Un plan peut se raccorder à un autre plan, mais un chantier ne démarre que si la desserte réelle est disponible.
- Onglet Économie > Chantiers : filtres, priorité par projet, priorité par défaut du hameau, sélection de la parcelle. Travailleurs choisis par effectifs (−1/+1/+2/tous les libres), pris dans le pool d'adultes déjà existant ; réservés jusqu'à achèvement ou retrait d'un plan non financé.
- Lancement : débit unique des matériaux du devis. Chantier actif, progression commune au moteur économique (8 journées / adulte / mois dans ce témoin). Aucune capacité bâtie ni voie de transport ne découle d'une réservation. Interruption/reprise volontaire, sans libération automatique d'équipe et sans nouveau débit. Lorsque l'ouvrage est achevé, le bâtiment est créé et l'équipe est libérée.
- Le chantier est représenté dans le rendu cartographique, à l'endroit exact de sa parcelle. Les tracés en pointillés sont les réservations ; fondations, charpente, ressources et terrassements évoluent selon un pourcentage global.
- Quatre stades logiques de routes, dix niveaux pour les habitations. La conversion d'un ancien niveau routier 1–3/4–5/6–7/8–10 donne 1/2/3/4. Le renderer historique utilise les grades visuels 1/4/6/9 ; c'est une projection de rendu, pas des niveaux disponibles. Les coûts de trajet conservent les anciennes grandes classes.
- Sauvegardes v5 : migration des anciens fichiers et du registre local v4, v3, v2, v1. Le registre v4 n'est jamais écrasé par TL-08.5. Sauvegarder la partie dans la nouvelle version persiste les projets et leurs équipes.

## Reproduire / tester
À partir de la racine du dépôt :
```sh
python3 development/tl085/build.py Terres-Libres-TL-08.4.html Terres-Libres-TL-08.5.html
node development/tl085/verify.cjs Terres-Libres-TL-08.5.html
```
Le script Node utilise @napi-rs/canvas (rendu natif, pas de navigateur). Il vérifie 181 points : passage des 47 types par plan, débit et achèvement, accès, absence de double débit, travail simultané, priorités, migration v4 et persistence des projets. Le code source original reste disponible dans le fichier TL-08.4. Copier exactement le HTML vérifié vers index.html uniquement pour la livraison canonique.
La capture de la carte utilise le véritable renderer de la partie solo avec un Canvas natif. Aucun essai Chromium local : son binaire est absent de l'environnement. Aucun essai réel iPhone.

## Limites / choix temporaires
- TL-08.5 porte les **nouvelles constructions** de l'ensemble des 47 types déjà constructibles, pas l'intégralité des 179 identités TL-04.32. Les modèles absents ne sont pas déclarés intégrés.
- Les travaux de transformation et d'amélioration existants restent provisoirement dans l'ancien système ; seuls les niveaux des routes et les nouveaux bâtiments changent ici.
- Les recettes et coûts existants sont conservés comme devis provisoires ; les techniques, matériaux alternatifs, contrats, compétence individuelle/maître d'œuvre, rémunération de chantier et financement privé restent pour la suite. La main-d'œuvre actuelle est un effectif de la population, pas des individus nommés. La communauté demeure le propriétaire simulé.
- Les priorités départagent la capacité de travail effective lorsque des équipes sont contraintes, sans transfert automatique. Une réservation n'achète ni stock, ni terrain. Le projet peut réserver des parcelles contiguës avant desserte effective mais ne confère pas d'accès productif.
- Annulation d'une réservation planifiée possible ; annulation d'un chantier déjà payé non disponible tant que le remboursement/récupération n'a pas été arbitré. Interruption volontaire disponible.
- Agriculture : les anciens stades restent temporairement présents pour ne pas modifier silencieusement les rendements de TL-08.4 ; les aménagements sans niveau et les spécialisations indépendantes seront intégrés dans la suite.
- Gestion de la première campagne : le raccourci réserve le potager et le champ mais ne les construit plus instantanément et n'assigne plus automatiquement les équipes de construction.
