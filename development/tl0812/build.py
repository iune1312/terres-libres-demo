from pathlib import Path
import sys
base=Path(__file__).parent
src=Path(sys.argv[1] if len(sys.argv)>1 else 'delivery0811/Terres-Libres-TL-08.11.html')
dst=Path(sys.argv[2] if len(sys.argv)>2 else 'delivery0812/Terres-Libres-TL-08.12.html')
s=src.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
repl('/* TL-08.11 — voluntary private growth,',(base/'household812.js').read_text()+'\n/* TL-08.11 — voluntary private growth,')
repl('hamlet.growth811=normalizeGrowth811(hamlet,h.growth811,geo);','hamlet.growth811=normalizeGrowth811(hamlet,h.growth811,geo);\n  hamlet.estate812=normalizeEstate812(result,h.estate812,geo);reconcile812(result);')
repl("}else if(action.type==='growth811'){setGrowth811(geo,s,action,note);","}else if(action.type==='estate812'){estateAction812(geo,s,action,note);\n }else if(action.type==='growth811'){setGrowth811(geo,s,action,note);")
# A contiguous free room is needed for a new family with no cash on arrival.
repl("assert(usableBeds87(h)-population(h)>=4,'Quatre places libres sont nécessaires.');","assert(usableBeds87(h)-population(h)>=4&&arrivalSpace812(s),'Quatre places libres dans un logement accessible sont nécessaires.');")
repl("h.pending&&covered===need&&usableBeds87(h)-population(h)>=4","h.pending&&covered===need&&usableBeds87(h)-population(h)>=4&&arrivalSpace812(s)")
# Growth uses actual allocation gaps, not just an aggregate slot count.
repl('const freeBeds811=h=>usableBeds87(h)-TLGAME.population(h)-(h.pending?4:0);','const freeBeds811=h=>active812(h)&&h.households.some(f=>h.estate812.homes[f.id]===null)?Math.min(0,usableBeds87(h)-TLGAME.population(h)-(h.pending?4:0)):usableBeds87(h)-TLGAME.population(h)-(h.pending?4:0);')
# All pre-existing private cash flows use the same ledger.
repl('function changeCash86(h,o,delta){','function changeCash86(h,o,delta,kind=\'other\'){')
repl('if(o)family86(h,o).cash=n;else h.e.money=n;','if(o){record812(h,o,kind,delta);family86(h,o).cash=n}else h.e.money=n;')
repl('changeCash86(h,owner,-materialPrice);changeCash86(h,0,materialPrice)','changeCash86(h,owner,-materialPrice,\'maintenance\');changeCash86(h,0,materialPrice)')
repl('changeCash86(h,owner,-1);changeCash86(h,familyId86(id),1)','changeCash86(h,owner,-1,\'maintenance\');changeCash86(h,familyId86(id),1,\'wages\')')
repl("changeCash86(h,familyId86(a.id),2);gain86","changeCash86(h,familyId86(a.id),2,'wages');gain86")
repl("changeCash86(h,j.owner,-cost);changeCash86(h,0,cost)","changeCash86(h,j.owner,-cost,'investment');changeCash86(h,0,cost)")
repl("changeCash86(h,j.owner,-j.escrow);","changeCash86(h,j.owner,-j.escrow,'investment');")
repl("changeCash86(h,familyId86(w.id),earned);","changeCash86(h,familyId86(w.id),earned,'wages');")
repl("changeCash86(h,j.owner,j.escrow);","changeCash86(h,j.owner,j.escrow,'refund');")
# Avoid assigning an adult from an economic team to a named building contract.
repl("const availableIds86=h=>adultIds86(h).filter(id=>!h.training86.includes(id)&&!projectCrew86(h).some(w=>w.id===id)).slice(0,TLGAME.remaining(h));","const availableIds86=h=>{const team=new Set(active812(h)?teamRoster812(h).flat():[]);return adultIds86(h).filter(id=>!team.has(id)&&!h.training86.includes(id)&&!projectCrew86(h).some(w=>w.id===id)).slice(0,TLGAME.remaining(h))};")
# Moving into one's newly completed empty house is possible without changing the owner or evicting tenants.
repl("h.plots.push(p);return p\n}","h.plots.push(p);if(active812(h)&&p.type==='maison'&&j.owner){const f=h.households.find(f=>f.id===j.owner);if(f&&capHouse812(p)>=f.size)h.estate812.homes[j.owner]=p.parcelId}return p\n}")
# Cargo validation and actual settlement. No cash until actual deposit and storage space.
repl("if(lot.to>=0)check8(lot.c!==undefined,'Export sans prix');return lot","""if(lot.to>=0)check8(lot.c!==undefined,'Export sans prix');
  if(q.seller812!==undefined){lot.seller812=int8(q.seller812,1,h.households.length,'Vendeur privé inconnu');check8(lot.to===-1&&lot.k!==undefined&&lot.c===undefined&&lot.n*price812(lot.r)<=1000000000,'Livraison privée invalide')}
  return lot""")
