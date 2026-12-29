from pathlib import Path
import sys, hashlib
root=Path(__file__).resolve().parent
src=Path(sys.argv[1] if len(sys.argv)>1 else 'main084.html')
dest=Path(sys.argv[2] if len(sys.argv)>2 else 'delivery085/Terres-Libres-TL-08.5.html')
s=src.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1, (a[:180],s.count(a))
 s=s.replace(a,b,1)
def between(a,b,replacement):
 global s
 assert s.count(a)==1, (a,s.count(a))
 i=s.index(a);j=s.index(b,i)
 s=s[:i]+replacement+s[j:]
# New version and history only, all existing visual definitions retained.
repl("Version HTML · TL-08.4","Version HTML · TL-08.5")
repl("const APP_VERSION='TL-08.4'", "const APP_VERSION='TL-08.5'")
repl("const LABS=[{title:'TL-08.3", "const LABS=[{title:'TL-08.4 — Quartiers et manufactures',sub:'Version antérieure de la partie solo',file:'Terres-Libres-TL-08.4.html'},{title:'TL-08.3")
repl('</style></head>', '''.build-progress85{height:10px;border:1px solid #635d4b;border-radius:4px;background:#1a2c25;overflow:hidden;margin:.6rem 0}.build-progress85 span{display:block;height:100%;background:#cbb27b}.team-build85{display:flex;flex-wrap:wrap;gap:.45rem;margin:.5rem 0}.team-build85 button{flex:1 1 74px;min-width:0}.team-build85 button[aria-pressed=true]{background:#dfc083;color:#253124}.e8 .action-reason{color:#e5bba2}
</style></head>''')
# Four logical road levels, leave the original ten-grade internal rendering as a
# visual projection only, not a game progression.
repl("levels:['Sentier de terre','Chemin entretenu','Terre compactée','Empierrement','Chaussée aménagée','Pavage partiel','Rue pavée','Pavés et caniveaux','Bordures aménagées','Voirie monumentale'],","levels:['Chemin de terre','Route empierrée','Rue pavée','Voirie pavée aménagée'],")
repl("const lev04=p=>p.urbanLevel??1;", "const lev04=p=>p.urbanLevel??1;\nconst maxUrban85=p=>p.type==='place'?1:p.type==='chemin'?4:10;\nconst roadVisual85=n=>[0,1,4,6,9][n];\nconst oldRoad85=n=>n<=3?1:n<=5?2:n<=7?3:4;")
repl("p.type==='place'?1:10,'Niveau de construction invalide'","maxUrban85(p),'Niveau de construction invalide'")
repl("p.type!=='place'&&lev04(p)<10","p.type!=='place'&&lev04(p)<maxUrban85(p)")
repl("n+' / 10 · '+URBAN04.widths", "n+' / 4 · '+URBAN04.widths")
repl("if(p.type!=='place'&&n<10)","if(p.type!=='place'&&n<maxUrban85(p))")
repl("&&lev04(p)>=4))?2:1","&&lev04(p)>=2))?2:1")
repl("p.type==='chemin'?lev04(p)>=6?1:lev04(p)>=4?1.5:2","p.type==='chemin'?lev04(p)>=3?1:lev04(p)>=2?1.5:2")
repl("{kind:'road',level:lev04(p),width:width04(p)","{kind:'road',level:roadVisual85(lev04(p)),width:width04(p)")
repl("améliorable sur dix niveaux.","améliorable sur quatre niveaux.")
# The single construction registry uses existing types and stores projects on
# the canonical hamlet, never in the render state.
repl("const TLGAME=(()=>{", (root/'projects85.js').read_text()+"\nconst TLGAME=(()=>{")
repl("const remaining=h=>labour(h)-h.labourUsed-(h.e?slots8(h):0);","const remaining=h=>Math.max(0,labour(h)-h.labourUsed-(h.e?slots8(h):0)-assigned85(h));")
repl("norm8(hamlet,h.e,k);assert(!hamlet.e.neighbors.some(n=>townMap.has(n.k)),'Une communauté voisine occupe déjà cette parcelle.');\n  return {phase:'jouable',parcelId:k,character:c,hamlet,culture:{mapId:profile.mapId,revision:profile.revision}};",
'''norm8(hamlet,h.e,k);assert(!hamlet.e.neighbors.some(n=>townMap.has(n.k)),'Une communauté voisine occupe déjà cette parcelle.');
  const result={phase:'jouable',parcelId:k,character:c,hamlet,culture:{mapId:profile.mapId,revision:profile.revision}};
  normalizeProjects85(geo,result,h.projects85,h.defaultPriority85);
  return result;''')
