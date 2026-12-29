from pathlib import Path
import sys
src,dst=map(Path,sys.argv[1:3])
s=src.read_text()
base=Path(__file__).parent
def repl(a,b,n=1):
 global s
 assert s.count(a)==n,(a[:120],s.count(a),n)
 s=s.replace(a,b)
repl("Version HTML · TL-08.6","Version HTML · TL-08.7")
repl("const APP_VERSION='TL-08.6'","const APP_VERSION='TL-08.7'")
repl("const LABS=[","const LABS=[{title:'TL-08.6 — Économie de la construction',sub:'Version antérieure de la partie solo',file:'Terres-Libres-TL-08.6.html'},")
# Render original TL04.32 parts using native district and depth sorting.
repl("const cache8=new Map()", (base/'monument-art87.js').read_text()+"\nconst cache8=new Map()")
repl("function finRasterArea(g,mesh,toProj,normal,left,top,width,height){","function finRasterArea(g,mesh,toProj,normal,left,top,width,height,returnRaster=false){")
repl("ctx.putImageData(im,0,0);g.drawImage(cv,left,top,width,height);","ctx.putImageData(im,0,0);if(returnRaster)return {cv,zbuf,scale};g.drawImage(cv,left,top,width,height);")
repl("if(c.kind==='agri'){if(typeof isIndustrial","if(c.kind==='monument87'){monumentGround87(g,s,x,y,c)}\n  else if(c.kind==='agri'){if(typeof isIndustrial")
repl("if(c.kind==='agri'){objects.push(...ruralObjects","if(c.kind==='monument87'){monumentObjects87(g,s,x,y,c,region,objects)}\n  else if(c.kind==='agri'){objects.push(...ruralObjects")
repl(" for(const {pts,c} of paths)paintPath(g,pts,'#746a535f',c.level>=8?10:4);", """ // Add monument entrance arms to the same road paths before shadow/fill.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let c=at(s,x,y);if(!isRoad(c))continue;
  for(let d of [0,2,4,6]){let n=neighbor(s,x,y,d);if(!n?.mon87||!MON87[n.mon87.type].root||(4+2*n.mon87.dir)%8!==(d+4)%8)continue;
   let [u,v]=DIRS[d],X=(x+.5)*P,Y=(y+.5)*P,w=roadWidth(c);
   paths.push({pts:[[X,Y,w],[X+u*P/2,Y+v*P/2,w]],c,surface:parcelSurface(s,x,y)});
  }
 }
 for(const {pts,c} of paths)paintPath(g,pts,'#746a535f',c.level>=8?10:4);""")
