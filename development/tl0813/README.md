# TL-08.13 — Marché local et besoins des ménages

Base exacte : TL-08.12 (6b383bb90cb48370f7b612afbeee8d811cca4814).
Les 127 types de parcelles, le terrain, la voirie, les monuments et les chantiers sont conservés.

## Activation
Économie > Marché local > Ouvrir le marché local, après activation de Société > Économie familiale. Ce choix est irréversible dans la même sauvegarde. Exporter sa partie avant activation. Les parties neuves et migrées conservent les règles précédentes tant que le marché local n'est pas ouvert. Les lots privés déjà en transit sont dirigés vers le nouveau marché lors de leur arrivée.

## Modèle
- Les marchandises des ateliers résidentiels privés restent la propriété du ménage : lot en transit, offre physique de marché, vente ou autoconsommation. Pas de rachat public automatique. L'offre est bornée en volume (camp, places et locaux de stockage) ; une saturation bloque la livraison. Les invendus périssables se dégradent après leur mois de livraison.
- Les besoins sont distingués : subsistance, diversité alimentaire, chauffage/combustible, hygiène, vêtements, chaussures, mobilier/récipients, éclairage, boissons. Le nombre de personnes et la saison déterminent les quantités ; les durables sont échelonnés. Achats sur fonds réels, subsistance puis loyer, ensuite autres besoins et réserves. Les produits alternatifs servent à couvrir une seule catégorie de besoin. Seuls les stocks communaux peuvent fournir des secours gratuits ; jamais les propriétés privées.
- Les prix sont fixés pour chaque mois et varient suivant les stocks accessibles, les offres privées, la demande indicative (besoins et recettes actives) et les ventes/usages du mois précédent. Chaque prix est borné entre environ la moitié et deux fois son tarif de référence, en deniers entiers. Ce n'est pas un carnet d'ordres ni une simulation historique calibrée. Les prix extérieurs restent fixes.
- Les ateliers publics et privés peuvent se fournir auprès de vendeurs privés : plan d'achat atomique, refus en cas de ressources, trésorerie ou plafond monétaire insuffisants. Le propriétaire achète aussi les intrants communaux et le service effectif d'équipe. Il ne refabrique pas quand un lot du même site reste invendu ou en transit, et refuse un lot dont la valeur théorique aux cours actuels est inférieure aux débours. Cette estimation n'est pas un profit garanti. Les producteurs publics consomment leur propre stock sans transfert.
- Le joueur peut acheter un lot privé pour le dépôt communal. Les ventes, le nombre d'unités consommées, les pertes, les besoins couverts et les deniers effectivement encaissés sont présentés dans le panneau Marché local ; budgets individuels dans Société. Couche cartographique Marché (quantité à vendre/en transit au site d'origine). Les offres sont un registre logistique abstrait, pas des parcelles-étals physiques distinctes.
- Les aliments réels restent distincts au lieu d'être convertis automatiquement en vivres génériques ; la cuisson domestique est conservée. L'option cuisine détermine aussi si les autres aliments communaux peuvent être distribués gratuitement. Les semences protégées ne sont pas consommées. Les vivres génériques conservent leur stock séparé. La nourriture est le seul besoin qui influe ici sur la cohésion.
- Sauvegarde v12 : import v1–v11, registre de stockage distinct et migration des comptes familiaux (ancien prix des vivres 2 d). Les prix payés sont conservés dans le bilan mensuel. Contrôles de cohérence des montants encaissés, des besoins et de la capacité de stockage des offres.

## Reproduction
```sh
python3 development/tl0813/build.py Terres-Libres-TL-08.12.html Terres-Libres-TL-08.13.html
node development/tl0813/verify.cjs Terres-Libres-TL-08.13.html
```
Le test utilise Node et @napi-rs/canvas. CAPTURE813=1 (créer delivery0813 au préalable) produit les trois captures réelles du Canvas, des témoins de simulation et deux sauvegardes. Les scénarios introduisent des stocks et des soldes initiaux explicitement ; les cycles de production, livraison, achat, règlement et consommation passent par les ordres et mois du jeu.
Tests : anciens contrats et parcelles, migration, quantités et cash conservés, prix selon rareté, ventes partielles, autoconsommation, marchés saturés, insolvabilité, sous-traitance, arbitrage d'exploitation, dégradation, achats communaux, validation des données.

## Limites
Les besoins et taux sont des hypothèses de gameplay à calibrer. Pas de négociation individuelle, d'offre à prix libre, de marché extérieur dynamique, d'emploi salarié indépendant, de dette/fiscalité, ni de production privée hors ateliers résidentiels à ce stade. L'affectation de la main-d'œuvre reste collective. Les biens durables sont abstraits par des besoins périodiques, pas des objets persistants. Les captures viennent du Canvas du moteur, pas d'un test du navigateur : le binaire Chromium est absent dans l'environnement.