between(" function canBuild(geo,s,k,type){"," function gatherYield(", ''' function canBuild(geo,s,k,type){
  const j=projectAt85(s.hamlet,k);assert(j&&j.building===type&&j.phase==='planned','Réservez d’abord le projet de construction.');
  const why=projectReason85(geo,s,j);assert(!why,why);return price(s.character,type)
 }
''')
repl("assert(!s.hamlet.plots.some(p=>p.parcelId===k),'Utilisez l’activité du bâtiment ou une parcelle libre.');","assert(!s.hamlet.plots.some(p=>p.parcelId===k),'Utilisez l’activité du bâtiment ou une parcelle libre.');assert(!projectAt85(s.hamlet,k)||projectAt85(s.hamlet,k).phase==='planned','Un chantier occupe ce terrain.');")
between(" }else  if(action.type==='settle'){","  }else if(action.type==='gather'){",''' }else if(action.type==='settle'){
  assert(!h.plots.length&&!projects85(h).length&&!h.labourUsed&&!slots8(h),'Le camp doit être libre de tout projet.');
  let z=s;
  for(const building of ['agri.garden','champ']){
   const parcelId=[...reachable(geo,s.parcelId)].find(j=>{try{canPlan85(geo,z,j,building);return true}catch{return false}});
   assert(parcelId!==undefined,'Aucune parcelle disponible.');
   z=step(geo,z,{type:'project85',op:'plan',building,k:parcelId});
  }
  return z;
 }else if(action.type==='project85'){applyProject85(geo,s,action,note);
 }else if(action.type==='urban04'){order04(s,action);note(h,'Travaux de voirie ou d’habitat sur '+coords(action.k).x+', '+coords(action.k).y+'.');
 }else if(action.type==='eco'){order8(s,action);note(h,'Gestion du domaine · ordre enregistré.');
 }else if(action.type==='build'){
  // Older interface commands are routed to the same planning path, never instant construction.
  applyProject85(geo,s,{op:'plan',building:action.building,k:action.parcelId},note);
''')
repl("}else if(action.type==='month'){tick8(s);","}else if(action.type==='month'){tick8(s);tickProjects85(geo,s,note);")
repl("while(slots8(h)>labour(h))h.e.teams.find(t=>t.n).n--;", "while(slots8(h)>Math.max(0,labour(h)-assigned85(h)))h.e.teams.find(t=>t.n).n--;")
repl("price,canBuild,gatherYield,workYield", "price,canBuild,canPlan:canPlan85,gatherYield,workYield")
# Old saves retained via v4 -> v5 migration, no mutation or overwrite of v4.
repl("const KEY='tl084.solo.saves.v4',V3_KEY=", "const KEY='tl085.solo.saves.v5',V4_KEY='tl084.solo.saves.v4',V3_KEY=")
repl("TYPE='terres-libres/solo',VERSION=4,MAX=100", "TYPE='terres-libres/solo',VERSION=5,MAX=100")
repl("![1,2,3,VERSION].includes(s.schemaVersion)", "![1,2,3,4,VERSION].includes(s.schemaVersion)")
repl("else if(s.schemaVersion>=2&&s.state.phase==='jouable')state=TLGAME.normalize(geo,s.state);",'''else if(s.schemaVersion>=2&&s.state.phase==='jouable'){
    const v=structuredClone(s.state);
    if(s.schemaVersion<5){
     if(!Array.isArray(v.hamlet?.plots))fail('Parcelles anciennes invalides.');
     for(const p of v.hamlet.plots)if(p?.type==='chemin'&&p.urbanLevel!==undefined){
       if(!Number.isInteger(p.urbanLevel)||p.urbanLevel<1||p.urbanLevel>10)fail('Ancien niveau de route invalide.');
       p.urbanLevel=oldRoad85(p.urbanLevel);
     }
     v.hamlet.projects85=[];v.hamlet.defaultPriority85=2;
    }
    state=TLGAME.normalize(geo,v)
   }''')
