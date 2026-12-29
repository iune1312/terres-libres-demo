from pathlib import Path
import sys
base=Path(__file__).parent
src=Path(sys.argv[1] if len(sys.argv)>1 else 'delivery087/Terres-Libres-TL-08.7.html')
dst=Path(sys.argv[2] if len(sys.argv)>2 else 'delivery088/Terres-Libres-TL-08.8.html')
s=src.read_text()
def repl(a,b):
 global s
 n=s.count(a)
 if n!=1: raise ValueError(f'{n} matches: {a[:150]}')
 s=s.replace(a,b,1)
def allr(a,b):
 global s
 if a not in s:raise ValueError(a)
 s=s.replace(a,b)
repl("const APP_VERSION='TL-08.7'","const APP_VERSION='TL-08.8'")
# Retain original textures and depth-banded geometry in an isolated closure.
repl('function monumentGround87(g,s,x,y,c){', (base/'legacy-adapter.js').read_text().replace('__LEGACY_SOURCE__',(base/'legacy-monuments.js').read_text())+'\n'+(base/'render88.js').read_text()+'\nfunction monumentGround87(g,s,x,y,c){')
repl('return {groundFill,drawTree,groundWear,drawBuilding,image,drawDistrict,','return {legacy88,groundFill,drawTree,groundWear,drawBuilding,image,drawDistrict,')
repl("if(c.kind==='monument87'){monumentGround87(g,s,x,y,c)}","if(c.kind==='monument87'){if(c.legacy88||EXTRA88[c.mon87.type])legacyGround88(g,s,x,y,c);else monumentGround87(g,s,x,y,c)}")
repl("const reserved=diagonalReservations(s),objects=[];","const reserved=diagonalReservations(s),objects=[],large88=new Set();")
repl("if(c.kind==='monument87'){monumentObjects87(g,s,x,y,c,region,objects)}","if(c.kind==='monument87'){if(c.legacy88){if(!large88.has(c.monId)){large88.add(c.monId);legacyObjects88(g,s,c,region,objects)}}else if(EXTRA88[c.mon87.type])legacyObjects88(g,s,c,region,objects);else monumentObjects87(g,s,x,y,c,region,objects)}")
# All catalogue entries use existing construction register.
repl('const MON87=Object.freeze({',(base/'heritage.js').read_text()+'\nconst MON87=Object.freeze({\n ...BIG88,...EXTRA88,')
repl("[id,{name:d.name,desc:'Module '+d.family+' · ensemble architectural',wood:d.kind==='court'?2:d.root?12:6,stone:d.kind==='court'?4:d.root?22:14,labour:d.kind==='court'?2:d.root?5:3}]","[id,heritageBuild88(id,d)||{name:d.name,desc:'Module '+d.family+' · ensemble architectural',wood:d.kind==='court'?2:d.root?12:6,stone:d.kind==='court'?4:d.root?22:14,labour:d.kind==='court'?2:d.root?5:3}]")
repl("MON87[p.type].kind==='civic'||MON87[p.type].kind==='service'?3:1","['civic','service','fort'].includes(MON87[p.type].kind)?3:1")
repl("const root=parts.find(p=>p.parcelId===id),seen=new Set([id]),q=[root];","const root=parts.find(p=>p.parcelId===id),seen=new Set([id]),q=[root];\n  if(BIG88[root.type]){check8(parts.length===1&&access88(root,s.hamlet.plots),'Accès à l’édifice historique interrompu');continue}")
repl("const d=dirBetween87(a.parcelId,b.parcelId);if(d<0)return false;","const d=dirBetween87(a.parcelId,b.parcelId);if(d<0)return false;\n if(MON87[a.type].kind==='fort'&&MON87[b.type].kind==='fort'){const ok=(p,d)=>MON87[p.type].role!=='gate'||d%2!==(p.mon87.dir%2);return ok(a,d)&&ok(b,(d+2)%4)}")
repl("check8(Object.hasOwn(MON87,type),'Module inconnu');\n check8(MON87[type].root?","check8(Object.hasOwn(MON87,type),'Module inconnu');\n if(BIG88[type])return bigCandidate88(g,s,k,type,group,dir);\n check8(MON87[type].root?")
repl("['civic','service'].includes(MON87[p.type].kind)","['civic','service','fort'].includes(MON87[p.type].kind)")
repl("else if(w.op==='monTurn')q.mon87.dir=(q.mon87.dir+1)%4;","else if(w.op==='monTurn'){check8(!BIG88[p.type],'L’emprise historique ne pivote qu’avant les travaux');q.mon87.dir=(q.mon87.dir+1)%4;}")
repl("const map=occupied04(trial);\n check8(connected04","const map=occupied04(trial);\n check8(connected04")
# Reserve material according to the whole footprint.
repl("q.materials.liant=4;\n return q","q.materials.liant=BIG88[j.building]?Math.max(4,offsets88(j.building).length*3):4;\n return q")
repl(" canPlan85(g,s,k,type);\n let spec"," if(BIG88[type]){siteChecks85(g,s,k,type);check8(!projectAt85(h,k),'Un projet réserve déjà cette parcelle.')}else canPlan85(g,s,k,type);\n let spec")
repl("if(MON87[p.type])body+='<h4>Ensemble monumental","if(BIG88[p.type])body+='<h4>Emprise historique</h4><p>'+area88(p)+' parcelles · '+area88(p)*625+' m² · un seul patrimoine et une seule équipe de chantier.</p>';\n else if(MON87[p.type])body+='<h4>Ensemble monumental")
repl("entries(MON87).filter(([t,d])=>d.root)","entries(MON87).filter(([t,d])=>d.root&&!BIG88[t])")
repl("for(const group of gs){const root=h.plots.find(p=>p.parcelId===group);body+=","for(const group of gs){const root=h.plots.find(p=>p.parcelId===group);if(BIG88[root.type])continue;body+=")
repl("return '<details><summary>Monuments modulaires</summary>'+body+'</details>'","return '<details><summary>Monuments modulaires</summary>'+body+'</details>'+historicalShop88(s,k)")
# Built and project occupancy use one source of truth.
repl("function occupied04(s){return new Map([[s.parcelId,{type:'camp'}],...s.hamlet.plots.map(p=>[p.parcelId,p])])}","function occupied04(s){return footprintMap88(s.parcelId,s.hamlet.plots)}")
repl("const projectAt85=(h,k)=>projects85(h).find(j=>j.parcelId===k);","const projectAt85=(h,k)=>projects85(h).find(j=>cells88(j).includes(k));")
repl("const projectedPlots85=h=>[...h.plots,...projects85(h).filter(j=>!j.work87).map(j=>({parcelId:j.parcelId,type:j.building,lastWorked:-1}))];","const projectedPlots85=h=>[...h.plots,...projects85(h).filter(j=>!j.work87&&!h.plots.some(p=>p.parcelId===j.parcelId)).map(j=>({parcelId:j.parcelId,type:j.building,lastWorked:-1,mon87:j.mon87}))];")
repl("const projectMap85=s=>new Map([[s.parcelId,{type:'camp'}],...projectedPlots85(s.hamlet).map(p=>[p.parcelId,p])]);","const projectMap85=s=>footprintMap88(s.parcelId,projectedPlots85(s.hamlet));")
repl("check8(!h.plots.some(p=>p.parcelId===k),'Cette parcelle est déjà occupée.');","check8(!atPlot88(h,k),'Cette parcelle est déjà occupée.');")
repl("h.plots.length+projects85(h).filter(j=>!j.work87).length<URBAN04.limit","projectMap85(s).size<=URBAN04.limit")
repl("plots:[...next].filter(([i])=>i!==s.parcelId).map(([i,p])=>({...p,parcelId:i}))","plots:[...new Set([...next].filter(([i])=>i!==s.parcelId).map(([i,p])=>p))]")
repl("if(j.mon87)candidateMon87(g,s,j.parcelId,j.building,j.mon87.group,j.mon87.dir);","if(j.mon87)candidateMon87(g,s,j.parcelId,j.building,j.mon87.group,j.mon87.dir);\n if(BIG88[j.building]){checkHeritage88(g,s,{type:j.building,parcelId:j.parcelId,mon87:j.mon87},occupied04(s));return}")
repl("check8(!reserved.has(k),'Deux projets réservent la même parcelle');reserved.add(k);","for(const n of cells88(p)){check8(n>=0&&!reserved.has(n),'Deux projets réservent la même parcelle');reserved.add(n)}")
repl("check8(connected04(g,s.parcelId,projectMap85(s)),'Projet isolé du réseau de parcelles.');","const pm=projectMap85(s);check8(pm.size<=URBAN04.limit+1&&connected04(g,s.parcelId,pm),'Projet isolé du réseau de parcelles.');\n for(const j of h.projects85)if(BIG88[j.building]&&!j.work87){const p={type:j.building,parcelId:j.parcelId,mon87:j.mon87};checkHeritage88(g,s,p,footprintMap88(s.parcelId,projectedPlots85(h).filter(q=>q.parcelId!==p.parcelId)));check8(access88(p,h.plots),'Accès historique absent')}")
# Selection at a secondary cell presents the sole anchor dossier.
repl("plot=h.plots.find(x=>x.parcelId===selected)","plot=atPlot88(h,selected)")
repl("assert(!s.hamlet.plots.some(p=>p.parcelId===k),'Utilisez l’activité du bâtiment ou une parcelle libre.');","assert(!atPlot88(s.hamlet,k),'Utilisez l’activité du bâtiment ou une parcelle libre.');")
repl("const townMap=new Map([[k,{type:'camp'}],...plots.map(p=>[p.parcelId,p])]);","const townMap=footprintMap88(k,plots);assert(townMap.size<=URBAN04.limit+1&&[...townMap.keys()].every(id=>id>=0&&!geo.inspect(id)?.water),'Emprise en eau ou hors carte.');")
repl("const frontier=new Set([origin,...plots.map(p=>p.parcelId)]);","const frontier=new Set([origin,...plots.flatMap(cells88)]);")
# Geometry / selection renders on every occupied cell; draw each actual historical model once.
repl("else if(p?.mon87)c={kind:'monument87',monId:p.mon87.group,mon87:{...p.mon87,type:p.type,x:x-left,y:y-top,stone:'limestone',roof:'slate'}};","""else if(p?.mon87){
     const a=TLGAME.coords(p.parcelId),big=BIG88[p.type],d=MON87[p.type];
     let legacyRole=null;if(big?.kind==='plan'){const role=OLD88.parts(p.type,p.mon87.dir).find(q=>!q.spec&&q.at[0]===x-a.x&&q.at[1]===y-a.y);legacyRole=role?.role??null}
     const paved88=cells88(p).some(k=>neighbors04(k).some(n=>map.get(n)?.type==='place'||map.get(n)?.type==='chemin'&&lev04(map.get(n))>=3));
     c={kind:'monument87',monId:p.mon87.group,legacy88:!!big,legacyRole,paved88,mon87:{...p.mon87,type:p.type,x:a.x-left,y:a.y-top,stone:big?.stone||'limestone',roof:big?.roof||'slate'}};
   }""")