# Add lifecycle logic and share existing projects.
repl("/* Construction contracts TL-08.6.",(base/'lifecycle87.js').read_text()+"\n/* Construction contracts TL-08.6.")
repl("const BUILD=Object.freeze({...builds8,","const BUILD=Object.freeze({...builds8,...monBuild87,")
repl("else if(p?.type==='place')c=", "else if(p?.mon87)c={kind:'monument87',monId:p.mon87.group,mon87:{...p.mon87,type:p.type,x:x-left,y:y-top,stone:'limestone',roof:'slate'}};\n   else if(p?.type==='place')c=")
# Pure mutation; no immediate debit.
repl("function order04(s,a){\n  const h=s.hamlet,p=h.plots.find(p=>p.parcelId===a.k),map=occupied04(s);\n  check8(isUrban04(p),'Parcelle urbaine inconnue');check8(!p.build86?.owner,'Travaux privés : nouveau contrat requis (à intégrer).');","function transform04(s,p,a){\n  const map=occupied04(s);\n  check8(isUrban04(p),'Parcelle urbaine inconnue');")
a=s.index("  // Price based on pre-upgrade stage;");b=s.index("function roadNetwork04",a)
s=s[:a]+"  return p;\n}\n"+s[b:]
repl("}else if(action.type==='urban04'){order04(s,action);note(h,'Travaux de voirie ou d’habitat sur '+coords(action.k).x+', '+coords(action.k).y+'.');","}else if(action.type==='urban04'){planWork87(geo,s,action.k,'urban',action.op,action.value,note);\n }else if(action.type==='life87'){lifecycleAction87(geo,s,action,note);")
repl("}else if(action.type==='eco'){order8(s,action);note(h,'Gestion du domaine · ordre enregistré.');","}else if(action.type==='eco'){if(['upgrade','variant','turn','drain'].includes(action.op))planWork87(geo,s,action.k,'rural',action.op,action.v,note);else{check8(!['herd','meat'].includes(action.op)||!projectAt85(h,action.k),'Chantier réservé sur cette installation');order8(s,action);note(h,'Gestion du domaine · ordre enregistré.');}")
# Filter protected and active work from production and account for wear. Existing housing stays physically usable until work completion.
repl("if(p.stop){p.status='Suspendu';continue}","if(activeWork87(h,p.parcelId)){p.status='Travaux en cours';continue}if(!usable87(p)){p.status='Hors service';continue}if(p.stop){p.status='Suspendu';continue}")
repl("if(keys(out).length){ship(p,out,q?.delay||0);p.status=fmt8(out)}","if(keys(out).length){out=wearOutput87(p,out);ship(p,out,q?.delay||0);p.status=fmt8(out)}")
repl("ship(p,out,q.delay||0);e.teams[i].days","ship(p,wearOutput87(p,q.outputs),q.delay||0);e.teams[i].days")
repl("p.v==='oxen'&&p.herd>=2&&!p.stop","p.v==='oxen'&&p.herd>=2&&!p.stop&&usable87(p)&&!activeWork87(h,p.parcelId)")
repl("p.type==='prod.cellar')?.08","p.type==='prod.cellar'&&usable87(p)&&!activeWork87(h,p.parcelId))?.08")
repl("p.type==='prod.bakery'||p.activity04==='boulangerie')&&!p.stop","p.type==='prod.bakery'||p.activity04==='boulangerie')&&!p.stop&&usable87(p)&&!activeWork87(h,p.parcelId)")
repl("p.type==='chemin'?lev04(p)>=3?1:lev04(p)>=2?1.5:2:","p.type==='chemin'?(lev04(p)>=3?1:lev04(p)>=2?1.5:2)*(1+Math.max(0,800-condition87(p))/800):")
repl("tick8(s);tick86(geo,s,note);","upkeep87(s);tick8(s);tick86(geo,s,note);")
repl("const beds=h=>8+h.plots.reduce((a,b)=>a+(b.type===","const beds=h=>8+h.plots.filter(p=>!p.life87?.abandoned).reduce((a,b)=>a+(b.type===")
repl("const storage=h=>80+h.plots.reduce","const storage=h=>80+h.plots.filter(p=>!p.life87?.abandoned).reduce")
repl("const cap8=h=>120+sum8(h.plots.map","const cap8=h=>120+sum8(h.plots.filter(p=>!p.life87?.abandoned).map")
repl("assert(beds(h)-population(h)>=4,'Quatre places libres","assert(usableBeds87(h)-population(h)>=4,'Quatre places libres")
repl("if(h.pending&&covered===need){","if(h.pending&&covered===need&&usableBeds87(h)-population(h)>=4){")
# Normalize physical state before geometry checks.
repl("plots.push(site8({...p,lastWorked}))","const q=site8({...p,lastWorked});if(MON87[q.type])q.mon87=monMeta87(geo,h,q,p.mon87);q.life87=normalizeLife87(h,q,p.life87);plots.push(q)")
repl("assert(connected04(geo,k,townMap),'Construction isolée du réseau local.');validateFrontages04","assert(connected04(geo,k,townMap),'Construction isolée du réseau local.');validateMon87({parcelId:k,hamlet:{plots}});validateFrontages04")
# Don't count existing jobs as extra cadastral parcels.
repl("...projects85(h).map(j=>({parcelId:j.parcelId,type:j.building,lastWorked:-1}))","...projects85(h).filter(j=>!j.work87).map(j=>({parcelId:j.parcelId,type:j.building,lastWorked:-1}))")
repl("h.plots.length+projects85(h).length<URBAN04.limit","h.plots.length+projects85(h).filter(j=>!j.work87).length<URBAN04.limit")
repl("input.length+h.plots.length<=URBAN04.limit","input.filter(j=>!j?.work87).length+h.plots.length<=URBAN04.limit")
repl("   siteChecks85(g,s,k,p.building);","   const target=h.plots.find(q=>q.parcelId===k);\n   if(p.work87)check8(target&&target.type===p.building,'Ouvrage de chantier absent');else siteChecks85(g,s,k,p.building);")
repl("   const cost=quote86(s,p.building,p.tech??'basic');","   const work87=p.work87?workDescriptor87(s,target,p.work87):null;\n   const cost=projectQuote87(s,{...p,work87});")
repl("   return normalizeContract86(s,p,j,usedWorkers);","   if(work87)j.work87=work87;\n   if(!work87&&MON87[p.building])j.mon87=monMeta87(g,h,{type:p.building},p.mon87);\n   const result=normalizeContract86(s,p,j,usedWorkers);if(work87)check8(result.owner===(target.build86?.owner||0),'Propriétaire de chantier invalide');return result;")
repl("function ready85(g,s,j){\n siteChecks85","function ready85(g,s,j){\n if(j.work87){workTarget87(g,s,j);return}\n if(j.mon87)candidateMon87(g,s,j.parcelId,j.building,j.mon87.group,j.mon87.dir);\n siteChecks85")
# Alterations share contracts and completion.
repl("const h=s.hamlet,q=quote86(s,j.building,j.tech);","const h=s.hamlet,q=projectQuote87(s,j);")
repl("const h=s.hamlet,q=quote86(s,j.building,j.tech),why=reason86","const h=s.hamlet,q=projectQuote87(s,j),why=reason86")
repl("   const t=TECH86[j.tech];","   const t=TECH86[j.tech];\n   if(j.mon87&&MON87[j.building].kind!=='court')check8(j.crew86.some(w=>w.role==='mason'&&skill86(h,w.id,'mason')>=8)&&j.crew86.some(w=>w.role==='master'&&skill86(h,w.id,'master')>=8),'Un maçon et un maître d’œuvre formés sont nécessaires.');")
repl(" if(a.op==='plan'){\n   canPlan85"," if(a.op==='plan'&&MON87[a.building])return newMonPlan87(g,s,a,note);\n if(a.op==='monDir'){check8(j?.mon87&&j.phase==='planned','Projet monumental indisponible');j.mon87=candidateMon87(g,s,k,j.building,j.mon87.group,a.value);return}\n if(a.op==='plan'){\n   canPlan85")
repl("const q=quote86(s,j.building,a.value);j.tech=","const q=projectQuote87(s,j,a.value);j.tech=")
repl("check8(j.building==='maison','Le foncier privé","check8(!j.work87&&j.building==='maison','Le foncier privé")
repl("const q=quote86(s,j.building,j.tech),cost=","const q=projectQuote87(s,j),cost=")
a=s.index("   const p=site8({parcelId:j.parcelId,type:j.building,lastWorked:-1});",s.index("function tick86"));b=s.index("\n  }\n }",a)
s=s[:a]+"""   complete87(g,s,j);changeCash86(h,j.owner,j.escrow);finished.add(j);
   note(h,workLabel87(j)+' achevé(e) · '+j.paid+' d versés. Équipe libérée.');"""+s[b:]