repl("raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V3_KEY);version=3}", "raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V4_KEY);version=4}if(raw===null){raw=storage.getItem(V3_KEY);version=3}")
# UI: contextual catalog, project details, a shared economic tab, and the map.
repl("TLGAME.canBuild(geo,s,k,t)","TLGAME.canPlan(geo,s,k,t)")
repl("let a=TLGAME.price(s.character,t),p=site8({type:t,parcelId:k})","let a=quote85(s,t),p=site8({type:t,parcelId:k})")
# The only remaining UI build action is the planning button.
repl("{type:'build',building:t,parcelId:k}","{type:'project85',op:'plan',building:t,k}")
repl("<b>${esc(d.name)}</b><br>${a.wood} bois · ${a.stone} pierre · ${a.labour} travail<small>","<b>Planifier · ${esc(d.name)}</b><br>${a.wood} bois · ${a.stone} pierre · ${a.days} journées<small>")
repl("let tabs=['Domaine','Équipes','Stocks','Convois','Marché','Bilan']","let tabs=['Domaine','Chantiers','Équipes','Stocks','Convois','Marché','Bilan']")
repl("}else if(v==='Équipes'){\n html=box8(slots8(h)+' affectés · '+TLGAME.remaining(h)+' libres'","}else if(v==='Chantiers'){html=projectsPanel85(s)\n }else if(v==='Équipes'){\n html=box8(slots8(h)+' production · '+assigned85(h)+' chantiers · '+TLGAME.remaining(h)+' libres'")
repl("Gardez des adultes libres pour les chantiers. Les affectations sont reconduites.","Les adultes réservés aux chantiers ne sont pas redistribués. Les affectations de production sont reconduites.")
repl("Libérez les équipes avant de bâtir, puis réaffectez-les avant la fin du mois.","Réservez des adultes pour vos chantiers, puis affectez les adultes libres aux activités productives.")
repl("const selected=gameSelection,parcel=geo.inspect(selected),plot=h.plots.find(x=>x.parcelId===selected),home=selected===s.parcelId;","const selected=gameSelection,parcel=geo.inspect(selected),plot=h.plots.find(x=>x.parcelId===selected),home=selected===s.parcelId,project=projectAt85(h,selected),planningNear=TLGAME.reachable(geo,s.parcelId,projectedPlots85(h));")
repl("if(gameId!==record.id){gameId=record.id;","if(gameId!==record.id){filter85='all';gameId=record.id;")
repl("(!h.plots.length?gameActionButton(geo,s,{type:'settle'},'Installer un potager et un champ','5 bois · 2 travail · équipes affectées automatiquement'):'')+link8('Domaine','Gérer le domaine')+link8('Équipes')","(!h.plots.length&&!projects85(h).length?gameActionButton(geo,s,{type:'settle'},'Planifier un potager et un champ','Réservations sans coût, équipes à affecter'):'')+link8('Chantiers')+link8('Domaine','Gérer le domaine')+link8('Équipes')")
repl("<p>Choisissez une parcelle près du camp et construisez un potager. Dans Économie, répartissez les équipes avant de passer au mois suivant.</p>","<p>Planifiez vos premiers bâtiments sur la carte, puis affectez une équipe et lancez chaque chantier. Les travaux progressent au changement de mois.</p>")
repl("if(!parcel||parcel.water||!near.has(selected))actions=empty('Cette parcelle est inaccessible. Choisissez un terrain dans la zone accessible du hameau.');","if(project)actions=projectDetail85(geo,s,project);\n  else if(!parcel||parcel.water||!planningNear.has(selected))actions=empty('Cette parcelle est inaccessible. Choisissez un terrain dans la zone accessible ou planifiée du hameau.');\n  else if(!near.has(selected))actions=shop8(s,selected);")
repl("else if(near.has(selected))actions=box8('Terre", "else if(!project&&near.has(selected))actions=box8('Terre")
repl("esc(plotLabel(plot))","esc(project?TLGAME.BUILD[project.building].name+' · '+PROJECT85.phases[project.phase]:plotLabel(plot))")
repl("(near.has(selected)?'Accessible':'Hors zone accessible')","(near.has(selected)?'Accessible':planningNear.has(selected)?'Zone de planification':'Hors zone accessible')") if "(near.has(selected)?'Accessible':'Hors zone accessible')" in s else None
# Actual template expression without parentheses.
if "${near.has(selected)?'Accessible':'Hors zone accessible'}" in s:
 repl("${near.has(selected)?'Accessible':'Hors zone accessible'}","${near.has(selected)?'Accessible':planningNear.has(selected)?'Zone de planification':'Hors zone accessible'}")
repl("if(a.type==='settle'){gameTab='Economy';tab8='Domaine'}","if(a.type==='settle'){gameTab='Economy';tab8='Chantiers'}")
repl("app.querySelectorAll('[data-eco],[data-site],[data-market],[data-zoom],[data-layer]').forEach", "app.querySelectorAll('[data-project-filter]').forEach(b=>b.onclick=()=>{filter85=b.dataset.projectFilter;renderGame(record)});\napp.querySelectorAll('[data-eco],[data-site],[data-market],[data-zoom],[data-layer]').forEach")
# Hide active site trees, preserve planned trees. All overlays rendered after the
# authentic district renderer and before the cursor.
repl("if(!map.has(k)&&!reserved04(geo,k,map)&&cell>21)","if(!map.has(k)&&(!projectAt85(h,k)||projectAt85(h,k).phase==='planned')&&!reserved04(geo,k,map)&&cell>21)")
repl("g.drawImage(district,d.left*cell+ox,d.top*cell+oy,d.w*cell,d.h*cell);","g.drawImage(district,d.left*cell+ox,d.top*cell+oy,d.w*cell,d.h*cell);\n const plannedMap85=projectMap85(s);for(const j of projects85(h)){const p=TLGAME.coords(j.parcelId);if(p.x>=sx&&p.x<ex&&p.y>=sy&&p.y<ey){let ends=j.building==='chemin'?links04(geo,j.parcelId,plannedMap85):[];if(j.building==='chemin'&&!ends.length)ends=neighbors04(j.parcelId).filter(n=>plannedMap85.has(n));const arms=ends.map(n=>{const q=TLGAME.coords(n);return [q.x-p.x,q.y-p.y]});drawProject85(g,j,p.x*cell+ox,p.y*cell+oy,cell,arms)}}")
# Component styles and unique version. No remote dependencies added.
dest.parent.mkdir(parents=True,exist_ok=True)
dest.write_text(s)
print(dest,len(s.encode()),'bytes')
