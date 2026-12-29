from pathlib import Path
import sys
base=Path(__file__).parent
src=Path(sys.argv[1] if len(sys.argv)>1 else 'delivery089/Terres-Libres-TL-08.9.html')
dst=Path(sys.argv[2] if len(sys.argv)>2 else 'delivery0810/Terres-Libres-TL-08.10.html')
s=src.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
repl("const ROAD_WIDTH={narrow:3,normal:5.5,wide:9};","const ROAD_WIDTH={alley:2,narrow:3,normal:5.5,wide:9};")
repl("widths:{narrow:'3 m',normal:'5,5 m',wide:'9 m'},","widths:{alley:'Ruelle · 2 m',narrow:'3 m',normal:'5,5 m',wide:'9 m'},\n  traces:{straight:'Régulier',organic:'Sinueux'},\n  passages:{auto:'Automatique',closed:'Fermé',covered:'Passage couvert'},")
repl("function pathSamples(s,x,y){",(base/'organic810.js').read_text()+"\nfunction pathSamples(s,x,y){\n const organic=organicPath810(s,x,y);if(organic)return [organic];")
repl("sig=JSON.stringify([x,y,p,c.width,c.arms,p.map(d=>edgeWidth(s,x,y,d)),c.frontages]);","sig=JSON.stringify([x,y,p,c.width,c.arms,p.map(d=>edgeWidth(s,x,y,d)),c.frontages,organicSignature810(s,x,y)]);")
# Full real ground void of the original portal is now explicitly configurable.
repl("const {c,h,F,obstacles}=z;if(!FABRIC_COLD(h.activity)||h.activity!=='none')return null;","const {c,h,F,obstacles}=z;if(h.passage810==='closed'||!FABRIC_COLD(h.activity)||h.activity!=='none')return null;")
repl("if(isRoad(c))return {...streetFabric89(s,x,y),buildings:","if(isRoad(c))return {...streetFabric89(s,x,y),trace:organicAxis810(s,x,y),paths:pathSamples(s,x,y),width:ROAD_WIDTH[c.width],buildings:")
repl("return {inspectFabric89,legacy88,","return {inspectPassage810,inspectFabric89,legacy88,")
# Give the actual narrow lane a distinct worn-river-stone surface while preserving
# the continuous mineral shoulders of existing urban intersections.
repl("for(const {pts,c,surface} of paths)if(surface.material==='paved'&&c.level>=6){g.globalAlpha=.15;paintPath(g,pts,roadColor[c.level-1],-2);g.globalAlpha=1;}","for(const {pts,c,surface} of paths)if(surface.material==='paved'&&c.level>=6){g.globalAlpha=c.width==='alley'?.30:.20;paintPath(g,pts,c.width==='alley'?'#998972':roadColor[c.level-1],-2);g.globalAlpha=1;}")
# Old records remain unchanged, and new fields are strictly validated.
repl("const width04=p=>p.width04??'narrow';","const width04=p=>p.width04??'narrow';\nconst trace810=p=>p.trace810??'straight';\nconst passage810=p=>p.passage810??'auto';")
repl("""}else if(p.type==='chemin'&&p.width04!==undefined){check8(Object.hasOwn(URBAN04.widths,p.width04),'Largeur inconnue');out.width04=p.width04}""","""  if(p.passage810!==undefined){check8(Object.hasOwn(URBAN04.passages,p.passage810),'Passage inconnu');out.passage810=p.passage810}
  }else if(p.type==='chemin'){
    if(p.width04!==undefined){check8(Object.hasOwn(URBAN04.widths,p.width04),'Largeur inconnue');out.width04=p.width04}
    if(p.trace810!==undefined){check8(Object.hasOwn(URBAN04.traces,p.trace810),'Tracé inconnu');out.trace810=p.trace810}
  }
  check8(p.type==='chemin'||p.trace810===undefined,'Tracé réservé à la voirie');
  check8(p.type==='maison'||p.passage810===undefined,'Passage réservé à l’habitat');""")
