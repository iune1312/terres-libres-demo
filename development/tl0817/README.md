# TL-08.17 — Trésorerie et fiscalité

La version se greffe sur TL-08.16 et conserve le moteur, le catalogue et les régimes antérieurs. Sauvegardes v16, migration des v15 et antérieures sans activation fiscale automatique.

Dans Économie → Trésorerie, activer la comptabilité après le marché local et l'emploi individuel. À la prochaine clôture :
- impôt sur les revenus nets encaissés (salaires, loyers, ventes, moins intrants, services, entretien, redevance) ; taux entier 0–50 %, 10 % par défaut ;
- redevance mensuelle de 0–3 deniers par tranche entière de 10 unités privées livrées par les équipes publiques (1 par défaut) ;
- après repas et autres dépenses, les prélèvements sont plafonnés par la trésorerie réelle du ménage moins le coût d'un mois de vivres. Le reliquat théorique n'est pas une dette ;
- salaire public impayé = créance persistante, répartie par ménage ; remboursement depuis la trésorerie disponible au-delà de la réserve choisie (12 d par défaut) et proportionnel aux encours, avec rotation des restes. La réserve ne garantit pas les autres dépenses ;
- recettes et dépenses communales réconciliées avec la caisse et les comptes familiaux. Les redevances ne sont pas affectées à un compte séparé. Aucune monnaie nouvelle.

Pas de rétroactivité sur les anciens impayés, pas de prêt privé, intérêt, saisie, faillite juridique ou dette locative/fiscale. Les exploitations continuent de suspendre l'activité si elles ne peuvent en payer les intrants ou travailleurs ; le compte familial montre le solde d'exploitation encaissé et une alerte de liquidité. L'assiette fiscale ne déduit pas les investissements. Paramètres de jeu à équilibrer, non des taux historiques factuels.

## Reproduction
Avec Python 3, Node, @napi-rs/canvas (Playwright et Chromium pour le contrôle navigateur) :
```sh
python3 development/tl0817/build.py Terres-Libres-TL-08.16.html Terres-Libres-TL-08.17.html
node development/tl0817/verify.cjs Terres-Libres-TL-08.17.html
node development/tl0817/simulate.cjs Terres-Libres-TL-08.17.html default.json default
node development/tl0817/simulate.cjs Terres-Libres-TL-08.17.html zero.json zero
node development/tl0817/simulate.cjs Terres-Libres-TL-08.17.html high.json high
```
1417 contrôles réussis, 127 types de parcelles, 38 monuments historiques. 12 simulations de 48 mois (576 transitions), mêmes états initiaux que TL-08.16 avec activation de trois politiques fiscales. Aucune construction ni intervention du joueur après le démarrage. Les fichiers JSON contiennent les séries mensuelles. Pour la politique modérée (10 %, 1 d/10 unités), les scénarios agricoles et mixtes restent sans pénurie alimentaire ; le bourg mixte conserve 30 d de dettes salariales et 3 d de trésorerie. La politique élevée (30 %, 2 d/10 unités) produit 188 d de trésorerie et aucune dette salariale dans le bourg, mais 185 d de liquidités privées de moins par rapport à la modérée. Les villages en pénurie ne sont pas guéris par la fiscalité. Les fonds monétaires sont conservés dans les 12 scénarios ; les créances ne sont pas du numéraire.
