const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const file=process.argv[2]||'delivery086/Terres-Libres-TL-08.6.html';
const html=fs.readFileSync(file,'utf8');
const storage=new Map(),fakeStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))};
const context=vm.createContext({console,structuredClone,crypto:require('node:crypto').webcrypto,
 localStorage:fakeStorage,document:{getElementById:()=>({}),createElement:t=>t==='canvas'?createCanvas(1,1):{},documentElement:{style:{setProperty(){}}},body:{dataset:{}},addEventListener(){}},
 window:{addEventListener(){}},location:{protocol:'file:',hash:''},Math,Date,JSON,Uint8Array,URL,Blob,setTimeout,clearTimeout, performance,
});
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1].replace(/;render\(\);\s*$/,';'),context,{filename:file});
const run=code=>vm.runInContext(code,context,{timeout:180000});
const clone=x=>JSON.parse(JSON.stringify(x));
let count=0;
const eq=(a,b,message)=>{assert.deepEqual(clone(a),clone(b),message);count++};
const ok=(a,message)=>{assert.ok(a,message);count++};
const reject=(cmd,rx)=>{assert.throws(()=>run(cmd),rx);count++};
run(`var origin=[TL06.idx(145,145),TL06.idx(140,113),TL06.idx(160,160),...Array.from({length:geo.total},(_,k)=>k)].find(k=>{try{TLGAME.site(geo,k);return TLGAME.adjacent(k).every(n=>geo.inspect(n)&&!geo.inspect(n).water)}catch{return false}});
var data={hamletName:'Test de chantier',character:{name:'Personnage test',age:26,cultureId:'vas',languageId:'vas',background:'cultivateur',origin:'locale',pronouns:'elle'}};
var base=TLGAME.start(geo,origin,data),adj=TLGAME.adjacent(origin).filter(k=>!geo.inspect(k).water),k=adj[0],k2=adj[1],k3=adj[2],k4=adj[3];
var step=(s,a)=>TLGAME.step(geo,s,a), cmd=(op,k,more={})=>({type:'project85',op,k,...more}), plan=(s,k,b)=>step(s,cmd('plan',k,{building:b})), order=(s,op,k,more)=>step(s,cmd(op,k,more));
var state=plan(base,k,'maison')`);
eq(run('APP_VERSION'),'TL-08.6');eq(run('state.hamlet.stock'),run('base.hamlet.stock'));
eq(run('state.hamlet.labourUsed'),0);eq(run('state.hamlet.plots.length'),0);
eq(run('TLGAME.beds(state.hamlet)'),8);eq(run('projectAt85(state.hamlet,k).phase'),'planned');
eq(run('TLGAME.remaining(state.hamlet)'),4);eq(run('state.hamlet.projects85.length'),1);
reject("plan(state,k,'chemin')",/déjà/);eq(run('state.hamlet.projects85.length'),1);
reject("order(state,'start',k)",/Affectez/);
run("var noStock=structuredClone(base);noStock.hamlet.stock.wood=0;noStock=plan(noStock,k,'maison');noStock=order(noStock,'assign',k,{delta:1})");
reject("order(noStock,'start',k)",/Matériaux/);
eq(run('noStock.hamlet.stock.wood'),0);
run("state=order(state,'assign',k,{delta:1})");
eq(run('assigned85(state.hamlet)'),1);eq(run('TLGAME.remaining(state.hamlet)'),3);
reject("order(state,'assign',k,{delta:4})",/Effectif/);
run("var reserved=state;state=order(state,'start',k)");
eq(run('state.hamlet.stock.wood'),10);eq(run('state.hamlet.stock.stone'),9);
eq(run('state.hamlet.plots.length'),0);eq(run('TLGAME.beds(state.hamlet)'),8);
eq(run('state.hamlet.projects85[0].done'),0);
reject("order(state,'start',k)",/engagée/);
reject("order(state,'assign',k,{delta:1})",/engagée/);
reject("order(state,'unplan',k)",/financé/);
reject("step(state,{type:'gather',parcelId:k,resource:'wood'})",/chantier/);
run("var paused=order(state,'pause',k);paused=step(paused,{type:'month'})");
eq(run('paused.hamlet.projects85[0].done'),0);eq(run('paused.hamlet.projects85[0].phase'),'paused');eq(run('assigned85(paused.hamlet)'),1);
run("state=step(state,{type:'month'})");
eq(run('state.hamlet.projects85[0].done'),8);eq(run('state.hamlet.plots.length'),0);eq(run('TLGAME.beds(state.hamlet)'),8);eq(run('state.hamlet.stock.wood'),10);
run("var mid=state;state=step(state,{type:'month'})");
eq(run('state.hamlet.projects85.length'),0);eq(run('state.hamlet.plots[0].type'),'maison');eq(run('TLGAME.beds(state.hamlet)'),12);eq(run('assigned85(state.hamlet)'),0);eq(run('state.hamlet.stock.wood'),10);
run("var restored=order(paused,'resume',k);restored=step(restored,{type:'month'})");eq(run('restored.hamlet.projects85[0].done'),8);
run("var roads=plan(base,k,'chemin'),far=TLGAME.adjacent(k).find(n=>n!==origin&&!adj.includes(n)&&!geo.inspect(n).water);roads=plan(roads,far,'maison')");
reject("order(roads,'unplan',k)",/relie/);
run("roads=order(roads,'assign',far,{delta:1})");
reject("order(roads,'start',far)",/Implantation réelle/);
run("roads=order(roads,'assign',k,{delta:1});roads=order(roads,'start',k);roads=step(roads,{type:'month'})");
eq(run('roads.hamlet.plots[0].type'),'chemin');eq(run('projectAt85(roads.hamlet,far).phase'),'planned');
run("roads=order(roads,'start',far)");eq(run('projectAt85(roads.hamlet,far).phase'),'active');
run("var batch=step(base,{type:'settle'})");
eq(run('batch.hamlet.plots.length'),0);eq(run('batch.hamlet.projects85.map(j=>j.building)'),['agri.garden','champ']);eq(run('batch.hamlet.stock'),run('base.hamlet.stock'));
run("var b1=batch.hamlet.projects85[0].parcelId,b2=batch.hamlet.projects85[1].parcelId;batch=order(batch,'assign',b1,{delta:2});batch=step(batch,{type:'eco',op:'plan'})");
ok(run('slots8(batch.hamlet)+assigned85(batch.hamlet)<=TLGAME.labour(batch.hamlet)'));
eq(run('projectAt85(batch.hamlet,b1).workers'),2);
run("batch=step(batch,{type:'eco',op:'free'});batch=order(batch,'start',b1);batch=step(batch,{type:'month'})");
ok(run("batch.hamlet.plots.some(p=>p.type==='agri.garden')"));
eq(run('assigned85(batch.hamlet)'),0);
run("var priority=step(base,cmd('default',null,{value:3}));priority=plan(priority,k,'chemin')");
eq(run('priority.hamlet.projects85[0].priority'),3);
run("priority=order(priority,'priority',k,{value:1});priority=order(priority,'assign',k,{delta:2});priority=order(priority,'unplan',k)");
eq(run('priority.hamlet.projects85.length'),0);eq(run('TLGAME.remaining(priority.hamlet)'),4);eq(run('priority.hamlet.stock'),run('base.hamlet.stock'));
run("var duplicate=structuredClone(mid);duplicate.hamlet.projects85.push(duplicate.hamlet.projects85[0])");
reject("TLGAME.normalize(geo,duplicate)",/Deux projets/);
run("var forged=structuredClone(mid);forged.hamlet.projects85[0].wood=0");reject("TLGAME.normalize(geo,forged)",/Devis/);
run("var excess=structuredClone(mid);excess.hamlet.projects85[0].workers=4;excess.hamlet.e.teams[0].n=2");reject("TLGAME.normalize(geo,excess)",/Effectif contractuel|Effectif total/);
run("var road=plan(base,k,'chemin');road=order(road,'assign',k,{delta:1});road=order(road,'start',k);road=step(road,{type:'month'});for(let i=0;i<3;i++)road=step(road,{type:'urban04',op:'upgrade',k})");
eq(run('road.hamlet.plots[0].urbanLevel'),4);
reject("step(road,{type:'urban04',op:'upgrade',k})",/Niveau maximal/);
eq(run("roadVisual85(4)"),9);eq(run("maxUrban85({type:'maison'})"),10);
run("var old=structuredClone(road);old.hamlet.plots[0].urbanLevel=8;var oldSave={kind:SOLO.TYPE,schemaVersion:4,id:'0123456789abcdef0123456789abcdef',revision:7,name:'Ancien hameau',createdAt:'2026-12-28T10:00:00.000Z',updatedAt:'2026-12-28T12:00:00.000Z',world:{id:geo.id,revision:geo.revision},state:old};localStorage.setItem('tl084.solo.saves.v4',JSON.stringify({schemaVersion:4,saves:[oldSave]}));var saved=saveStore.get(oldSave.id)");
eq(run('saved.schemaVersion'),6);eq(run('saved.state.hamlet.plots[0].urbanLevel'),4);eq(run('saved.state.hamlet.stock'),run('old.hamlet.stock'));eq(run('saved.state.hamlet.plots[0].parcelId'),run('old.hamlet.plots[0].parcelId'));eq(run('saved.state.hamlet.projects85.length'),0);
const before=storage.get('tl084.solo.saves.v4');
run("saved=saveStore.act(saved.id,saved.revision,cmd('plan',k2,{building:'maison'}));saved=saveStore.act(saved.id,saved.revision,cmd('assign',k2,{delta:1}));");
eq(storage.get('tl084.solo.saves.v4'),before);ok(storage.has('tl086.solo.saves.v6'));
eq(run('saveStore.get(saved.id).state.hamlet.projects85[0].building'),'maison');
eq(run('saveStore.get(saved.id).state.hamlet.projects85[0].workers'),1);
eq(run('JSON.parse(saveStore.exportText(saved.id)).schemaVersion'),6);
run("var imported=saveStore.importText(saveStore.exportText(saved.id));");
eq(run('imported.duplicate'),true);eq(run('imported.save.state.hamlet.projects85[0].workers'),1);
ok(run("shop8(base,k).includes('Planifier · Maison')"));ok(run("shop8(base,k).includes('data-action')"));
ok(run("detail86(geo,mid,mid.hamlet.projects85[0]).includes('50 %')"));
ok(run("detail86(geo,mid,mid.hamlet.projects85[0]).includes('Interrompre le chantier')"));
ok(run("projectsPanel85(mid).includes('En chantier')"));
ok(run("dashboard8(mid).includes('Chantiers')"));
// Exhaustively exercise all 47 currently playable build types through the
// same project pipeline in isolated copies, including woods and surveyed mines.
const typeCount=run('Object.keys(TLGAME.BUILD).length');
const perType=run(`Object.keys(TLGAME.BUILD).map(type=>{
  let found=adj.find(n=>!['land.wood','bois'].includes(type)||geo.inspect(n).woodlandPct>=5);
  let sample=structuredClone(base);
  if(found===undefined){
   // Find a genuine wooded foundation and use a neighboring wooded parcel.
   const f=Array.from({length:geo.total},(_,i)=>i).find(i=>{try{return geo.inspect(i).woodlandPct>=5&&TLGAME.adjacent(i).some(n=>!geo.inspect(n).water&&geo.inspect(n).woodlandPct>=5)&&TLGAME.reachable(geo,i).size>=12&&!geo.inspect(i).water}catch{return false}});
   sample=TLGAME.start(geo,f,data);found=TLGAME.adjacent(f).find(n=>!geo.inspect(n).water&&geo.inspect(n).woodlandPct>=5)
  }
  sample.hamlet.e.money=10000;sample.hamlet.stock.wood=1000;sample.hamlet.stock.stone=1000;
  if(type==='prod.mine')sample.hamlet.e.survey.push(found);
  let s=plan(sample,found,type),q=quote85(s,type);s=order(s,'assign',found,{delta:Math.min(TLGAME.remaining(s.hamlet),Math.ceil(q.days/8))});
  s=order(s,'start',found);
  if(s.hamlet.plots.length||s.hamlet.stock.wood!==1000-q.wood||s.hamlet.stock.stone!==1000-q.stone)throw Error('Débit initial: '+type);
  for(let m=0;m<10&&s.hamlet.projects85.length;m++)s=step(s,{type:'month'});
  if(s.hamlet.projects85.length||s.hamlet.plots[0]?.type!==type||s.hamlet.stock.wood!==1000-q.wood||s.hamlet.stock.stone!==1000-q.stone)throw Error('Achèvement: '+type);
  return type;
})`);
eq(perType.length,typeCount);count+=perType.length*2;
// Concurrent work with a constrained workforce and unique worker shares.
run("var concur=plan(base,k,'maison');concur=plan(concur,k2,'maison');concur.hamlet.stock.wood=40;concur.hamlet.stock.stone=40;concur=order(concur,'assign',k,{delta:1});concur=order(concur,'assign',k2,{delta:1});concur=order(concur,'start',k);concur=order(concur,'start',k2);concur=step(concur,{type:'month'})");
eq(run('concur.hamlet.projects85.map(j=>j.done)'),[8,8]);eq(run('concur.hamlet.plots.length'),0);
run("concur=step(concur,{type:'month'})");eq(run('concur.hamlet.plots.length'),2);eq(run('concur.hamlet.projects85.length'),0);
run("var low=plan(base,k,'maison');low=plan(low,k2,'maison');low.hamlet.stock.wood=40;low.hamlet.stock.stone=40;low=order(low,'assign',k,{delta:2});low=order(low,'assign',k2,{delta:2});low=order(low,'priority',k2,{value:3});low=order(low,'start',k);low=order(low,'start',k2);low.hamlet.morale=20;low=step(low,{type:'month'})");
eq(run('low.hamlet.plots[0].parcelId'),run('k2'));eq(run('low.hamlet.projects85[0].done'),8);eq(run('low.hamlet.projects85[0].phase'),'active');