repl("const plannedMap85=projectMap85(s);for(const j of projects85(h)){const p=TLGAME.coords(j.parcelId);","const plannedMap85=projectMap85(s);for(const j of projects85(h))for(const k of cells88(j)){const p=TLGAME.coords(k);")
repl("for(const p of h.plots){const n=TLGAME.coords(p.parcelId);g.fillRect(n.x*t,n.y*t,Math.max(t,1),Math.max(t,1))}","for(const p of h.plots)for(const k of cells88(p)){const n=TLGAME.coords(k);g.fillRect(n.x*t,n.y*t,Math.max(t,1),Math.max(t,1))}")
# In save migration keep every prior key untouched.
repl("const KEY='tl087.solo.saves.v7',V6_KEY=","const KEY='tl088.solo.saves.v8',V7_KEY='tl087.solo.saves.v7',V6_KEY=")
repl("VERSION=7,MAX=100","VERSION=8,MAX=100")
repl("![1,2,3,4,5,6,VERSION].includes","![1,2,3,4,5,6,7,VERSION].includes")
repl("raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V6_KEY);version=6}","raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V7_KEY);version=7}if(raw===null){raw=storage.getItem(V6_KEY);version=6}")

# Original port geometry, boat meshes and single-port cadastral rules.
repl('function monumentGround87(g,s,x,y,c){', (base/'port-defs.js').read_text()+'\n'+(base/'port-art.js').read_text()+'\nfunction monumentGround87(g,s,x,y,c){')
repl('return {legacy88,groundFill','return {legacy88,portDefs:PORT,portFacing,portEdge,portLink,groundFill')
repl('const MON87=Object.freeze({\n ...BIG88,...EXTRA88,',(base/'ports88.js').read_text()+'\nconst MON87=Object.freeze({\n ...BIG88,...EXTRA88,...PORT88,')
repl("if(BIG88[type]){\n  const n=offsets88","if(PORT88[type]){const [w,s,l]=d.cost;return {name:d.name,desc:'Ouvrage portuaire · '+d.max+' stades',wood:w+(d.variant==='wood'?5:d.variant==='braced'?4:0),stone:d.variant==='wood'?3:s+(d.variant==='stairs'?4:0),labour:Math.max(2,Math.ceil(l/4))}}\n if(BIG88[type]){\n  const n=offsets88")
repl("['civic','service','fort'].includes(MON87[p.type].kind)?3:1","PORT88[p.type]?.max??(['civic','service','fort'].includes(MON87[p.type].kind)?3:1)")
repl("const plots=s.hamlet.plots.filter(p=>MON87[p.type]),byGroup=new Map();","validatePorts88(geo,s);const plots=s.hamlet.plots.filter(p=>MON87[p.type]&&!PORT88[p.type]),byGroup=new Map();")
# validation given truncated hamlet object still contains plots
repl("if(BIG88[type])return bigCandidate88(g,s,k,type,group,dir);","if(PORT88[type])return candidatePort88(g,s,k,type,group,dir);\n if(BIG88[type])return bigCandidate88(g,s,k,type,group,dir);")
repl("['civic','service','fort'].includes(MON87[p.type].kind)&&p.mon87.level<3","(['civic','service','fort'].includes(MON87[p.type].kind)||PORT88[p.type])&&p.mon87.level<(PORT88[p.type]?.max??3)")
repl("d.root&&!BIG88[t]","d.root&&!BIG88[t]&&!PORT88[t]")
repl("if(BIG88[root.type])continue;body+=","if(BIG88[root.type]||PORT88[root.type])continue;body+=")
repl("+'</details>'+historicalShop88(s,k)","+'</details>'+historicalShop88(s,k)+portShop88(s,k)")
repl("if(BIG88[type]){siteChecks85(g,s,k,type);","if(BIG88[type]||PORT88[type]){siteChecks85(g,s,k,type);")
repl("land&&!land.water,'Parcelle hors carte ou en eau.'","land&&!!land.water===waterPort88({type}),'Parcelle hors carte ou terrain incompatible.'")
# waterPort88 must always yield boolean
repl("const waterPort88=p=>portType88(p)?.terrain==='water';","const waterPort88=p=>portType88(p)?.terrain==='water';")
repl("&&!geo.inspect(p.parcelId)?.water&&!used.has(p.parcelId)","&&!!geo.inspect(p.parcelId)?.water===waterPort88(p)&&!used.has(p.parcelId)")
repl("id>=0&&!geo.inspect(id)?.water","id>=0&&(!!geo.inspect(id)?.water===waterPort88(townMap.get(id)))")
repl("for(const k of frontier){seen.add(k);for(const n of adjacent(k))","for(const k of frontier){if(geo.inspect(k)?.water)continue;seen.add(k);for(const n of adjacent(k))")
repl("else if(!parcel||parcel.water||!planningNear.has(selected))actions=","else if(parcel?.water&&!plot)actions=portShop88(s,selected);\n  else if(!parcel||parcel.water&&!plot||!planningNear.has(selected)&&!plot)actions=")
# Do not route non-port building plans onto a water jetty as a shortcut.
repl("if(neighbors04(k).some(n=>map.has(n)))return true;","if(neighbors04(k).some(n=>map.has(n)&&(!waterPort88(map.get(n))||waterPort88({type}))))return true;")
repl("if(c.legacy88||EXTRA88[c.mon87.type])","if(c.legacy88||EXTRA88[c.mon87.type]||PORT88[c.mon87.type])")
repl("else if(EXTRA88[c.mon87.type])legacyObjects88","else if(EXTRA88[c.mon87.type]||PORT88[c.mon87.type])legacyObjects88")
repl("d.kind==='yard'?monYardMesh(p,region):monCivicMesh(s,p,region)","d.kind==='yard'?monYardMesh(p,region):d.kind==='port'?portMesh(portData88({type:p.type,mon87:p}),region,seedAt(p.x,p.y,425)):monCivicMesh(s,p,region)")
# road arms must connect only at real anchor (historical), or valid land port edge
repl("if(!n?.mon87||!MON87[n.mon87.type].root||(4+2*n.mon87.dir)%8!==(d+4)%8)continue;","if(!n?.mon87||!MON87[n.mon87.type].root)continue;const q=n.mon87,[dx,dy]=DIRS[d];if(PORT88[q.type]){if(portEdge(portData88({type:q.type,mon87:q}),(d+4)%8)!=='land')continue}else if(q.x!==x+dx||q.y!==y+dy||(4+2*q.dir)%8!==(d+4)%8)continue;")
# Save validation of projects enforces actual geography and port network, not just anchor.
repl("for(const j of h.projects85)if(BIG88[j.building]&&!j.work87){","for(const j of h.projects85)if(PORT88[j.building]&&!j.work87)candidatePort88(g,s,j.parcelId,j.building,j.mon87.group,j.mon87.dir);\n for(const j of h.projects85)if(BIG88[j.building]&&!j.work87){")

