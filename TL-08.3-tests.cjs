const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),{createCanvas}=require('@napi-rs/canvas');
const ROOT=process.argv[2]||__dirname;
const read=n=>fs.readFileSync(path.join(ROOT,n),'utf8'),scripts=s=>[...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const html=read('Terres-Libres-TL-08.3.html'),[terrain,app]=scripts(html);
function cut(s,a,b){const x=s.indexOf(a),y=s.indexOf(b,x+1);assert(x>=0&&y>x,[a,b].join(' → '));return s.slice(x,y)}
let tests=0;function test(name,fn){fn();tests++;console.log('PASS',name)}
const ctx=vm.createContext({console,structuredClone,document:{createElement:t=>{assert.equal(t,'canvas');return createCanvas(1,1)}},crypto:require('node:crypto').webcrypto});
const code=terrain+'\nconst world=TL06.rasterizeWorld();\n'+cut(app,'const TLCULT=(()=>{','const geo={')+'\nconst geo={id:TL06.ID,revision:TL06.REV,total:TL06.N*TL06.N,inspect:k=>TL06.inspect(world,k),context:k=>TLCULT.context(world,k)};\n';
vm.runInContext(code,ctx);
const api=vm.runInContext('({TL06,TLCULT,TLGAME,SOLO,geo,A8,active8,site8,job8,cap8,recipe8,get8,slots8})',ctx);
const {TL06,TLGAME,SOLO,geo,A8,active8}=api;
const urban=vm.runInContext('({URBAN04,lev04,family04,occupied04,reserved04,diagonal04,connected04,links04,roadNetwork04,transport04,route8,district04,validateFrontages04})',ctx);
const plain=x=>JSON.parse(JSON.stringify(x));
const land=TL06.idx(160,160),water=TL06.idx(0,0),character={name:'Aina',age:28,pronouns:'elle',cultureId:'vas',languageId:'ald',background:'cultivateur',origin:'migration'},data={hamletName:'Olaberri',character};
const fresh=()=>TLGAME.start(geo,land,data);
const advance=(s,n)=>{for(let i=0;i<n;i++)s=TLGAME.step(geo,s,{type:'month'});return s};
const action=(s,type,props={})=>TLGAME.step(geo,s,{type,...props});
const eco=(s,op,props={})=>action(s,'eco',{op,...props});
const build=(s,type)=>{for(const k of TLGAME.reachable(geo,s.parcelId)){try{TLGAME.canBuild(geo,s,k,type);return action(s,'build',{building:type,parcelId:k})}catch{}}throw Error('aucun terrain pour '+type)};
let id=0,stamp=0,failWrites=false;
const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>{if(failWrites)throw Error('quota');mem.set(k,v)}};
const deps={makeId:()=> (++id).toString(16).padStart(32,'0'),now:()=>new Date(1760000000000+1000*stamp++).toISOString()};
const store=SOLO.store(storage,geo,deps);
const [oldTerrain,oldApp]=scripts(read('Terres-Libres-TL-07.6.html'));
const oldCode=cut(oldApp,'const TLCULT=(()=>{','// Simulation solo')+cut(oldApp,'const TLGAME=(()=>{','const SOLO=(()=>{')+cut(oldApp,'const SOLO=(()=>{','const geo={');
const old=Function('TL06',oldCode+';return {TLGAME,SOLO,TLCULT}')(TL06);
const v1app=scripts(read('Terres-Libres-TL-07.4.html'))[1];
const v1=Function(cut(v1app,'const SOLO=(()=>{','// Persist only the founding intent')+';return SOLO')();
test('HTML autonome et copie identique, carte TL06 non modifiée',()=>{assert.equal(html,read('index.html'));assert.equal(terrain,oldTerrain);for(const s of scripts(html))new Function(s)});
test('Démarrage à zéro : deux ménages, terrain vierge et aucun voisin établi',()=>{const s=fresh();assert.equal(TLGAME.population(s.hamlet),8);assert.equal(s.hamlet.plots.length,0);assert.equal(s.hamlet.e.neighbors.filter(b=>active8(s.hamlet,b)).length,0)});
test('Fondations autonomes aux mois 2, 5, 8 et aucun stock avancé avant émergence',()=>{let s=fresh();const orig=plain(s.hamlet.e.neighbors[0]);s=advance(s,1);assert.equal(s.hamlet.e.neighbors.filter(b=>active8(s.hamlet,b)).length,0);assert.deepEqual(plain(s.hamlet.e.neighbors[0]),orig);s=advance(s,1);assert.equal(s.hamlet.e.neighbors.filter(b=>active8(s.hamlet,b)).length,1);s=advance(s,3);assert.equal(s.hamlet.e.neighbors.filter(b=>active8(s.hamlet,b)).length,2);s=advance(s,3);assert.equal(s.hamlet.e.neighbors.filter(b=>active8(s.hamlet,b)).length,3);assert(s.hamlet.e.neighbors.every(b=>!geo.inspect(b.k).water))});
test('Migration TL07.4 sans écriture dans le registre v1',()=>{const r=v1.store(storage,geo,deps).create('Ancienne',land),before=mem.get(v1.KEY);const s=store.get(r.id);assert.equal(s.id,r.id);assert.equal(s.schemaVersion,3);assert.equal(s.state.phase,'territoire-choisi');assert(!mem.has(SOLO.KEY));store.found(s.id,s.revision,data);assert.equal(mem.get(v1.KEY),before);mem.clear()});
test('Migration TL07.6 : personnage, parcelles, stocks et journal préservés',()=>{const v2=old.SOLO.store(storage,geo,deps);let r=v2.create('En cours',land);r=v2.found(r.id,r.revision,data);const k=old.TLGAME.adjacent(land).find(k=>!geo.inspect(k).water);r=v2.act(r.id,r.revision,{type:'build',building:'maison',parcelId:k});r=v2.act(r.id,r.revision,{type:'month'});const raw=mem.get(old.SOLO.KEY),z=store.get(r.id);assert.deepEqual(plain(z.state.character),plain(r.state.character));for(const key of ['stock','month','plots','households','journal'])assert.deepEqual(plain(z.state.hamlet[key]),plain(r.state.hamlet[key]),key);assert.equal(z.revision,r.revision);store.act(z.id,z.revision,{type:'month'});assert.equal(mem.get(old.SOLO.KEY),raw);mem.clear()});
const orig08=scripts(read('Terres-Libres-TL-08.html'))[1];
const ctx08=vm.createContext({console,structuredClone,document:{createElement:t=>createCanvas(1,1)},crypto:require('node:crypto').webcrypto});
vm.runInContext(terrain+'\nconst world=TL06.rasterizeWorld();\n'+cut(orig08,'const TLCULT=(()=>{','const geo={')+'\nconst geo={id:TL06.ID,revision:TL06.REV,total:TL06.N*TL06.N,inspect:k=>TL06.inspect(world,k),context:k=>TLCULT.context(world,k)};',ctx08);
const old08=vm.runInContext('({TLGAME,SOLO,geo,A8})',ctx08);
test('Catalogue et recettes TL04.22B inchangés par rapport à TL08',()=>{assert.deepEqual(plain(A8.RURAL),plain(old08.A8.RURAL));assert.deepEqual(plain(A8.PROCESS_RECIPES),plain(old08.A8.PROCESS_RECIPES))});
test('Sauvegarde TL08 : progression et données économiques existantes conservées',()=>{const m=new Map(),tmp={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},st=old08.SOLO.store(tmp,old08.geo,deps);let z=st.create('Val-des-Sources',land);z=st.found(z.id,z.revision,data);z=st.act(z.id,z.revision,{type:'settle'});for(let i=0;i<6;i++)z=st.act(z.id,z.revision,{type:'month'});const sample=JSON.parse(st.exportText(z.id));const rec=store.importText(JSON.stringify(sample)).save;assert.equal(rec.state.hamlet.month,sample.state.hamlet.month);assert.equal(rec.state.hamlet.plots.length,sample.state.hamlet.plots.length);assert.deepEqual(plain(rec.state.hamlet.e.stock),sample.state.hamlet.e.stock);assert.deepEqual(plain(rec.state.hamlet.e.cargo),sample.state.hamlet.e.cargo);assert(rec.state.hamlet.e.neighbors.every(b=>active8(rec.state.hamlet,b)));assert.equal(store.get(rec.id).revision,rec.revision);assert.equal(store.act(rec.id,rec.revision,{type:'month'}).state.hamlet.month,sample.state.hamlet.month+1);mem.clear()});
if(fs.existsSync(path.join(ROOT,'Olaberri.json')))test('Contrôle local facultatif : export TL08 avancé existant',()=>{const sample=JSON.parse(read('Olaberri.json')),rec=store.importText(JSON.stringify(sample)).save;assert.equal(rec.state.hamlet.month,sample.state.hamlet.month);assert.equal(rec.state.hamlet.plots.length,sample.state.hamlet.plots.length);assert.deepEqual(plain(rec.state.hamlet.e.stock),sample.state.hamlet.e.stock);assert.equal(store.act(rec.id,rec.revision,{type:'month'}).state.hamlet.month,sample.state.hamlet.month+1);mem.clear()});
test('Installation réelle du potager et du champ, équipes persistantes',()=>{let s=action(fresh(),'settle');assert.equal(s.hamlet.plots.length,2);assert(s.hamlet.plots.some(p=>p.type==='champ'));assert(s.hamlet.plots.some(p=>p.type==='agri.garden'));assert(s.hamlet.e.teams[0].n>0);assert(s.hamlet.e.teams[4].n>0);s=advance(s,2);assert(s.hamlet.e.past.some(p=>p.delivered>0));assert(s.hamlet.plots.find(p=>p.type==='champ').sown)});
test('Protection des semences : aucun semis fictif si réserve protégée',()=>{let s=action(fresh(),'settle');s.hamlet.e.stock.grain=5;s.hamlet.e.reserve=4;s=advance(s,1);assert.equal(!!s.hamlet.plots.find(p=>p.type==='champ').sown,false);assert.equal(s.hamlet.e.stock.grain,5)});
test('Construction et récolte : limites terrain, travail, double occupation',()=>{let s=fresh();assert.throws(()=>action(s,'build',{building:'maison',parcelId:water}));assert.throws(()=>action(s,'build',{building:'maison',parcelId:land}));s=build(s,'maison');assert.equal(TLGAME.beds(s.hamlet),12);assert.throws(()=>action(s,'build',{building:'maison',parcelId:s.hamlet.plots[0].parcelId}));assert.throws(()=>eco(s,'survey',{k:water}));assert.throws(()=>eco(s,'plus',{i:99}));});
test('Marché fermé avant fondation, échange après apparition, transit et paiement',()=>{let s=fresh();s=eco(s,'plus',{i:4});assert.throws(()=>eco(s,'trade',{i:0,r:'grain',buy:true}));s=advance(s,2);const cash=s.hamlet.e.money,old=s.hamlet.e.neighbors[0].grain;s=eco(s,'trade',{i:0,r:'grain',buy:true});assert.equal(s.hamlet.e.money,cash-4);assert.equal(s.hamlet.e.neighbors[0].grain,old-4);assert.equal(s.hamlet.e.cargo[0].eta,2);s=advance(s,2);assert.equal(s.hamlet.e.cargo.length,0);assert.throws(()=>eco(s,'trade',{i:3,r:'grain',buy:true}));assert.throws(()=>eco(s,'trade',{i:0,r:'__proto__',buy:true}))});
test('Limite d’équipe et corruption économique refusées; état initial non muté',()=>{const s=fresh(),copy=JSON.stringify(s);assert.throws(()=>eco(s,'minus',{i:0}));assert.equal(JSON.stringify(s),copy);for(const mutate of [s=>s.hamlet.e.money=-1,s=>s.hamlet.e.teams[0].xp='nan',s=>s.hamlet.e.neighbors[0].k=water,s=>s.hamlet.e.cargo=[{r:'__proto__',n:1,to:-1,eta:1,from:'test'}],s=>s.hamlet.e.stock={grain:-1},s=>s.hamlet.e.auto='true',s=>s.hamlet.e.families={999:{food:1,cash:0,miss:0}}]){const bad=plain(s);mutate(bad);assert.throws(()=>TLGAME.normalize(geo,bad))}let b=build(s,'champ');for(const mutate of [p=>p.dir=99,p=>p.herd=99,p=>p.soil=-1,p=>p.v='toString',p=>p.level=99]){let bad=plain(b);mutate(bad.hamlet.plots[0]);assert.throws(()=>TLGAME.normalize(geo,bad))}});
test('Import/export et erreur de stockage sans écrasement',()=>{let r=store.create('A',land);r=store.found(r.id,r.revision,data);const raw=mem.get(SOLO.KEY);failWrites=true;assert.throws(()=>store.act(r.id,r.revision,{type:'month'}));failWrites=false;assert.equal(mem.get(SOLO.KEY),raw);const copy=store.importText(store.exportText(r.id));assert(copy.duplicate);assert.notEqual(copy.save.id,r.id);mem.clear()});
test('Simulation prolongée du domaine de départ : 36 mois, sauvegarde normalisée',()=>{let s=action(fresh(),'settle');s=advance(s,36);assert.equal(s.hamlet.month,36);assert(s.hamlet.e.past.length<=24);assert(s.hamlet.e.logs.length<=48);assert(s.hamlet.e.stock.grain>=0)});
test('Moteur TL04.22B : les huit variantes produisent un rendu Canvas réel, cache stable',()=>{const types=['prod.tannery','prod.textile','prod.fulling','prod.dye','prod.forge','prod.pottery','prod.rope'];let variants=0;for(const type of types)for(const v of Object.keys(A8.RURAL[type].variants)){variants++;const a=A8.image(type,v,1,1,0,2,4);assert.equal(a.width,400);assert.equal(a.height,432);const pix=a.getContext('2d').getImageData(0,0,400,432).data;let nonzero=0;for(let i=3;i<pix.length;i+=4)nonzero+=pix[i]>0;assert(nonzero>1000,type);assert(A8.image(type,v,1,1,0,2,4)===a)}assert.equal(variants,8)});

