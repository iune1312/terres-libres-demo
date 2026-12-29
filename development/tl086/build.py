from pathlib import Path
import sys
src,dst=map(Path,sys.argv[1:3])
s=src.read_text()
def repl(a,b,n=1):
 global s
 assert s.count(a)==n,(a[:100],s.count(a),n)
 s=s.replace(a,b)
repl("Version HTML · TL-08.5","Version HTML · TL-08.6")
repl("const APP_VERSION='TL-08.5'","const APP_VERSION='TL-08.6'")
repl("const LABS=[","const LABS=[{title:'TL-08.5 — Construction',sub:'Version antérieure de la partie solo',file:'Terres-Libres-TL-08.5.html'},")
# add code before existing projects declarations; functions only run after TLGAME initialized.
repl("/* TL-08.5 — Construction commune.",Path(__file__).with_name('construction86.js').read_text()+"\n/* TL-08.5 — Construction commune.")
a=s.index('function projectReason85(');b=s.index('function normalizeProjects85(',a)
s=s[:a]+"function projectReason85(g,s,j){return reason86(g,s,j)}\n"+s[b:]
repl("const reserved=new Set();\n h.projects85=input.map(p=>{","const reserved=new Set(),usedWorkers=new Set(h.training86);\n h.projects85=input.map(p=>{")
repl("const cost=quote85(s,p.building);","const cost=quote86(s,p.building,p.tech??'basic');")
repl("return j;\n });\n check8(slots8(h)+assigned85(h)","return normalizeContract86(s,p,j,usedWorkers);\n });\n check8(slots8(h)+assigned85(h)")
repl("normalizeProjects85(geo,result,h.projects85,h.defaultPriority85);","""normalizeSkills86(hamlet,h.skills86,c);
  hamlet.training86=structuredClone(h.training86??[]);
  assert(Array.isArray(hamlet.training86)&&hamlet.training86.length<=hamlet.labourUsed&&new Set(hamlet.training86).size===hamlet.training86.length&&hamlet.training86.every(id=>adultIds86(hamlet).includes(id)),'Formation invalide.');
  for(let i=0;i<plots.length;i++)assetMeta86(hamlet,plots[i],h.plots[i].build86);
  normalizeProjects85(geo,result,h.projects85,h.defaultPriority85);""")
repl("applyProject85(geo,s,action,note);","apply86(geo,s,action,note);")
repl("applyProject85(geo,s,{op:'plan',building:action.building,k:action.parcelId},note);","apply86(geo,s,{op:'plan',building:action.building,k:action.parcelId},note);")
repl("tick8(s);tickProjects85(geo,s,note);","tick8(s);tick86(geo,s,note);")
repl("h.month++;h.labourUsed=0;","h.month++;h.labourUsed=0;h.training86=[];")
repl("if(project)actions=projectDetail85(geo,s,project);","if(project)actions=detail86(geo,s,project);")
repl("if(plot)actions=isUrban04(plot)?detail04(s,plot):detail8(plot,h)||actions;","if(plot)actions=builtDetail86(plot)+(isUrban04(plot)?detail04(s,plot):detail8(plot,h)||actions);")
repl("check8(isUrban04(p),'Parcelle urbaine inconnue');","check8(isUrban04(p),'Parcelle urbaine inconnue');check8(!p.build86?.owner,'Travaux privés : nouveau contrat requis (à intégrer).');")
repl("let tabs=['Domaine','Chantiers','Équipes','Stocks'","let tabs=['Domaine','Chantiers','Métiers','Équipes','Stocks'")
repl("}else if(v==='Équipes'){","}else if(v==='Métiers'){html=professions86(s)\n }else if(v==='Équipes'){")
repl("box8('Projets et chantiers', '<p>'+all.length","box8('Projets et chantiers', '<p>Trésorerie : '+h.e.money+' d · salaires en réserve : '+sum8(all.map(j=>j.escrow))+' d</p><p>'+all.length")
repl("+' adultes<small>'+p.x", "+' adultes · '+esc(ownerName86(j.owner))+'<small>'+p.x")
# Persist v6 independently, do not overwrite v5. Keep road migration <5.
repl("const KEY='tl085.solo.saves.v5',V4_KEY=","const KEY='tl086.solo.saves.v6',V5_KEY='tl085.solo.saves.v5',V4_KEY=")
repl("VERSION=5,MAX=100","VERSION=6,MAX=100")
repl("![1,2,3,4,VERSION].includes","![1,2,3,4,5,VERSION].includes")
repl("raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V4_KEY);version=4}","raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V5_KEY);version=5}if(raw===null){raw=storage.getItem(V4_KEY);version=4}")
# Remove old dead tick/detail functions (former engine can still apply noncontract operations).
a=s.index('function tickProjects85(');b=s.index("let filter85='all';",a)
s=s[:a]+s[b:]
# remove unreachable obsolete plan/assignment/start branches? keep old dispatcher only for noncontract operations used by apply86.
# Actual catalogue base quote remains correct. Update game info on private housing occupancy.
repl("La communauté possède les réserves du camp et les parcelles aménagées.","La communauté possède les réserves du camp et les parcelles publiques. Les logements privés affichent leur propriétaire dans le dossier parcellaire.")
dst.write_text(s)
