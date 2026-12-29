from pathlib import Path
import sys
base=Path(__file__).parent
src=Path(sys.argv[1] if len(sys.argv)>1 else 'delivery0812/Terres-Libres-TL-08.12.html')
dst=Path(sys.argv[2] if len(sys.argv)>2 else 'delivery0813/Terres-Libres-TL-08.13.html')
s=src.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a))
 s=s.replace(a,b)
repl('/* TL-08.12 — one treasury, one household balance, residential occupancy & actual transactions. */',(base/'market813.js').read_text()+'\n/* TL-08.12 — one treasury, one household balance, residential occupancy & actual transactions. */')
# Budget compatibility: legacy purchases are 2 d per generic food unit; the new price is retained in each period.
repl("const FLOW812=['wages','rentIn','rentOut','food','sales'","const FLOW812=['wages','rentIn','rentOut','food','needs','sales'")
repl("({month,opening:cash,...Object.fromEntries","({month,opening:cash,foodUnit:price812('food'),...Object.fromEntries")
repl("opening:int8(l.opening,0,1000000000,'Solde initial invalide')};","opening:int8(l.opening,0,1000000000,'Solde initial invalide'),foodUnit:int8(l.foodUnit??price812('food'),...bound813('food'),'Prix des vivres invalide')};")
repl("result[k]=int8(l[k],-1000000000,1000000000,'Flux familial invalide')","result[k]=int8(k==='needs'?(l[k]??0):l[k],-1000000000,1000000000,'Flux familial invalide')")
repl("['rentOut','food','inputs','services','investment','maintenance']","['rentOut','food','needs','inputs','services','investment','maintenance']")
repl("-result.food===result.foodBought*price812('food')","-result.food===result.foodBought*result.foodUnit")
repl("hamlet.estate812=normalizeEstate812(result,h.estate812,geo);reconcile812(result);","hamlet.estate812=normalizeEstate812(result,h.estate812,geo);reconcile812(result);\n  hamlet.market813=normalizeMarket813(hamlet,h.market813,geo);\n  if(!marketOn813(hamlet))for(const l of [...Object.values(hamlet.estate812.current),...Object.values(hamlet.estate812.last)])check8(l.foodUnit===price812('food')&&!l.needs,'Budget hors marché incohérent');")
# Cargo is physically delivered to offers if private market is active. No public payment during arrival.
repl("if(q.to<0&&q.eta<=0&&sum8(Object.values(e.stock))+q.n>cap8(h)&&!['wood','stone','food'].includes(q.r))return true",
"if(q.to<0&&q.eta<=0&&((q.seller812&&marketOn813(h))?marketUsed813(h)+q.n>marketCapacity813(h):sum8(Object.values(e.stock))+q.n>cap8(h)&&!['wood','stone','food'].includes(q.r)))return true")
repl("else {if(q.r==='food'&&h.stock.food+q.n>TLGAME.storage(h)","else if(q.seller812&&marketOn813(h)){if(!arriveMarket813(h,q))return true}\n else {if(q.r==='food'&&h.stock.food+q.n>TLGAME.storage(h)")
# Only recipe-based processing uses local suppliers; crop and livestock cycles retain their original stock rules.
repl("if(missing.length){p.status='Manque · '+fmt8(Object.fromEntries(missing));continue}\n if(!privateBatch812(h,p,input,cost))continue;\n for(let [r,n] of entries(input))put8(h,r,-n)",
"if(marketOn813(h)&&q){if(!prepareInputs813(h,p,input,cost))continue}\n else{if(missing.length){p.status='Manque · '+fmt8(Object.fromEntries(missing));continue}\n if(!privateBatch812(h,p,input,cost))continue;for(let [r,n] of entries(input))put8(h,r,-n)}")
repl("if(p.level>1&&q&&!q.deposit)for(let j=1;j<p.level&&pool[i]>=cost&&entries(input).every(([r,n])=>get8(h,r)>=n+(r==='grain'?e.reserve:0));j++){for(let [r,n] of entries(input))put8(h,r,-n);ship(p,wearOutput87(p,q.outputs),q.delay||0);e.teams[i].days+=cost;pool[i]-=cost}",
"if(p.level>1&&q&&!q.deposit&&!workshopOwner812(h,p))for(let j=1;j<p.level&&pool[i]>=cost;j++){if(marketOn813(h)){if(!prepareInputs813(h,p,input,cost))break}else{if(!entries(input).every(([r,n])=>get8(h,r)>=n+(r==='grain'?e.reserve:0)))break;for(let [r,n] of entries(input))put8(h,r,-n)}ship(p,wearOutput87(p,q.outputs),q.delay||0);e.teams[i].days+=cost;pool[i]-=cost}")
# Preserve the actual products for consumers instead of converting them to generic rations.
repl("if(e.auto)for(let r of ['fish','milk','meat'","if(e.auto&&!marketOn813(h))for(let r of ['fish','milk','meat'")
repl("}else if(action.type==='estate812'){estateAction812(geo,s,action,note);","}else if(action.type==='market813'){marketAction813(geo,s,action,note);\n }else if(action.type==='estate812'){estateAction812(geo,s,action,note);")
repl("if(active812(h))served=householdMeals812(s,monthlyHomes);","if(marketOn813(h))served=householdMeals813(s,monthlyHomes);else if(active812(h))served=householdMeals812(s,monthlyHomes);")
repl("const covered=served;closeLedgers812(h);h.month++;","const covered=served;closeMarket813(h);closeLedgers812(h);h.month++;")
repl("reconcile812(s);return normalize(geo,scheduleGrowth811(geo,s,note,covered===need));","reconcile812(s);advancePrices813(h);return normalize(geo,scheduleGrowth811(geo,s,note,covered===need));")
# Prevent season advancement from interpreting unconverted real food as a shortage.
repl("z.hamlet.e.past[0].food<z.hamlet.e.past[0].need","(marketOn813(z.hamlet)?z.hamlet.e.families&&Object.values(z.hamlet.e.families).some(f=>f.miss>0):z.hamlet.e.past[0].food<z.hamlet.e.past[0].need)")
# Surface market and family accounts.
repl("food:'Achats de vivres',sales:","food:'Achats de vivres',needs:'Autres biens et aliments',sales:")
repl("+'<h4>Dernier mois</h4>'+statement(l)+'<h4>Mouvements du mois en cours</h4>","+'<h4>Dernier mois</h4>'+statement(l)+(marketOn813(h)?'<h4>Besoins du ménage</h4>'+marketFamily813(h,f.id):'')+'<h4>Mouvements du mois en cours</h4>")
repl("if(plot)actions=plotHousehold812(s,plot)+builtDetail86(plot)","if(plot)actions=plotHousehold812(s,plot)+workshopMarket813(h,plot)+builtDetail86(plot)")
repl("let tabs=['Domaine','Chantiers','Métiers','Équipes','Stocks','Convois','Marché','Bilan']","let tabs=['Domaine','Chantiers','Métiers','Équipes','Stocks','Convois','Marché local','Marché','Bilan']")
repl("}else if(v==='Marché'){","}else if(v==='Marché local'){html=marketPanel813(s)\n }else if(v==='Marché'){")
repl("q.eta<=0?'Dépôt plein':Number(q.eta)+' mois'","q.eta<=0?(q.seller812&&marketOn813(h)?'Marché saturé':'Déchargement en attente'):Number(q.eta)+' mois'")
repl("content+=growthPanel811(geo,s);content+=householdPanel812(s);","content+=growthPanel811(geo,s);content+=householdPanel812(s);if(active812(h))content+=box8('Marché local',marketOn813(h)?'<p>Les besoins et les cours sont calculés chaque mois.</p>'+link8('Marché local','Voir le marché'):'<p>Les prix sont fixes et le dépôt rachète les productions privées. Vous pouvez ouvrir un marché local.</p>'+link8('Marché local','Configurer le marché'));" )
# Fix redundant old description (private offers do not represent receivable).
repl("Lots privés non encaissés : '+sum8(h.e.cargo.filter(q=>q.seller812===o&&q.k===p.parcelId).map(q=>q.n*price812(q.r)))+' d.","'+(marketOn813(h)?'Lots privés en transit : '+sum8(h.e.cargo.filter(q=>q.seller812===o&&q.k===p.parcelId).map(q=>q.n))+' unités.':'Lots privés non encaissés : '+sum8(h.e.cargo.filter(q=>q.seller812===o&&q.k===p.parcelId).map(q=>q.n*price812(q.r)))+' d.')+'")
# Market map overlay: aggregate once per frame, no fake parcel or sprite changes.
repl("layer8==='Croissance'?'Logements':''","layer8==='Croissance'?'Logements':layer8==='Logements'?'Marché':''")
repl("layer8==='Logements'?' · Occupants / places habitables':' · Parcelles","layer8==='Logements'?' · Occupants / places habitables':layer8==='Marché'?' · Lots en vente / transit':' · Parcelles")
repl("const occupancy812=layer8==='Logements'&&active812(h)?occupants812(s):new Map();","const occupancy812=layer8==='Logements'&&active812(h)?occupants812(s):new Map();\n const marketMap813=new Map();if(layer8==='Marché'&&marketOn813(h)){for(const o of h.market813.offers){const x=marketMap813.get(o.k)||[0,0];x[0]+=o.n;marketMap813.set(o.k,x)}for(const o of h.e.cargo.filter(q=>q.seller812)){const x=marketMap813.get(o.k)||[0,0];x[1]+=o.n;marketMap813.set(o.k,x)}}")
repl("if(layer8==='Logements'&&active812(h)){","if(layer8==='Marché'&&marketMap813.has(k)){const a=marketMap813.get(k),X=x*cell+ox,Y=y*cell+oy;g.save();g.fillStyle='#59462de8';g.fillRect(X+3,Y+cell*.76,cell-6,cell*.20);g.fillStyle='#fff3d4';g.font=Math.max(9,cell*.12)+'px Georgia';g.textAlign='center';g.fillText(a[0]+' vente · '+a[1]+' transit',X+cell/2,Y+cell*.91,cell-10);g.restore()}\n   if(layer8==='Logements'&&active812(h)){")
# New save version and migration. Do not write old key.
repl("const KEY='tl0812.solo.saves.v11',V10_KEY=","const KEY='tl0813.solo.saves.v12',V11_KEY='tl0812.solo.saves.v11',V10_KEY=")
repl("VERSION=11,MAX=100","VERSION=12,MAX=100")
repl("![1,2,3,4,5,6,7,8,9,10,VERSION].includes","![1,2,3,4,5,6,7,8,9,10,11,VERSION].includes")
repl("raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V10_KEY);version=10}","raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V11_KEY);version=11}if(raw===null){raw=storage.getItem(V10_KEY);version=10}")
s=s.replace("const APP_VERSION='TL-08.12'","const APP_VERSION='TL-08.13'").replace('Terres Libres · TL-08.12','Terres Libres · TL-08.13')
dst.write_text(s)