const pos=(x,y)=>TL06.idx(160+x,160+y);
const rich=s=>{s.hamlet.stock.wood=5000;s.hamlet.stock.stone=5000;s.hamlet.labourUsed=0;s.hamlet.e.teams.forEach(t=>t.n=0);return s};
const place=(s,t,k)=>action(rich(s),'build',{building:t,parcelId:k});
const change=(s,k,op,value)=>action(rich(s),'urban04',{k,op,value});
test('TL04 : progression au-delà de la zone 13 × 13, continuité et reprise',()=>{
 let s=fresh();
 for(let i=1;i<=16;i++)s=place(s,'chemin',pos(i,0));
 assert.equal(s.hamlet.plots.length,16);
 assert(TLGAME.reachable(geo,s.parcelId,s.hamlet.plots).has(pos(17,0)));
 assert(!TLGAME.within(s.parcelId,pos(16,0)));
 s=place(s,'maison',pos(16,1));
 assert.equal(TLGAME.beds(s.hamlet),12);
 assert.throws(()=>place(s,'chemin',pos(24,16)));
 assert.throws(()=>place(s,'chemin',water));
 assert.equal(urban.roadNetwork04(s).size,16);
 assert.deepEqual(plain(TLGAME.normalize(geo,s)),plain(s));
});
test('TL04 : diagonales réservées, pas de construction en collision',()=>{
 let s=place(fresh(),'chemin',pos(1,0));
 s=place(s,'chemin',pos(2,1));
 const map=urban.occupied04(s);
 assert(urban.diagonal04(geo,pos(1,0),pos(2,1),map));
 assert(urban.reserved04(geo,pos(2,0),map));
 assert.throws(()=>place(s,'maison',pos(2,0)),/Dégagement/);
 assert(urban.connected04(geo,s.parcelId,map));
 s=place(s,'chemin',pos(2,0));
 assert(!urban.diagonal04(geo,pos(1,0),pos(2,1),urban.occupied04(s)));
 assert(urban.connected04(geo,s.parcelId,urban.occupied04(s)));
});
test('TL04 : dix niveaux, largeur, coût réel, place, densité et modules',()=>{
 let s=place(fresh(),'chemin',pos(1,0));
 s=place(s,'place',pos(2,0));
 s=place(s,'maison',pos(2,1));
 assert.throws(()=>change(s,pos(2,1),'family','bourgeois'));
 assert.throws(()=>change(s,pos(2,1),'module','arcade'));
 s=change(s,pos(2,1),'upgrade');
 assert.equal(TLGAME.beds(s.hamlet),16);
 s=change(s,pos(2,1),'upgrade');
 s=change(s,pos(2,1),'family','populaire');
 s=change(s,pos(2,1),'module','arcade');
 s=change(s,pos(2,1),'module','annex');
 assert.equal(TLGAME.beds(s.hamlet),20);
 for(let i=1;i<10;i++)s=change(s,pos(1,0),'upgrade');
 s=change(s,pos(1,0),'width','wide');
 s=change(s,pos(2,0),'surface','paved');
 const road=s.hamlet.plots.find(p=>p.type==='chemin');
 assert.equal(road.urbanLevel,10);assert.equal(road.width04,'wide');
 assert.throws(()=>change(s,pos(1,0),'upgrade'));
 assert.throws(()=>change(s,pos(1,0),'width','huge'));
 assert.throws(()=>change(s,pos(2,0),'surface','lava'));
 const before=JSON.stringify(s);s.hamlet.stock.wood=0;s.hamlet.stock.stone=0;
 const snapshot=JSON.stringify(s);assert.throws(()=>action(s,'urban04',{k:pos(2,1),op:'upgrade'}));
 assert.equal(JSON.stringify(s),snapshot);
});
test('TL04 et TL08.2 : réseau de transport réellement connecté, durée pondérée et diagonales',()=>{
 let s=place(fresh(),'chemin',pos(1,0));s=place(s,'chemin',pos(2,0));s=place(s,'champ',pos(3,0));
 const k=pos(2,0);for(let i=0;i<3;i++)s=change(s,k,'upgrade');
 const route=urban.route8(s,pos(3,0));assert.equal(route.distance,75);assert.equal(route.path.at(-1),s.parcelId);assert.equal(route.months,1);assert.equal(urban.route8(s,pos(9,9)).months,0);
 let long=fresh();for(let x=1;x<=9;x++)long=place(long,'maison',pos(x,0));
 long=place(long,'champ',pos(10,0));assert(urban.route8(long,pos(10,0)).months>2);
 let diagonal=place(fresh(),'chemin',pos(1,0));diagonal=place(diagonal,'chemin',pos(2,1));assert.equal(urban.route8(diagonal,pos(2,1)).distance,60);
});
test('TL04 : migration v2 → v3 sans toucher le registre précédent et export des niveaux',()=>{
 const m=new Map(),tmp={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},st=old08.SOLO.store(tmp,old08.geo,deps);
 let r=st.create('En cours TL08',land);r=st.found(r.id,r.revision,data);
 r=st.act(r.id,r.revision,{type:'build',building:'maison',parcelId:pos(1,0)});
 const raw=m.get(old08.SOLO.KEY),n=SOLO.store(tmp,geo,deps);
 assert.equal(n.get(r.id).schemaVersion,3);
 let z=n.act(r.id,r.revision,{type:'urban04',op:'upgrade',k:pos(1,0)});
 assert.equal(z.state.hamlet.plots[0].urbanLevel,2);assert.equal(m.get(old08.SOLO.KEY),raw);
 const copy=n.importText(n.exportText(z.id));assert.equal(copy.save.state.hamlet.plots[0].urbanLevel,2);
});
test('TL04 : rendu de quartier réel, routes, logements contigus, place, cultures et atelier',()=>{
 let s=fresh();for(let x=1;x<=4;x++)s=place(s,'chemin',pos(x,0));
 s=place(s,'place',pos(5,0));s=place(s,'chemin',pos(6,0));
 for(let x=2;x<=4;x++){s=place(s,'maison',pos(x,1));let k=pos(x,1);for(let n=1;n<5;n++)s=change(s,k,'upgrade');s=change(s,k,'family','populaire');s=change(s,k,'module','annex')}
 for(let x=1;x<=4;x++){let k=pos(x,0);for(let n=1;n<6;n++)s=change(s,k,'upgrade')}
 for(let x=2;x<=4;x++)s=change(s,pos(x,1),'frontage',pos(x,0));
 s=place(s,'agri.garden',pos(2,-1));s=place(s,'champ',pos(3,-1));s=place(s,'prod.forge',pos(4,-1));s=place(s,'grenier',pos(5,-1));
 const renderPart='';
 vm.runInContext(renderPart,ctx);
 ctx.scene=s;
 const d=vm.runInContext('district04(scene,{sx:159,sy:158,ex:168,ey:164})',ctx);
 const left=d.left,top=d.top,w=d.w,h=d.h;assert(d.cells.some(c=>c.kind==='yard'));assert(d.cells.some(c=>c.kind==='road'&&Object.keys(c.frontages).length));assert(d.cells.some(c=>c.kind==='agri'));
 const cv=createCanvas(w*160,h*160),g=cv.getContext('2d');const before=JSON.stringify(s);
 A8.drawDistrict(g,d.cells,w,h,{x:left,y:top},'atlantique',1,d.deposits);
 const pix=g.getImageData(0,0,cv.width,cv.height).data,opaque=pix.filter((v,i)=>i%4===3&&v>0).length;
 assert(opaque>10000);assert(opaque<cv.width*cv.height);assert.equal(JSON.stringify(s),before);
 // The rendered actual game district, not TL04 sample scene. Crop for visual inspection.
 const crop=createCanvas(8*160,5*160);const cg=crop.getContext('2d');cg.fillStyle='#9da66f';cg.fillRect(0,0,crop.width,crop.height);cg.drawImage(cv,(160-left)*160,(158-top)*160,crop.width,crop.height,0,0,crop.width,crop.height);
 if(process.env.TL_CAPTURE)fs.writeFileSync(process.env.TL_CAPTURE,crop.toBuffer('image/jpeg'));
 if(process.env.TL_FIXTURE){
  const n=store.create('Quartier de validation TL-08.3',land);
  s=rich(s);s.hamlet.name='Val-des-Sources';s.hamlet.month=5;s.hamlet.stock.food=70;
  s.hamlet.stock.wood=48;s.hamlet.stock.stone=36;s.hamlet.e.teams[0].n=1;s.hamlet.e.teams[4].n=1;
  const exportRecord=store.normalize({...n,state:s});
  fs.writeFileSync(process.env.TL_FIXTURE,JSON.stringify(exportRecord,null,2))
 }

});
test('TL04 : transfert des bâtiments en façade, cour arrière, capacité et sauvegarde stables',()=>{
 let s=place(fresh(),'chemin',pos(1,0));s=place(s,'chemin',pos(2,0));s=place(s,'chemin',pos(3,0));s=place(s,'maison',pos(2,1));
 const k=pos(2,1),road=pos(2,0);
 s=change(s,k,'upgrade');s=change(s,k,'upgrade');s=change(s,k,'family','populaire');
 const beds=TLGAME.beds(s.hamlet),n=s.hamlet.plots.length;s=change(s,k,'frontage',road);
 assert.equal(TLGAME.beds(s.hamlet),beds);assert.equal(s.hamlet.plots.length,n);
 assert.equal(s.hamlet.plots.find(p=>p.parcelId===k).street04,road);
 const d=urban.district04(s,{sx:161,sy:159,ex:164,ey:163});
 const c=d.cells[(161-d.top)*d.w+162-d.left];assert.equal(c.kind,'yard');assert.equal(d.cells[c.ownerRoad].kind,'road');
 assert.throws(()=>change(s,k,'frontage',pos(3,0)));
 const corrupt=plain(s);corrupt.hamlet.plots.find(p=>p.parcelId===k).street04=pos(4,4);assert.throws(()=>TLGAME.normalize(geo,corrupt));
 s=change(s,k,'frontage',null);assert.equal(s.hamlet.plots.find(p=>p.parcelId===k).street04,undefined);
});
test('TL08.2 : postes dédiés et nombre réel de journées, migration de l’économie',()=>{
 let s=action(fresh(),'settle'),field=s.hamlet.plots.find(p=>p.type==='champ'),garden=s.hamlet.plots.find(p=>p.type==='agri.garden');
 s=eco(s,'assign',{k:field.parcelId});s=eco(s,'assign',{k:garden.parcelId});s=advance(s,1);
 assert(s.hamlet.e.teams[0].days>0);assert(s.hamlet.plots.some(p=>p.dedicated&&p.status==='Poste vacant'));
 const economic=plain(s);delete economic.hamlet.e.neighbors[0].foundedAt;assert(TLGAME.normalize(geo,economic).hamlet.plots.every(p=>p.dedicated));assert.equal(TLGAME.normalize(geo,economic).hamlet.e.teams[0].days,s.hamlet.e.teams[0].days);
});
console.log(tests+' contrôles réussis');