// TL-08.6: real household contracts, materials, skills, funding, migration.
run("var funded=plan(base,k,'maison');funded.hamlet.stock.food=16;funded=order(funded,'assign',k,{delta:1});var cashTotal=h=>h.e.money+sum8(Object.values(h.e.families).map(f=>f.cash))+sum8(projects85(h).map(j=>j.escrow));var total0=cashTotal(funded.hamlet);funded=order(funded,'start',k)");
eq(run('funded.hamlet.projects85[0].escrow'),4);eq(run('funded.hamlet.e.money'),56);eq(run('cashTotal(funded.hamlet)'),run('total0'));
run("funded=step(funded,{type:'month'})");
eq(run('funded.hamlet.projects85[0].paid'),2);eq(run('funded.hamlet.projects85[0].escrow'),2);eq(run('funded.hamlet.e.families[1].cash'),2);eq(run("skill86(funded.hamlet,'1:1','labourer')"),8);eq(run('cashTotal(funded.hamlet)'),run('total0'));
run("var frozen=order(funded,'pause',k);frozen=step(frozen,{type:'month'})");eq(run('frozen.hamlet.projects85[0].paid'),2);eq(run("skill86(frozen.hamlet,'1:1','labourer')"),8);
run("funded=step(funded,{type:'month'})");eq(run('funded.hamlet.plots[0].build86.paid'),4);eq(run('cashTotal(funded.hamlet)'),run('total0'));ok(run('funded.hamlet.plots[0].build86.quality>55'));
run("var emptyCash=plan(base,k,'maison');emptyCash=order(emptyCash,'assign',k,{delta:1});emptyCash.hamlet.e.money=0");reject("order(emptyCash,'start',k)",/Fonds insuffisants/);eq(run('emptyCash.hamlet.stock'),run('base.hamlet.stock'));
run("var training=order(base,'train',null,{id:'1:1',role:'carpenter'})");
eq(run("skill86(training.hamlet,'1:1','carpenter')"),4);eq(run('training.hamlet.e.money'),58);eq(run('training.hamlet.e.families[1].cash'),2);eq(run('TLGAME.remaining(training.hamlet)'),3);
reject("order(training,'train',null,{id:'1:1',role:'carpenter'})",/non disponible/);
run("training=plan(training,k,'maison')");reject("order(training,'recruit',k,{id:'1:1'})",/indisponible/);
run("training=step(training,{type:'month'});training=order(training,'train',null,{id:'1:1',role:'carpenter'});training=step(training,{type:'month'});training=order(training,'recruit',k,{id:'1:1'});training=order(training,'role',k,{id:'1:1',role:'carpenter'});training=order(training,'tech',k,{value:'timber'})");
eq(run("skill86(training.hamlet,'1:1','carpenter')"),8);eq(run('training.hamlet.projects85[0].days'),20);
reject("order(training,'start',k)",/Matériaux manquants/);
run("training.hamlet.e.stock.planches=10;training.hamlet.e.stock.outils=3;training=order(training,'start',k)");
eq(run('training.hamlet.e.stock.planches'),5);eq(run('training.hamlet.e.stock.outils'),2);
run("training=step(training,{type:'month'})");eq(run('training.hamlet.projects85[0].done'),9);eq(run('training.hamlet.projects85[0].crew86[0].days'),8);
run("training=step(training,{type:'month'});training=step(training,{type:'month'})");eq(run('training.hamlet.plots[0].build86.tech'),'timber');ok(run('training.hamlet.plots[0].build86.quality>=76'));eq(run('training.hamlet.plots[0].build86.resistance'),80);
run("var masonry=plan(base,k,'maison');masonry=order(masonry,'tech',k,{value:'masonry'});masonry=order(masonry,'assign',k,{delta:2});masonry.hamlet.e.stock.briques=8;masonry.hamlet.e.stock.liant=8;masonry.hamlet.e.stock.sable=8");
reject("order(masonry,'start',k)",/maçon formé/);
run("masonry.hamlet.skills86['1:1']={mason:8};masonry=order(masonry,'role',k,{id:'1:1',role:'mason'})");reject("order(masonry,'start',k)",/maître d’œuvre/);
run("masonry.hamlet.skills86['1:2']={master:8};masonry=order(masonry,'role',k,{id:'1:2',role:'master'});masonry=order(masonry,'start',k)");
eq(run('masonry.hamlet.e.stock.briques'),4);eq(run('masonry.hamlet.e.stock.liant'),4);eq(run('masonry.hamlet.e.stock.sable'),4);
run("masonry=step(masonry,{type:'month'});masonry=step(masonry,{type:'month'})");eq(run('masonry.hamlet.plots[0].build86.tech'),'masonry');ok(run('masonry.hamlet.plots[0].build86.quality>72'));
run("var privateHome=plan(base,k,'maison');privateHome.hamlet.stock.food=16;privateHome=order(privateHome,'owner',k,{value:2});privateHome=order(privateHome,'recruit',k,{id:'1:1'})");reject("order(privateHome,'start',k)",/Fonds insuffisants/);
run("privateHome.hamlet.e.families[2]={cash:40,food:0,miss:0};var privateTotal=cashTotal(privateHome.hamlet);privateHome=order(privateHome,'start',k)");
eq(run('privateHome.hamlet.e.money'),82);eq(run('privateHome.hamlet.e.families[2].cash'),14);eq(run('cashTotal(privateHome.hamlet)'),run('privateTotal'));
run("privateHome=step(privateHome,{type:'month'});privateHome=step(privateHome,{type:'month'})");eq(run('privateHome.hamlet.plots[0].build86.owner'),2);eq(run('privateHome.hamlet.e.families[1].cash'),4);eq(run('cashTotal(privateHome.hamlet)'),run('privateTotal'));reject("step(privateHome,{type:'urban04',op:'upgrade',k})",/Travaux privés/);
run("var roadOwner=plan(base,k,'chemin')");reject("order(roadOwner,'owner',k,{value:1})",/logements/);reject("order(roadOwner,'tech',k,{value:'masonry'})",/incompatible/);
run("var dupCrew=plan(base,k,'maison');dupCrew=plan(dupCrew,k2,'maison');dupCrew=order(dupCrew,'recruit',k,{id:'1:1'})");reject("order(dupCrew,'recruit',k2,{id:'1:1'})",/indisponible/);
run("dupCrew=order(dupCrew,'recruit',k2,{id:'1:2'});dupCrew.hamlet.projects85[1].crew86[0].id='1:1'");reject("TLGAME.normalize(geo,dupCrew)",/affecté deux fois/);
run("var corrupt=structuredClone(paused);corrupt.hamlet.projects85[0].escrow++");reject("TLGAME.normalize(geo,corrupt)",/Comptabilité/);
// Genuine v5-shaped project: previously paid materials, half built, no new wage balance.
run("var old5=structuredClone(mid);delete old5.hamlet.skills86;delete old5.hamlet.training86;for(const j of old5.hamlet.projects85)for(const key of ['tech','owner','crew86','escrow','initialEscrow','paid','qualityWork','legacy'])delete j[key];var old5save={...oldSave,id:'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',schemaVersion:5,state:old5};var legacy5=saveStore.normalize(old5save)");
eq(run('legacy5.schemaVersion'),6);eq(run('legacy5.state.hamlet.projects85[0].legacy'),true);eq(run('legacy5.state.hamlet.projects85[0].escrow'),0);
run("var legacyStock=structuredClone(legacy5.state.hamlet.stock);var legacyMoney=legacy5.state.hamlet.e.money;var legacyDone=step(legacy5.state,{type:'month'})");
eq(run('legacyDone.hamlet.plots[0].type'),'maison');eq(run('legacyDone.hamlet.stock.wood'),run('legacyStock.wood'));eq(run('legacyDone.hamlet.e.money'),run('legacyMoney'));
ok(run("detail86(geo,training, { ...projectAt85(mid.hamlet,k),tech:'basic'}).includes('Salaires versés')"));
run("tab8='Métiers'");ok(run("dashboard8(base).includes('Métiers du bâtiment')"));ok(run("dashboard8(base).includes('Former : Charpentier')"));ok(run("builtDetail86(privateHome.hamlet.plots[0]).includes('Ménage 2')"));
console.log(JSON.stringify({checks:count,types:typeCount,origin:run('TLGAME.coords(origin)'),saveMigration:'v4 → v6, original preserved',status:'verified canonical game code'},null,2));
if(process.env.CAPTURE86==='1'){
 // Real map renderer on a native Canvas, without claiming this is a browser screenshot.
 run(`var display=plan(state,k2,'chemin');display=plan(display,k3,'champ');display=plan(display,k4,'maison');
 display.hamlet.stock.wood=40;display.hamlet.stock.stone=40;
 display=order(display,'assign',k4,{delta:1});display=order(display,'start',k4);display=step(display,{type:'month'});
 gameCenter04=TLGAME.coords(origin);zoom8=3;gameGrid=false;prepareTerrain();var canvas85=document.createElement('canvas');canvas85.width=1400;canvas85.height=900;
 drawSettlement(canvas85,display,k4,TLGAME.reachable(geo,origin,display.hamlet.plots),'local');`);
 fs.writeFileSync('delivery086/TL-08.6-Carte-Chantiers.jpg',run('canvas85').toBuffer('image/jpeg',90));
 console.log('Native engine map capture saved.');
}