repl("if(op==='module')return {wood:3,stone:1,labour:1};","if(op==='module')return {wood:3,stone:1,labour:1};\n  if(op==='trace')return {wood:0,stone:lev04(p)>=2?1:0,labour:1};\n  if(op==='passage')return {wood:2,stone:4,labour:2};")
repl("else if(a.op==='surface'){check8(Object.hasOwn(URBAN04.surfaces,a.value)","else if(a.op==='trace'){check8(p.type==='chemin'&&Object.hasOwn(URBAN04.traces,a.value)&&trace810(p)!==a.value,'Tracé indisponible');p.trace810=a.value}\n  else if(a.op==='passage'){check8(p.type==='maison'&&Object.hasOwn(URBAN04.passages,a.value)&&passage810(p)!==a.value,'Passage indisponible');if(a.value==='covered')check8(p.street04!==undefined&&lev04(p)>=6&&family04(p)!=='rural'&&!p.activity04&&!module04(p).includes('arcade'),'Passage couvert : façade intégrée au niveau 6, sans commerce ni arcade');p.passage810=a.value}\n  else if(a.op==='surface'){check8(Object.hasOwn(URBAN04.surfaces,a.value)")
repl("family04(p),activity:p.activity04||'none',modules:module04(p),surfacePolicy:","family04(p),activity:p.activity04||'none',modules:module04(p),passage810:passage810(p),surfacePolicy:")
repl("width:width04(p),template:'auto'","width:width04(p),trace810:trace810(p),template:'auto'")
# Explicit passage must remain physically feasible across subsequent works.
# This is called by save normalization, alteration, new construction and placement.
repl("for(const k of roads){const {x,y}=TLGAME.coords(k),d=district04(s,{sx:x,sy:y,ex:x+1,ey:y+1});\n  check8(A8.validateDistrict04(d.cells,d.w,d.h,{x:d.left,y:d.top},x,y),'Ce tracé ne laisse plus la place aux façades existantes.')}","""for(const k of roads){const {x,y}=TLGAME.coords(k),d=district04(s,{sx:x,sy:y,ex:x+1,ey:y+1});
  check8(A8.validateDistrict04(d.cells,d.w,d.h,{x:d.left,y:d.top},x,y),'Ce tracé ne laisse plus la place aux façades existantes.')}
 for(const p of s.hamlet.plots)if(p.type==='maison'&&passage810(p)==='covered'){
  check8(p.street04!==undefined&&lev04(p)>=6&&family04(p)!=='rural'&&!p.activity04&&!module04(p).includes('arcade'),'Le passage couvert doit être fermé avant cette modification');
  const {x,y}=TLGAME.coords(p.parcelId),d=district04(s,{sx:x,sy:y,ex:x+1,ey:y+1});
  check8(A8.inspectPassage810(d.cells,d.w,d.h,{x:d.left,y:d.top},x,y),'Le passage couvert ne dispose plus d’un dégagement réel');
 }""")
# New lifecycle work types use the exact same project/escrow system.
repl("urban:['upgrade','frontage','trade','family','width','surface','module']","urban:['upgrade','frontage','trade','family','width','surface','module','trace','passage']")
repl("width:'Élargissement de la voie',surface:'Revêtement'","width:'Modification de la largeur',trace:'Modification du tracé',passage:'Aménagement du passage',surface:'Revêtement'")
# Control in the actual game dossier. Do not promise a public right of way.
repl("if(p.type==='chemin')body+='<h4>Largeur de la voie</h4>'+buttons('width',URBAN04.widths,width04(p));","if(p.type==='chemin')body+='<h4>Largeur de la voie</h4>'+buttons('width',URBAN04.widths,width04(p))+'<h4>Tracé</h4><p>Le tracé sinueux suit les façades et conserve les raccords aux carrefours, places et axes de 9 m.</p>'+buttons('trace',URBAN04.traces,trace810(p));")
repl("body+='<h4>Commerce et artisanat</h4>';","""if(p.street04!==undefined&&n>=6||passage810(p)!=='auto'){
      const {x,y}=TLGAME.coords(p.parcelId),d=district04(s,{sx:x,sy:y,ex:x+1,ey:y+1}),v=A8.inspectPassage810(d.cells,d.w,d.h,{x:d.left,y:d.top},x,y);
      body+='<h4>Accès à la cour</h4><p>'+esc(URBAN04.passages[passage810(p)])+' · '+(v?'Passage libre d’environ '+v.width.toFixed(1)+' m sous les étages.':'Aucun passage couvert libre actuellement.')+' L’accès demeure celui du logement, sans droit de passage public.</p>'+buttons('passage',URBAN04.passages,passage810(p));
    }
    body+='<h4>Commerce et artisanat</h4>';""")
repl("text='<p>'+esc(mat[q.material]||q.material)+' · '+(q.full?","text='<p>'+esc(mat[q.material]||q.material)+' · '+(q.trace?'tracé sinueux actif · ':trace810(p)==='organic'?'tracé régulier au raccord · ':'')+(q.full?")
# Optional map layer makes the actual covered void legible from the top-down
# camera. It is not a new route graph or an access/right grant.
repl("function drawDistrict(g,cells,w,h,origin,region,season,deposits={})", "function drawDistrict(g,cells,w,h,origin,region,season,deposits={},showPassages=false)")
repl("return drawMap(g,state,{transparent:true,trees:true})", "return drawMap(g,state,{transparent:true,trees:true,fabricOverlay:showPassages})")
repl("layer8=layer8===''?'Fertilité':layer8==='Fertilité'?'Travail':''", "layer8=layer8===''?'Fertilité':layer8==='Fertilité'?'Travail':layer8==='Travail'?'Passages':''")
repl("d.cells,d.deposits]);", "d.cells,d.deposits,layer8==='Passages']);")
repl("Math.floor(s.hamlet.month%12/3),d.deposits);", "Math.floor(s.hamlet.month%12/3),d.deposits,layer8==='Passages');")
# Save migration is one-way into a new key: old clients must not strip new edits.
repl("const KEY='tl088.solo.saves.v8',V7_KEY=","const KEY='tl0810.solo.saves.v9',V8_KEY='tl088.solo.saves.v8',V7_KEY=")
repl("VERSION=8,MAX=100","VERSION=9,MAX=100")
repl("![1,2,3,4,5,6,7,VERSION].includes","![1,2,3,4,5,6,7,8,VERSION].includes")
repl("raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V7_KEY);version=7}","raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V8_KEY);version=8}if(raw===null){raw=storage.getItem(V7_KEY);version=7}")
# Version string only (leave source references and v8 migration intact).
s=s.replace('TL-08.9','TL-08.10')
dst.write_text(s)