# Water installations do not extend the land graph or allow building across a channel.
repl("const k=q[i],next=[...neighbors04(k).filter(n=>map.has(n)),...neighbors04(k,true).filter(n=>diagonal04(g,k,n,map))];","const k=q[i],next=[...neighbors04(k).filter(n=>map.has(n)&&(!waterPort88(map.get(k))&&!waterPort88(map.get(n))||portType88(map.get(k))&&portType88(map.get(n))&&A8.portLink(portData88(map.get(k)),portData88(map.get(n)),dirBetween87(k,n)*2))),...neighbors04(k,true).filter(n=>diagonal04(g,k,n,map))];")
# Derive same parcel covering only once per historical group and selection.
repl("w=right-left,h=bottom-top,cells=[],deposits={};","w=right-left,h=bottom-top,cells=[],deposits={},apron88=new Map();")
repl("const paved88=cells88(p).some(k=>neighbors04(k).some(n=>map.get(n)?.type==='place'||map.get(n)?.type==='chemin'&&lev04(map.get(n))>=3));","if(!apron88.has(p.parcelId))apron88.set(p.parcelId,cells88(p).some(k=>neighbors04(k).some(n=>map.get(n)?.type==='place'||map.get(n)?.type==='chemin'&&lev04(map.get(n))>=3)));const paved88=apron88.get(p.parcelId);")
# A project outline depicts the entire footprint, no phantom markers on all cells.
repl("j.work87?drawWork87(g,j,p.x*cell+ox,p.y*cell+oy,cell):drawProject85(g,j,p.x*cell+ox,p.y*cell+oy,cell,arms)","k!==j.parcelId?drawReservation88(g,j,p.x*cell+ox,p.y*cell+oy,cell):j.work87?drawWork87(g,j,p.x*cell+ox,p.y*cell+oy,cell):drawProject85(g,j,p.x*cell+ox,p.y*cell+oy,cell,arms)")
repl("function drawWork87(g,j,x,y,cell){","function drawReservation88(g,j,x,y,cell){g.save();g.strokeStyle=j.phase==='planned'?'#d8c8a4':'#e3c88a';g.lineWidth=1.5;g.setLineDash([4,3]);g.strokeRect(x+2,y+2,cell-4,cell-4);g.restore()}\nfunction drawWork87(g,j,x,y,cell){")
# Show the complete footprint when selecting any occupied or reserved cell.
repl("const p=TLGAME.coords(selected);g.strokeStyle='#ffe9a7';g.lineWidth=3;g.strokeRect(p.x*cell+ox+1,p.y*cell+oy+1,cell-2,cell-2)","const a=atPlot88(h,selected)||projectAt85(h,selected);g.strokeStyle='#ffe9a7';g.lineWidth=2;const ks=new Set(a?cells88(a):[selected]);for(const k of ks){const p=TLGAME.coords(k),X=p.x*cell+ox,Y=p.y*cell+oy;for(let d=0;d<4;d++){const [u,v]=monDirs87[d];if(ks.has(TL06.idx(p.x+u,p.y+v)))continue;g.beginPath();if(d===0){g.moveTo(X,Y);g.lineTo(X+cell,Y)}else if(d===1){g.moveTo(X+cell,Y);g.lineTo(X+cell,Y+cell)}else if(d===2){g.moveTo(X,Y+cell);g.lineTo(X+cell,Y+cell)}else{g.moveTo(X,Y);g.lineTo(X,Y+cell)}g.stroke()}}")
repl("siteChecks85(g,s,j.parcelId,j.building);\n try{checkGeometry85","siteChecks85(g,s,j.parcelId,j.building);if(PORT88[j.building])return;\n try{checkGeometry85")
# UI title, old version-specific labels.
allr('TL-08.7','TL-08.8')
dst.parent.mkdir(parents=True,exist_ok=True);dst.write_text(s)