# UI: existing site project takes precedence; details of condition/ownership shown.
repl("if(plot)actions=builtDetail86(plot)+(isUrban04(plot)?detail04(s,plot):detail8(plot,h)||actions);","if(plot)actions=builtDetail86(plot)+patrimony87(s,plot)+(project?detail86(geo,s,project):isUrban04(plot)?detail04(s,plot):MON87[plot.type]?'':detail8(plot,h)||actions);")
repl("""return '<div class="e8">'+html+'</div>'""","""return '<div class="e8">'+html+monumentShop87(s,k)+'</div>'""")
# keep monuments out of duplicate general catalogue and show in dedicated group
repl("filter(t))){\n let reason","filter(t)&&!MON87[t])){\n let reason")
repl("esc(TLGAME.BUILD[j.building].name)+'</p>'+line","esc(workLabel87(j))+'</p>'+line")
repl("line('Technique',TECH86[j.tech].name)","line('Technique',j.work87?'Technique existante conservée':TECH86[j.tech].name)")
repl("html+='<details><summary>Technique et résistance</summary>'","if(!j.work87)html+='<details><summary>Technique et résistance</summary>'")
repl("if(j.building==='maison')html+='<details><summary>Maître","if(!j.work87&&j.building==='maison')html+='<details><summary>Maître")
repl("html+='<h4>Financement</h4>'+line('Fonds disponibles'","if(j.mon87)html+='<h4>Orientation du module</h4>'+[0,1,2,3].map(d=>act('monDir',['Sud','Ouest','Nord','Est'][d],{value:d})).join('');\n  html+='<h4>Financement</h4>'+line('Fonds disponibles'")
repl("esc(TLGAME.BUILD[j.building].name)+'</b><br>'","esc(workLabel87(j))+'</b><br>'")
repl("const a={type:'urban04',op,k:p.parcelId,value},cost=cost04","const a={type:'urban04',op,k:p.parcelId,value},cost=cost04")
repl("return gameActionButton(geo,s,a,label,detail)","return gameActionButton(geo,s,a,'Planifier · '+label,detail)")
repl("p.level<Math.min(3,A8.ruralMaxLevel(kind8(p)))?b('Agrandir","!agricultureNoLevel87(p)&&p.level<Math.min(3,A8.ruralMaxLevel(kind8(p)))?b('Planifier agrandissement")
repl("drawProject85(g,j,p.x*cell+ox,p.y*cell+oy,cell,arms)","j.work87?drawWork87(g,j,p.x*cell+ox,p.y*cell+oy,cell):drawProject85(g,j,p.x*cell+ox,p.y*cell+oy,cell,arms)")
# Ensures new beds vs usable beds visible in society/parcel. Preserve v6 source.
repl("const KEY='tl086.solo.saves.v6',V5_KEY=","const KEY='tl087.solo.saves.v7',V6_KEY='tl086.solo.saves.v6',V5_KEY=")
repl("VERSION=6,MAX=100","VERSION=7,MAX=100")
repl("![1,2,3,4,5,VERSION].includes","![1,2,3,4,5,6,VERSION].includes")
repl("raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V5_KEY);version=5}","raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V6_KEY);version=6}if(raw===null){raw=storage.getItem(V5_KEY);version=5}")
dst.write_text(s)