repl("q.eta=0;return true}put8(h,q.r,q.n)}","q.eta=0;return true}if(q.seller812&&((['wood','stone'].includes(q.r)&&get8(h,q.r)+q.n>100000)||!receivePrivate812(h,q)))return true;put8(h,q.r,q.n)}")
repl("const ship=(p,o,d=0)=>{for(let [r,n] of entries(o))if(n>0)e.cargo.push({from:siteName84(p)||TLGAME.BUILD[p.type].name,r:canonical84(r),n,eta:route8(s,p.parcelId).months+d,to:-1,k:p.parcelId})}","const ship=(p,o,d=0)=>{const seller=workshopOwner812(h,p);for(let [r,n] of entries(o))if(n>0)e.cargo.push({from:siteName84(p)||TLGAME.BUILD[p.type].name,r:canonical84(r),n,eta:route8(s,p.parcelId).months+d,to:-1,k:p.parcelId,...(seller?{seller812:seller}:{})})}")
repl("if(missing.length){p.status='Manque · '+fmt8(Object.fromEntries(missing));continue}\n for(let [r,n] of entries(input))","if(missing.length){p.status='Manque · '+fmt8(Object.fromEntries(missing));continue}\n if(!privateBatch812(h,p,input,cost))continue;\n for(let [r,n] of entries(input))")
# Pay productive teams for actual days worked, before construction payroll. Keep old loop for opt-out.
repl("upkeep87(s);tick8(s);tick86(geo,s,note);","const monthlyHomes=active812(h)?occupants812(s):null;\n    upkeep87(s);const roster=active812(h)?teamRoster812(h):null;tick8(s);if(roster)payroll812(h,roster);tick86(geo,s,note);reconcile812(s);")
repl("for(let j=0;j<h.households.length;j++){\n const m=h.households[(j+h.month)%h.households.length]","if(active812(h))served=householdMeals812(s,monthlyHomes);else for(let j=0;j<h.households.length;j++){\n const m=h.households[(j+h.month)%h.households.length]")
repl("const covered=served;h.month++;","const covered=served;closeLedgers812(h);h.month++;")
repl("return normalize(geo,scheduleGrowth811(geo,s,note,covered===need));","reconcile812(s);return normalize(geo,scheduleGrowth811(geo,s,note,covered===need));")
# UI and layer.
repl("if(plot)actions=builtDetail86(plot)+patrimony87(s,plot)","if(plot)actions=plotHousehold812(s,plot)+builtDetail86(plot)+patrimony87(s,plot)")
repl("content+=growthPanel811(geo,s);content+=box8('Réserves familiales',","content+=growthPanel811(geo,s);content+=householdPanel812(s);if(!active812(h))content+=box8('Réserves familiales',")
repl("layer8==='Passages'?'Croissance':''","layer8==='Passages'?'Croissance':layer8==='Croissance'?'Logements':''")
repl("if(layer8==='Croissance'){","""if(layer8==='Logements'&&active812(h)){
    const xh=occupancy812.get(k);if(xh){const X=x*cell+ox,Y=y*cell+oy;g.save();g.fillStyle='#28362bd5';g.fillRect(X+3,Y+cell*.76,cell-6,cell*.20);g.fillStyle='#f8edd3';g.font=Math.max(9,cell*.12)+'px Georgia';g.textAlign='center';g.fillText(xh.used+' / '+xh.cap+' hab.',X+cell/2,Y+cell*.91,cell-10);g.restore()}
   }
   if(layer8==='Croissance'){""")
# only one pass over household occupancy per drawn frame.
repl("const plannedMap85=projectMap85(s);for(const j","const occupancy812=layer8==='Logements'&&active812(h)?occupants812(s):new Map();\n const plannedMap85=projectMap85(s);for(const j")
repl("layer8==='Croissance'?' · Vert : terrain autorisé · Or : chantier privé':' · Parcelles","layer8==='Croissance'?' · Vert : terrain autorisé · Or : chantier privé':layer8==='Logements'?' · Occupants / places habitables':' · Parcelles")
# New save key, v1-v10 migration, no mutation of old keys.
repl("const KEY='tl0811.solo.saves.v10',V9_KEY=","const KEY='tl0812.solo.saves.v11',V10_KEY='tl0811.solo.saves.v10',V9_KEY=")
repl('VERSION=10,MAX=100','VERSION=11,MAX=100')
repl('![1,2,3,4,5,6,7,8,9,VERSION].includes','![1,2,3,4,5,6,7,8,9,10,VERSION].includes')
repl('raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V9_KEY);version=9}','raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V10_KEY);version=10}if(raw===null){raw=storage.getItem(V9_KEY);version=9}')
s=s.replace('TL-08.11','TL-08.12')
dst.write_text(s)
