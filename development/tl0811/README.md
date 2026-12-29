# TL-08.11 — Croissance privée et accueil
Base : TL-08.10, commit 5eb36af8cb05a8dab79c86d5f70d61c5f5e0cbb6.
Aucun nouveau type de parcelle (127), aucun nouveau registre comptable.

## Jouer
- Société > Croissance du quartier : autoriser séparément l'initiative privée et l'accueil automatique. Les deux sont désactivés par défaut pour les nouvelles parties et les sauvegardes anciennes.
- Carte > sélectionner une terre libre desservie par une rue ou place existante > Actions > Initiative privée : autoriser (ou retirer) un logement. Ce n'est pas une appropriation immédiate ; le terrain doit encore passer les contrôles d'implantation. L'autorisation est consommée lors du lancement d'un chantier, y compris manuel.
- Sur la carte, faire défiler les couches jusqu'à Croissance : contour vert pointillé pour une terre ouverte et non occupée, contour or pour un chantier autonome. Les dossiers de chantier et le journal identifient le ménage et la nature de l'initiative.
- Le passage d'un mois reste le seul moteur temporel. Un unique chantier autonome à la fois ; arrêt des nouvelles initiatives si suspendues, mais les contrats déjà engagés se poursuivent. La pause de chantier standard demeure possible.

## Règles provisoires
- Après un mois suffisamment nourri : cohésion >=65, une réserve d'un mois de vivres, deux adultes libres (un pour le chantier, un conservé disponible). Aucun lancement si le propriétaire ne dispose pas de son devis et d'une marge de 4 deniers, ou si les matériaux manquent. Lancer via apply86 / planWork87 ; fonds, marchandises, équipe, salaires et durée réels. Essais de projet sur clone, sans mutation en cas de refus.
- Moins de quatre lits utilisables libres (arrivée réservée incluse) : priorité à l'agrandissement de logements privés, puis aux terrains autorisés et ménages dépourvus de logement privé. Plafond autonome 2 en secteur rural ou 6 sur rue pavée à partir de 20 habitants ; plafond manuel inchangé : 10. Les maisons publiques, agricoles, protégées et les monuments ne sont pas transformés. Pas de nouvelle densification si un chantier de capacité est déjà réservé.
- Dès 20 habitants, si la pression sur les lits le permet : évolution des maisons privées riveraines (famille populaire, puis alignement) et éventuelle annexe de cour pour activité existante. L'annexe est visuelle, ne crée aucune capacité productive supplémentaire.
- Commerce : réserve de huit lits libres avant travaux. Uniquement métiers du catalogue résidentiel validés par le moteur, demande issue de déficits d'intrants des sites actifs ou de réserves alimentaires faibles, au moins deux cycles d'intrants disponibles, capacité de l'équipe de transformation et convoyeur existants. Évite les productions déjà actives ou en chantier. Aucun bénéfice ni consommation privée fictifs : le rendement réel reste dans tick8 ; pas de caisse commerciale privée.
- Accueil automatique séparé : au plus une invitation tous les trois mois, cohésion >=70, deux adultes libres, marge de quatre vivres au-delà du coût et du repas ; utilise le même ordre de migration, débit et arrivée que l'accueil manuel.

## Reproduction
```sh
python3 development/tl0811/build.py Terres-Libres-TL-08.10.html Terres-Libres-TL-08.11.html
node development/tl0811/verify.cjs Terres-Libres-TL-08.11.html
```
CAPTURE811=1 produit quatre captures du Canvas dans delivery0811 (créer le répertoire). Les témoins utilisent un état de départ de test explicite, puis les actions, contrats, mois et mutations du moteur réel. Sauvegardes v10, clé dédiée, import v1–v9 ; pas de modification rétroactive des anciennes clés.

## Limites
Conventions provisoires non équilibrées ; le modèle existant n'associe pas encore chaque ménage à son logement occupé et ne calcule pas les loyers, les bénéfices privés ni les naissances/décès. Le commerce ne constitue pas un système complet de demande individuelle. La croissance ne crée jamais de rue, de nouveau territoire, de champ ou de parcelle industrielle autonome et ne subdivise pas le cadastre 25 m. Elle n'achète pas automatiquement les ressources et n'affecte pas les équipes productives. Les nouvelles initiatives peuvent rester bloquées longtemps si les familles sont pauvres ; aucune subvention fictive. Le test iPhone réel reste à effectuer.
