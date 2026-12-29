const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const file=process.argv[2]||'delivery0810/Terres-Libres-TL-08.10.html';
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
eq(run('APP_VERSION'),'TL-08.10');eq(run('state.hamlet.stock'),run('base.hamlet.stock'));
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
run("var road=plan(base,k,'chemin');road=order(road,'assign',k,{delta:1});road=order(road,'start',k);road=step(road,{type:'month'});for(let i=0;i<3;i++){road=step(road,{type:'urban04',op:'upgrade',k});road=order(road,'assign',k,{delta:1});road=order(road,'start',k);road=step(road,{type:'month'})}");
eq(run('road.hamlet.plots[0].urbanLevel'),4);
reject("step(road,{type:'urban04',op:'upgrade',k})",/Niveau maximal/);
eq(run("roadVisual85(4)"),9);eq(run("maxUrban85({type:'maison'})"),10);
run("var old=structuredClone(road);old.hamlet.plots[0].urbanLevel=8;var oldSave={kind:SOLO.TYPE,schemaVersion:4,id:'0123456789abcdef0123456789abcdef',revision:7,name:'Ancien hameau',createdAt:'2026-12-28T10:00:00.000Z',updatedAt:'2026-12-28T12:00:00.000Z',world:{id:geo.id,revision:geo.revision},state:old};localStorage.setItem('tl084.solo.saves.v4',JSON.stringify({schemaVersion:4,saves:[oldSave]}));var saved=saveStore.get(oldSave.id)");
eq(run('saved.schemaVersion'),9);eq(run('saved.state.hamlet.plots[0].urbanLevel'),4);eq(run('saved.state.hamlet.stock'),run('old.hamlet.stock'));eq(run('saved.state.hamlet.plots[0].parcelId'),run('old.hamlet.plots[0].parcelId'));eq(run('saved.state.hamlet.projects85.length'),0);
const before=storage.get('tl084.solo.saves.v4');
run("saved=saveStore.act(saved.id,saved.revision,cmd('plan',k2,{building:'maison'}));saved=saveStore.act(saved.id,saved.revision,cmd('assign',k2,{delta:1}));");
eq(storage.get('tl084.solo.saves.v4'),before);ok(storage.has('tl0810.solo.saves.v9'));
eq(run('saveStore.get(saved.id).state.hamlet.projects85[0].building'),'maison');
eq(run('saveStore.get(saved.id).state.hamlet.projects85[0].workers'),1);
eq(run('JSON.parse(saveStore.exportText(saved.id)).schemaVersion'),9);
run("var imported=saveStore.importText(saveStore.exportText(saved.id));");
eq(run('imported.duplicate'),true);eq(run('imported.save.state.hamlet.projects85[0].workers'),1);
ok(run("shop8(base,k).includes('Planifier · Maison')"));ok(run("shop8(base,k).includes('data-action')"));
ok(run("detail86(geo,mid,mid.hamlet.projects85[0]).includes('50 %')"));
ok(run("detail86(geo,mid,mid.hamlet.projects85[0]).includes('Interrompre le chantier')"));
ok(run("projectsPanel85(mid).includes('En chantier')"));
ok(run("dashboard8(mid).includes('Chantiers')"));
// Exhaustively exercise all 47 currently playable build types through the
// same project pipeline in isolated copies, including woods and surveyed mines.
const typeCount=run('Object.keys(TLGAME.BUILD).filter(t=>!MON87[t]).length');
const perType=run(`Object.keys(TLGAME.BUILD).filter(t=>!MON87[t]).map(type=>{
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
run("privateHome=step(privateHome,{type:'month'});privateHome=step(privateHome,{type:'month'})");eq(run('privateHome.hamlet.plots[0].build86.owner'),2);eq(run('privateHome.hamlet.e.families[1].cash'),4);eq(run('cashTotal(privateHome.hamlet)'),run('privateTotal'));run("var privateUpgrade=step(privateHome,{type:'urban04',op:'upgrade',k})");eq(run('privateUpgrade.hamlet.projects85[0].owner'),2);
run("var roadOwner=plan(base,k,'chemin')");reject("order(roadOwner,'owner',k,{value:1})",/logements/);reject("order(roadOwner,'tech',k,{value:'masonry'})",/incompatible/);
run("var dupCrew=plan(base,k,'maison');dupCrew=plan(dupCrew,k2,'maison');dupCrew=order(dupCrew,'recruit',k,{id:'1:1'})");reject("order(dupCrew,'recruit',k2,{id:'1:1'})",/indisponible/);
run("dupCrew=order(dupCrew,'recruit',k2,{id:'1:2'});dupCrew.hamlet.projects85[1].crew86[0].id='1:1'");reject("TLGAME.normalize(geo,dupCrew)",/affecté deux fois/);
run("var corrupt=structuredClone(paused);corrupt.hamlet.projects85[0].escrow++");reject("TLGAME.normalize(geo,corrupt)",/Comptabilité/);
// Genuine v5-shaped project: previously paid materials, half built, no new wage balance.
run("var old5=structuredClone(mid);delete old5.hamlet.skills86;delete old5.hamlet.training86;for(const j of old5.hamlet.projects85)for(const key of ['tech','owner','crew86','escrow','initialEscrow','paid','qualityWork','legacy'])delete j[key];var old5save={...oldSave,id:'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',schemaVersion:5,state:old5};var legacy5=saveStore.normalize(old5save)");
eq(run('legacy5.schemaVersion'),9);eq(run('legacy5.state.hamlet.projects85[0].legacy'),true);eq(run('legacy5.state.hamlet.projects85[0].escrow'),0);
run("var legacyStock=structuredClone(legacy5.state.hamlet.stock);var legacyMoney=legacy5.state.hamlet.e.money;var legacyDone=step(legacy5.state,{type:'month'})");
eq(run('legacyDone.hamlet.plots[0].type'),'maison');eq(run('legacyDone.hamlet.stock.wood'),run('legacyStock.wood'));eq(run('legacyDone.hamlet.e.money'),run('legacyMoney'));
ok(run("detail86(geo,training, { ...projectAt85(mid.hamlet,k),tech:'basic'}).includes('Salaires versés')"));
run("tab8='Métiers'");ok(run("dashboard8(base).includes('Métiers du bâtiment')"));ok(run("dashboard8(base).includes('Former : Charpentier')"));ok(run("builtDetail86(privateHome.hamlet.plots[0]).includes('Ménage 2')"));
// TL-08.7: alterations share original project engine and preserve work in progress.
run("var rich=structuredClone(base);rich.hamlet.stock.wood=1000;rich.hamlet.stock.stone=1000;rich.hamlet.stock.food=78;rich.hamlet.e.money=10000;rich.hamlet.e.stock.liant=100;var completeJob=(s,k)=>{s=order(s,'assign',k,{delta:Math.min(2,TLGAME.remaining(s.hamlet))});s=order(s,'start',k);for(let n=0;n<12&&projectAt85(s.hamlet,k);n++)s=step(s,{type:'month'});if(projectAt85(s.hamlet,k))throw Error('Chantier non achevé');return s};var house87=completeJob(plan(rich,k,'maison'),k);var upgrade87=step(house87,{type:'urban04',op:'upgrade',k})");
eq(run('lev04(upgrade87.hamlet.plots[0])'),1);eq(run('TLGAME.beds(upgrade87.hamlet)'),12);eq(run('upgrade87.hamlet.stock'),run('house87.hamlet.stock'));eq(run('upgrade87.hamlet.projects85[0].work87.kind'),'urban');
reject("step(upgrade87,{type:'urban04',op:'upgrade',k})",/autre chantier/);
run("upgrade87=order(upgrade87,'assign',k,{delta:1});upgrade87=order(upgrade87,'start',k)");
eq(run('lev04(upgrade87.hamlet.plots[0])'),1);eq(run('house87.hamlet.stock.wood-upgrade87.hamlet.stock.wood'),5);
run("upgrade87=step(upgrade87,{type:'month'})");eq(run('lev04(upgrade87.hamlet.plots[0])'),1);ok(run('upgrade87.hamlet.projects85[0].done>0'));
run("upgrade87=step(upgrade87,{type:'month'})");eq(run('lev04(upgrade87.hamlet.plots[0])'),2);eq(run('TLGAME.beds(upgrade87.hamlet)'),16);eq(run('upgrade87.hamlet.projects85.length'),0);
run("var aged=structuredClone(upgrade87);aged.hamlet.plots[0].life87.condition=450;aged.hamlet.plots[0].life87.policy='none';var oldCondition=condition87(aged.hamlet.plots[0]);aged=step(aged,{type:'month'})");
ok(run('condition87(aged.hamlet.plots[0])<oldCondition'));ok(run('usableBeds87(aged.hamlet)<TLGAME.beds(aged.hamlet)'));
run("var restoration=step(aged,{type:'life87',op:'plan',kind:'life',work:'restore',k});restoration=completeJob(restoration,k)");
eq(run('condition87(restoration.hamlet.plots[0])'),1000);eq(run('lev04(restoration.hamlet.plots[0])'),2);
run("var protection=step(restoration,{type:'life87',op:'protect',k})");reject("step(protection,{type:'life87',op:'plan',kind:'life',work:'demolish',k})",/protégé/);
run("var abandoned=step(restoration,{type:'life87',op:'abandon',k})");eq(run('abandoned.hamlet.plots.length'),1);eq(run('TLGAME.beds(abandoned.hamlet)'),8);eq(run('abandoned.hamlet.plots[0].life87.abandoned'),true);
run("abandoned=step(abandoned,{type:'life87',op:'reopen',k})");eq(run('TLGAME.beds(abandoned.hamlet)'),16);
run("var demo=step(restoration,{type:'life87',op:'plan',kind:'life',work:'demolish',k});var stoneBefore=demo.hamlet.stock.stone,woodBefore=demo.hamlet.stock.wood;demo=order(demo,'assign',k,{delta:1});demo=order(demo,'start',k)");
eq(run('demo.hamlet.plots.length'),1);
run("for(let i=0;i<8&&projectAt85(demo.hamlet,k);i++)demo=step(demo,{type:'month'})");eq(run('demo.hamlet.plots.length'),0);ok(run('demo.hamlet.stock.wood>woodBefore'));ok(run('demo.hamlet.stock.stone>stoneBefore'));eq(run('TLGAME.beds(demo.hamlet)'),8);
run("var maintenance=structuredClone(aged);maintenance.hamlet.month=Math.ceil(maintenance.hamlet.month/3)*3;maintenance.hamlet.stock.food=60;maintenance.hamlet.plots[0].life87.policy='intensive';var beforeWear=condition87(maintenance.hamlet.plots[0]),mw=maintenance.hamlet.stock.wood;maintenance=step(maintenance,{type:'month'})");
ok(run('condition87(maintenance.hamlet.plots[0])>beforeWear'));eq(run('maintenance.hamlet.stock.wood'),run('mw-1'));ok(run('maintenance.hamlet.e.logs.some(x=>x.includes("Entretien :"))'));
run("var field87=completeJob(plan(rich,k,'champ'),k)");reject("step(field87,{type:'eco',op:'upgrade',k})",/sites agricoles/);
run("var irrig=step(field87,{type:'eco',op:'drain',k});irrig=completeJob(irrig,k)");eq(run('irrig.hamlet.plots[0].irrigated'),true);
run("var industrial=completeJob(plan(rich,k,'prod.quarry'),k);industrial=step(industrial,{type:'eco',op:'upgrade',k});industrial=completeJob(industrial,k)");eq(run('industrial.hamlet.plots[0].level'),2);
run("var cross=completeJob(plan(rich,k,'chemin'),k);var far2=TLGAME.adjacent(k).find(n=>n!==origin&&!adj.includes(n)&&!geo.inspect(n).water);cross=completeJob(plan(cross,far2,'maison'),far2)");reject("step(cross,{type:'life87',op:'plan',kind:'life',work:'demolish',k})",/isoleraient/);
run("var conversion=structuredClone(rich);conversion.hamlet.plots=[site8({type:'chemin',parcelId:k,lastWorked:-1,urbanLevel:3}),site8({type:'maison',parcelId:far2,lastWorked:-1,urbanLevel:3,family04:'artisan'})];conversion=TLGAME.normalize(geo,conversion);conversion=step(conversion,{type:'urban04',op:'trade',k:far2,value:'boulangerie'})");
eq(run('activeTrade84(conversion.hamlet.plots[1])'),null);run("conversion=completeJob(conversion,far2)");eq(run('conversion.hamlet.plots[1].activity04'),'boulangerie');
run("var old6=structuredClone(mid);delete old6.hamlet.plots[0]?.life87;var old6save={...oldSave,id:'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',schemaVersion:6,state:old6};var migrated6=saveStore.normalize(old6save)");eq(run('migrated6.schemaVersion'),9);eq(run('migrated6.state.hamlet.projects85[0].escrow'),run('mid.hamlet.projects85[0].escrow'));
// Monuments use their original one-cell meshes and actual port connectivity, not icon placeholders.
run("var M=structuredClone(rich);M.hamlet.stock.food=78;M.hamlet.skills86={'1:1':{mason:24},'1:2':{master:24},'2:1':{mason:24},'2:2':{master:24}};var atxy=(x,y)=>TL06.idx(x,y);var o=TLGAME.coords(origin),roadK=atxy(o.x+1,o.y),westK=atxy(o.x+1,o.y-1),naveK=atxy(o.x+1,o.y-2),crossK=atxy(o.x+1,o.y-3),choirK=atxy(o.x+1,o.y-4),wingK=atxy(o.x+2,o.y-3);var civicK=atxy(o.x+2,o.y),civicWing=atxy(o.x+3,o.y);M=completeJob(plan(M,roadK,'chemin'),roadK);var monPlan=(s,k,type,group,dir)=>step(s,cmd('plan',k,{building:type,group,dir}));var monFinish=(s,k)=>{s=order(s,'recruit',k,{id:'1:1'});s=order(s,'role',k,{id:'1:1',role:'mason'});s=order(s,'recruit',k,{id:'1:2'});s=order(s,'role',k,{id:'1:2',role:'master'});s=order(s,'start',k);for(let i=0;i<12&&projectAt85(s.hamlet,k);i++){s.hamlet.stock.food=78;s=step(s,{type:'month'})}if(projectAt85(s.hamlet,k))throw Error('Monument bloqué');return s};M=monPlan(M,westK,'church.west',westK,0)");
eq(run('M.hamlet.plots.length'),1);reject("order(M,'start',westK)",/Affectez/);
run("M=monFinish(M,westK)");eq(run('M.hamlet.plots.find(p=>p.parcelId===westK).mon87.group'),run('westK'));reject("monPlan(M,naveK,'church.nave',westK,1)",/raccord|isol/i);
run("M=monFinish(monPlan(M,naveK,'church.nave',westK,0),naveK);M=monFinish(monPlan(M,crossK,'church.crossing',westK,0),crossK);M=monFinish(monPlan(M,choirK,'church.choir',westK,0),choirK);M=monFinish(monPlan(M,wingK,'church.transept',westK,1),wingK)");
eq(run('M.hamlet.plots.filter(p=>p.mon87?.group===westK).length'),5);
reject("step(M,{type:'life87',op:'plan',kind:'life',work:'demolish',k:naveK})",/isol/i);
run("M=monFinish(monPlan(M,civicK,'civic.hall',civicK,1),civicK);M=monFinish(monPlan(M,civicWing,'civic.wing',civicK,1),civicWing)");
eq(run('M.hamlet.plots.filter(p=>p.mon87?.group===civicK).length'),2);
run("var enrich=step(M,{type:'life87',op:'plan',kind:'monument',work:'monLevel',k:civicK})");eq(run('enrich.hamlet.plots.find(p=>p.parcelId===civicK).mon87.level'),1);
run("enrich=completeJob(enrich,civicK)");eq(run('enrich.hamlet.plots.find(p=>p.parcelId===civicK).mon87.level'),2);
ok(run("monumentShop87(M,atxy(o.x+3,o.y+1)).includes('Monuments modulaires')"));ok(run("patrimony87(M,M.hamlet.plots.find(p=>p.parcelId===westK)).includes('Ensemble monumental')"));
// TL-08.8: original historical models and compound footprints.
const roster=run("Object.keys(BIG88).map(t=>[t, BIG88[t].name,offsets88(t).length])");
console.log('Restored catalogue:',JSON.stringify(roster));
for (const [t,name,area] of roster){
 ok(area>=1,name);for(let d=0;d<4;d++){
  const shape=run(`offsets88(${JSON.stringify(t)},${d})`);
  eq(shape.length,area,name+' rotated size');ok(shape.some(q=>q[0]===0&&q[1]===0),name+' anchor');eq(new Set(shape.map(String)).size,area,name+' duplicate');
 }
}
run(`var putPlot88=(s,type,x,y,extra={})=>s.hamlet.plots.push({...site8({type,parcelId:atxy(x,y),lastWorked:-1,...extra}),...(extra.mon87?{mon87:extra.mon87}:{})});
var town88=(type,dir=0)=>{
 let a=offsets88(type,dir),minX=Math.min(...a.map(q=>q[0])),maxX=Math.max(...a.map(q=>q[0])),minY=Math.min(...a.map(q=>q[1])),maxY=Math.max(...a.map(q=>q[1]));
 let found;for(let y=30;y<290&&!found;y+=3)for(let x=30;x<290&&!found;x+=3){
  if(!TL06.inside(x+minX-3,y+minY-3)||!TL06.inside(x+maxX+3,y+maxY+3))continue;
  let ok=true;for(let b=y+minY-2;b<=y+maxY+3&&ok;b++)for(let u=x+minX-3;u<=x+maxX+3;u++)if(geo.inspect(atxy(u,b))?.water){ok=false;break}
  if(ok)found={x,y};
 }
 if(!found)throw Error('No dry landscape');
 let {x,y}=found,key=atxy(x,y),south=y+maxY+1,start=atxy(x+minX-2,south),s=TLGAME.start(geo,start,data);
 s.hamlet.stock.food=78;s.hamlet.stock.wood=10000;s.hamlet.stock.stone=10000;s.hamlet.e.stock.liant=1000;s.hamlet.e.money=100000;s.hamlet.skills86={'1:1':{mason:24},'1:2':{master:24},'2:1':{mason:24},'2:2':{master:24}};
 for(let u=x+minX-1;u<=x+maxX+1;u++)putPlot88(s,'chemin',u,south,{urbanLevel:3,width04:'wide'});
 // Dense housing: continuous front-facing houses on the opposite street frontage.
 for(let u=x+minX-1;u<=x+maxX+1;u++)putPlot88(s,'maison',u,south+1,{urbanLevel:5,family04:u%3===0?'bourgeois':'artisan',street04:atxy(u,south)});
 return {s:TLGAME.normalize(geo,s),key,x,y,south,minX,maxX,minY,maxY};
};
var cases88=Object.keys(BIG88).map(type=>{let b=town88(type),s=monPlan(b.s,b.key,type,b.key,0),j=projectAt85(s.hamlet,b.key);return {type,area:area88(j),b,j,s}});
`);
for(const [t,name,n] of roster){
 let r=run(`cases88.find(q=>q.type===${JSON.stringify(t)})`);
 eq(r.area,n,name);eq(r.s.hamlet.projects85.length,1,name);eq(r.s.hamlet.plots.length,r.b.s.hamlet.plots.length,name);
}
run(`var L=cases88.find(q=>q.type==='legacy.3'),before88=L.b.s,planned88=L.s,main88=L.b.key,secondary88=cells88(L.j).find(k=>k!==main88);var same88=TLGAME.normalize(geo,structuredClone(planned88));`);
ok(run('secondary88!==undefined'));eq(run('projectAt85(same88.hamlet,secondary88).parcelId'),run('main88'));eq(run('same88.hamlet.projects85[0].mon87'),run('planned88.hamlet.projects85[0].mon87'));
reject("plan(planned88,secondary88,'maison')",/réserve|occupée|projet/i);
run(`var finish88=(s,k)=>{s=order(s,'recruit',k,{id:'1:1'});s=order(s,'role',k,{id:'1:1',role:'mason'});s=order(s,'recruit',k,{id:'1:2'});s=order(s,'role',k,{id:'1:2',role:'master'});s=order(s,'start',k);for(let j=0;j<180&&projectAt85(s.hamlet,k);j++){s.hamlet.stock.food=78;s=step(s,{type:'month'})}if(projectAt85(s.hamlet,k))throw Error('Monument bloqué');return s};var built88=finish88(planned88,main88);`);
eq(run('built88.hamlet.plots.length'),run('before88.hamlet.plots.length+1'));eq(run('atPlot88(built88.hamlet,secondary88).parcelId'),run('main88'));ok(run('!projectAt85(built88.hamlet,secondary88)'));
reject("plan(built88,secondary88,'maison')",/occupée/i);
reject("step(built88,{type:'gather',parcelId:secondary88,resource:'stone'})",/activité du bâtiment/);
run(`var forged88=structuredClone(built88);forged88.hamlet.plots.push(site8({type:'maison',parcelId:secondary88,lastWorked:-1}));`);
reject("TLGAME.normalize(geo,forged88)",/occupée|doublon/i);
reject("step(built88,{type:'life87',op:'plan',kind:'monument',work:'monTurn',k:main88})",/avant les travaux/);
ok(run('occupied04(built88).size>built88.hamlet.plots.length+1'));
run(`var castle88=cases88.find(q=>q.type==='plan.castle.compact');var cb88=finish88(castle88.s,castle88.b.key);var abbey88=cases88.find(q=>q.type==='plan.abbey.roman');var ab88=finish88(abbey88.s,abbey88.b.key);`);
eq(run('cb88.hamlet.plots.filter(p=>p.type==="plan.castle.compact").length'),1);eq(run('ab88.hamlet.plots.filter(p=>p.type==="plan.abbey.roman").length'),1);
run(`var old7state=structuredClone(M);var old7save={...oldSave,id:'cccccccccccccccccccccccccccccccc',schemaVersion:7,state:old7state};var migrated7=saveStore.normalize(old7save)`);
eq(run('migrated7.schemaVersion'),9);eq(run('migrated7.state.hamlet.plots.map(p=>p.mon87)'),run('old7state.hamlet.plots.map(p=>p.mon87)'));
// Coastal site with clear seaward water and a real street on the inland edge.
run(`var coast88=(()=>{for(let k=0;k<geo.total;k++){let a=geo.inspect(k);if(!a.coast||a.water)continue;
 for(let dir=0;dir<4;dir++){let sea=next88(k,(4+2*dir)%8),back=next88(k,(2*dir)%8),home=back>=0?next88(back,(2*dir)%8):-1,sea2=sea>=0?next88(sea,(4+2*dir)%8):-1;
 if(home<0||geo.inspect(sea)?.terrain!=='Mer'||geo.inspect(sea2)?.terrain!=='Mer'||geo.inspect(back)?.water||geo.inspect(home)?.water)continue;
 try{let s=TLGAME.start(geo,home,data);s.hamlet.stock.food=78;s.hamlet.stock.wood=10000;s.hamlet.stock.stone=10000;s.hamlet.e.stock.liant=1000;s.hamlet.e.money=100000;s.hamlet.skills86={'1:1':{mason:24},'1:2':{master:24},'2:1':{mason:24},'2:2':{master:24}};let p=TLGAME.coords(back);putPlot88(s,'chemin',p.x,p.y,{urbanLevel:3});s=TLGAME.normalize(geo,s);return {s,k,sea,sea2,back,home,dir}}catch{}
 }}throw Error('No coastal site')})();var Q=coast88;var quay88=monPlan(Q.s,Q.k,'port.quay.stone',Q.k,Q.dir);`);
eq(run('quay88.hamlet.plots.length'),1);reject("monPlan(Q.s,Q.k,'port.quay.stone',Q.k,(Q.dir+2)%4)",/eau|desserte/);
reject("monPlan(Q.s,Q.sea,'port.jetty.straight',Q.sea,Q.dir)",/sans raccord/);
run(`quay88=finish88(quay88,Q.k);var jet88=monPlan(quay88,Q.sea,'port.jetty.straight',Q.sea,Q.dir);`);
eq(run('projectAt85(jet88.hamlet,Q.sea).building'),'port.jetty.straight');reject("plan(jet88,Q.sea,'maison')",/terrain|occupée|projet/i);
run(`jet88=finish88(jet88,Q.sea);var head88=finish88(monPlan(jet88,Q.sea2,'port.jetty.head',Q.sea2,Q.dir),Q.sea2);var upgradePort88=step(head88,{type:'life87',op:'plan',kind:'monument',work:'monLevel',k:Q.sea});upgradePort88=finish88(upgradePort88,Q.sea);`);
eq(run('atPlot88(upgradePort88.hamlet,Q.sea).mon87.level'),2);ok(run('geo.inspect(Q.sea).water'));ok(run('!TLGAME.reachable(geo,Q.home,upgradePort88.hamlet.plots).has(Q.sea)'));
reject("step(upgradePort88,{type:'life87',op:'plan',kind:'life',work:'demolish',k:Q.k})",/Jetée|desserte|isoleraient/i);
ok(run("portShop88(Q.s,Q.sea).includes('Jetée droite')"));
run(`var north88=town88('legacy.5'), a88=north88.key;var fort88=monPlan(north88.s,a88,'fort.gate',a88,0);fort88=finish88(fort88,a88);var fEast88=next88(a88,2);fort88=finish88(monPlan(fort88,fEast88,'fort.wall',a88,0),fEast88);var fTower88=next88(fEast88,2);fort88=finish88(monPlan(fort88,fTower88,'fort.square',a88,0),fTower88)`);
eq(run('fort88.hamlet.plots.filter(p=>p.mon87?.group===a88).length'),3);
console.log(JSON.stringify({checks:count,types:Object.keys(run('TLGAME.BUILD')).length,historical:roster.length,status:'verified canonical game code'},null,2));
// Canonical city regression and visual witness: loaded after verify.cjs.
run(`var fixture89=()=>{
 const road=(extra={})=>({kind:'road',level:6,width:'normal',template:'auto',rotation:0,mask:null,streets:[],arms:{},frontages:{},...extra});
 const house=(extra={})=>({kind:'home',level:6,family:'artisan',activity:'none',modules:[],...extra});
 const make=()=>Array.from({length:49},()=>({kind:'empty'})),a=make(),put=(x,y,c)=>a[y*7+x]=c,inspect=a=>A8.inspectFabric89(a,7,7,{x:100,y:100});
 for(let x=1;x<=5;x++)put(x,3,road());
 for(let y=1;y<=5;y++)put(3,y,road());
 put(2,2,house());put(4,4,house());put(2,4,house());
 const junction=inspect(a)[24];
 const rural=make();rural[23]=road();rural[24]=road({frontages:{0:house({family:'rural',level:4})}});rural[25]=road();rural[17]={kind:'agri',type:'agri.farm',variant:'mixed',level:1};const lane=inspect(rural)[24];
 const b=make();b[23]=road();b[24]=road();b[25]={kind:'place',level:1,surfacePolicy:'paved'};const square=inspect(b)[24];b[24].surfacePolicy='earth';const manual=inspect(b)[24];
 const c=make();c[22]=road();c[23]=road();c[24]=road();c[29]=house({level:6});c[30]=house({level:6});c[31]=house({level:6});let row=inspect(c);
 return {junction,lane,square,manual,row:[row[29],row[30],row[31]]}
};var F89=fixture89()`);
eq(run('F89.junction.links'),[0,2,4,6]);ok(run('F89.junction.full'),'urban crossing continuous');
eq(run('F89.lane.full'),false);eq(run('F89.lane.edges.length'),0);eq(run('F89.lane.material'),'paved');
eq(run('F89.square.full'),true);eq(run('F89.manual.material'),'earth');eq(run('F89.manual.full'),false);
for(let i=0;i<3;i++){ok(run('F89.row['+i+'].buildings.every(q=>q.rect.r>=q.rect.l&&q.rect.b>=q.rect.t)'));eq(run('F89.row['+i+'].front.dir'),0)}
eq(run('F89.row[1].party'),[2,6]);
ok(run('Math.min(...F89.row[0].buildings.filter(q=>q.main).map(q=>q.rect.l))>=160'));
ok(run('Math.max(...F89.row[0].buildings.filter(q=>q.main).map(q=>q.rect.r))>319'));
ok(run('Math.min(...F89.row[1].buildings.filter(q=>q.main).map(q=>q.rect.l))<321'));
run(`var demo89=(()=>{
 const dry=(x,y)=>{for(let v=y-4;v<=y+5;v++)for(let u=x-6;u<=x+5;u++)if(!TL06.inside(u,v)||geo.inspect(atxy(u,v))?.water)return false;return true};
 let X,Y;for(let y=45;y<270&&!X;y+=4)for(let x=45;x<270&&!X;x+=4)if(dry(x,y)){try{TLGAME.site(geo,atxy(x-5,y));X=x;Y=y}catch{}}
 if(!X)throw Error('No dry town site');
 const k=(x,y)=>atxy(X+x,Y+y),s=TLGAME.start(geo,k(-5,0),data),used=new Set([k(-5,0),k(0,-2),k(1,-2),k(0,-1),k(1,-1)]);
 s.hamlet.stock.food=78;s.hamlet.stock.wood=10000;s.hamlet.stock.stone=10000;s.hamlet.e.stock.liant=1000;s.hamlet.e.money=100000;s.hamlet.skills86={'1:1':{mason:24},'1:2':{master:24},'2:1':{mason:24},'2:2':{master:24}};
 const add=(t,x,y,extra={})=>{if(used.has(k(x,y)))return;used.add(k(x,y));putPlot88(s,t,X+x,Y+y,extra)};
 for(let x=-4;x<=4;x++)add(x===0||x===1?'place':'chemin',x,0,x===0||x===1?{surface04:'paved'}:{urbanLevel:3,width04:'normal'});
 for(let y=-3;y<=3;y++)for(let x of [-2,3])add('chemin',x,y,{urbanLevel:y===0?3:2,width04:'normal'});
 for(let x=-2;x<=4;x++)add('chemin',x,3,{urbanLevel:2,width04:'narrow'});
 // Attached urban houses, workshops, townhouses and a few arcades. Some
 // streets have integrated frontages; the rest retain separate real plots.
 for(let y of [-1,1])for(let x=-4;x<=4;x++){
  if(used.has(k(x,y)))continue;
  const plaza=x===0||x===1,integrated=[-4,-3,-1,2,4].includes(x);
  add('maison',x,y,{urbanLevel:5+((x+8+y*2)%4),family04:plaza?'bourgeois':'artisan',...(plaza?{modules04:['arcade']}:{}),...(integrated?{street04:k(x,0)}:{}),...((x===2&&y===1)?{activity04:'boulangerie',age:0,status:'En attente'}:{})});
 }
 for(let y of [-3,-2,2,4])for(let x of [-3,-1,0,1,2,4])if(!used.has(k(x,y)))add('maison',x,y,{urbanLevel:y===4?3:5+((x+8)%3),family04:y===4?'populaire':x%3===0?'bourgeois':'artisan',...(y===2&&x===2?{modules04:['annex']}:{} )});
 // Deliberate rural transition: no automatic paving of production ground.
 add('chemin',-4,2,{urbanLevel:1,width04:'narrow'});add('maison',-5,2,{urbanLevel:2,family04:'rural'});add('agri.garden',-5,3);add('champ',-5,4);add('champ',-4,4);
 let t=TLGAME.normalize(geo,s);t=finish88(monPlan(t,k(0,-1),'legacy.8',k(0,-1),0),k(0,-1));
 return {s:t,X,Y,key:k(0,-1),square:k(0,0),cross:k(-2,0),farm:k(-5,3),house:k(0,1)};
})();var city89=demo89.s`);
eq(run('city89.hamlet.plots.filter(p=>p.type==="legacy.8").length'),1);
ok(run('TLGAME.beds(city89.hamlet)>100'));
ok(run('fabricDetail89(city89,atPlot88(city89.hamlet,demo89.cross)).includes("Insertion urbaine")'));
ok(run('fabricDetail89(city89,atPlot88(city89.hamlet,demo89.house)).includes("Insertion urbaine")'));
run(`var urbanDistrict89=(s,k)=>{let {x,y}=TLGAME.coords(k),d=district04(s,{sx:x,sy:y,ex:x+1,ey:y+1});return A8.inspectFabric89(d.cells,d.w,d.h,{x:d.left,y:d.top})[(y-d.top)*d.w+x-d.left]};var before89=JSON.stringify(city89);var cross89=urbanDistrict89(city89,demo89.cross);var rural89=urbanDistrict89(city89,demo89.farm);`);
ok(run('cross89.full'));eq(run('rural89.surface.material'),'cultivated');eq(run('JSON.stringify(city89)'),run('before89'),'renderer read only');
ok(run('JSON.stringify(TLGAME.normalize(geo,city89))===JSON.stringify(city89)'));
run(`var fixture810=()=>{
 const road=(extra={})=>({kind:'road',level:6,width:'alley',trace810:'organic',template:'auto',rotation:0,mask:null,streets:[],arms:{},frontages:{},...extra});
 const house=(extra={})=>({kind:'home',level:6,family:'artisan',activity:'none',modules:[],...extra});
 const make=(w,h)=>Array.from({length:w*h},()=>({kind:'empty'})),inspect=(c,w,h,x=100,y=100)=>A8.inspectFabric89(c,w,h,{x,y});
 const a=make(9,7);
 for(let x=1;x<8;x++)a[3*9+x]=road();
 const left=inspect(a,9,7)[3*9+3],right=inspect(a,9,7)[3*9+4];
 const crop=[];for(let y=0;y<7;y++)for(let x=1;x<8;x++)crop.push(a[y*9+x]);
 const cropRight=inspect(crop,7,7,101,100)[3*7+3];
 const junction=structuredClone(a);junction[2*9+4]=road();junction[4*9+4]=road();
 const j=inspect(junction,9,7)[3*9+4],jleft=inspect(junction,9,7)[3*9+3];
 const b=make(7,9);for(let y=1;y<8;y++)b[y*7+3]=road();
 const v=inspect(b,7,9)[3*7+3],v2=inspect(b,7,9)[4*7+3];
 const c=structuredClone(a);c[3*9+4]=road({trace810:'straight'});const flat=inspect(c,9,7)[3*9+4],prior=inspect(c,9,7)[3*9+3];
 return {left,right,cropRight,j,jleft,v,v2,flat,prior}
};var F810=fixture810()`);
eq(run('F810.left.width'),2);eq(run('F810.left.trace'),'ew');
eq(run('F810.left.paths[0].at(-1)'),run('F810.right.paths[0][0]'),'shared EW endpoint');
eq(run('F810.v.paths[0].at(-1)'),run('F810.v2.paths[0][0]'),'shared NS endpoint');
eq(run('F810.v.trace'),'ns');
ok(run('F810.left.paths[0].some(q=>Math.abs(q[1]-560)>1)'),'non-straight curve');
ok(run('F810.left.paths[0].every(q=>Math.abs(q[1]-560)<=13.000001&&Math.abs(q[2]-12.8)<.001)'),'bounded 2 m lane');
ok(run('F810.right.paths[0].every((q,i)=>Math.abs(q[0]-(F810.cropRight.paths[0][i][0]+160))<.000001&&Math.abs(q[1]-F810.cropRight.paths[0][i][1])<.000001)'),'viewport invariant');
eq(run('F810.j.trace'),null);eq(run('F810.j.links'),[0,2,4,6]);eq(run('F810.jleft.paths[0].at(-1)[1]'),560);
eq(run('F810.flat.trace'),null);eq(run('F810.prior.paths[0].at(-1)[1]'),560);
ok(run('F810.flat.paths[0].every(q=>Math.abs(q[1]-560)<.00001)'));
run(`var mini810=(()=>{
 const X=demo89.X,Y=demo89.Y,k=(x,y)=>atxy(X+x,Y+y),s=TLGAME.start(geo,k(-2,0),data);
 s.hamlet.stock.food=78;s.hamlet.stock.wood=10000;s.hamlet.stock.stone=10000;s.hamlet.e.stock.liant=1000;s.hamlet.e.money=100000;
 s.hamlet.skills86={'1:1':{mason:24},'1:2':{master:24},'2:1':{mason:24},'2:2':{master:24}};
 for(let x=-1;x<=3;x++)putPlot88(s,'chemin',X+x,Y,{urbanLevel:3,width04:'narrow'});
 // Two dense facing rows and unoccupied rear access, without phantom occupancy.
 for(let x=0;x<=2;x++)for(let v of [-1,1])putPlot88(s,'maison',X+x,Y+v,{urbanLevel:6,family04:'artisan',street04:k(x,0)});
 return {s:TLGAME.normalize(geo,s),X,Y,k:k(1,0),houses:[k(1,-1),k(1,1),k(0,-1),k(0,1),k(2,-1),k(2,1)]}
})();var M810=mini810.s,road810=mini810.k,op810=(s,k,op,value)=>step(s,{type:'urban04',op,k,value}),
get810=(s,k)=>atPlot88(s.hamlet,k),portal810=(s,k)=>{let {x,y}=TLGAME.coords(k),d=district04(s,{sx:x,sy:y,ex:x+1,ey:y+1});return A8.inspectPassage810(d.cells,d.w,d.h,{x:d.left,y:d.top},x,y)},
portalK810=mini810.houses.find(k=>portal810(M810,k));`);
ok(run('portalK810!==undefined'),'real portal candidate');
run(`var N810=op810(M810,road810,'width','alley')`);
eq(run('width04(get810(N810,road810))'),'narrow');
eq(run("projectAt85(N810.hamlet,road810).work87.value"),'alley');
run(`N810=completeJob(N810,road810);var T810=op810(N810,road810,'trace','organic')`);
eq(run('width04(get810(T810,road810))'),'alley');eq(run('trace810(get810(T810,road810))'),'straight');
run(`T810=completeJob(T810,road810)`);
eq(run('trace810(get810(T810,road810))'),'organic');eq(run('TLGAME.beds(T810.hamlet)'),run('TLGAME.beds(M810.hamlet)'));
eq(run('Object.keys(TLGAME.BUILD).length'),127);eq(run('maxUrban85(get810(T810,road810))'),4);
ok(run('urbanDistrict89(T810,road810).trace==="ew"'));eq(run('urbanDistrict89(T810,road810).width'),2);
reject("op810(T810,road810,'trace','broken')",/Tracé indisponible/);
reject("op810(T810,road810,'passage','covered')",/Passage indisponible/);
run(`var pk810=mini810.houses.find(k=>portal810(T810,k)),P810=op810(T810,pk810,'passage','covered')`);
eq(run('passage810(get810(P810,pk810))'),'auto');eq(run("projectAt85(P810.hamlet,pk810).work87.op"),'passage');
run(`P810=completeJob(P810,pk810)`);
eq(run('passage810(get810(P810,pk810))'),'covered');ok(run('portal810(P810,pk810).width>1.8'));
eq(run('TLGAME.beds(P810.hamlet)'),run('TLGAME.beds(T810.hamlet)'));
reject("op810(P810,pk810,'frontage',null)",/passage couvert|Passage couvert/);
reject("op810(P810,pk810,'trade','boulangerie')",/passage couvert|Passage couvert/);
run(`var C810=op810(P810,pk810,'passage','closed');C810=completeJob(C810,pk810)`);
eq(run('passage810(get810(C810,pk810))'),'closed');eq(run('portal810(C810,pk810)'),null);
ok(run('op810(C810,pk810,"frontage",null).hamlet.projects85.length===1'));
run(`var raw810={...oldSave,id:'edcba9876543210fedcba9876543210f',schemaVersion:8,state:M810};var migrated810=saveStore.normalize(raw810);`);
eq(run('migrated810.schemaVersion'),9);eq(run('migrated810.state.hamlet.plots'),run('M810.hamlet.plots'));
run(`var oldV8=JSON.stringify({schemaVersion:8,saves:[raw810]});localStorage.setItem('tl088.solo.saves.v8',oldV8);var s810={...raw810,schemaVersion:9,state:P810,id:'bcdef9876543210fedcba9876543210a'};var rr810=saveStore.importText(JSON.stringify(s810)).save;var back810=saveStore.get(rr810.id);`);
eq(run('back810.schemaVersion'),9);eq(run('trace810(get810(back810.state,road810))'),'organic');eq(run('passage810(get810(back810.state,pk810))'),'covered');eq(run("localStorage.getItem('tl088.solo.saves.v8')"),run('oldV8'));
run(`var impossible810=structuredClone(P810);get810(impossible810,pk810).street04=undefined;`);
reject('TLGAME.normalize(geo,impossible810)',/passage couvert|Passage couvert/);
// Visual witness of an irregular district: keep the civic square from TL-08.9,
// use organic minor streets + integrated houses wherever the engine permits.
run(`var city810=structuredClone(city89),xx=demo89.X,yy=demo89.Y;
var at810=(x,y)=>atxy(xx+x,yy+y);
for(const p of city810.hamlet.plots.filter(p=>p.type==='chemin')){
 const a=TLGAME.coords(p.parcelId),x=a.x-xx,y=a.y-yy;
 if((x===-2||x===3)&&y!==0||y===3&&x!==-2&&x!==3){
  let candidate=structuredClone(city810),q=get810(candidate,p.parcelId);q.width04='alley';q.trace810='organic';
  try{city810=TLGAME.normalize(geo,candidate)}catch{}
 }
}
for(const p of city810.hamlet.plots.filter(p=>p.type==='maison'&&p.street04===undefined&&lev04(p)>=6&&family04(p)!=='rural')){
 const eligible=neighbors04(p.parcelId).filter(k=>get810(city810,k)?.type==='chemin'&&width04(get810(city810,k))==='alley');
 if(!eligible.length)continue;
 for(let k of eligible){let candidate=structuredClone(city810);get810(candidate,p.parcelId).street04=k;
 try{city810=TLGAME.normalize(geo,candidate);break}catch{}}
}
var organicCount810=city810.hamlet.plots.filter(p=>p.trace810==='organic'&&urbanDistrict89(city810,p.parcelId).trace).length;
var portalCity810=city810.hamlet.plots.find(p=>p.type==='maison'&&p.street04!==undefined&&portal810(city810,p.parcelId));
`);
ok(run('organicCount810>=2'));ok(run('portalCity810!==undefined'));
if(process.env.CAPTURE810==='1'){
 run(`prepareTerrain();var canvas810=document.createElement('canvas');canvas810.width=1600;canvas810.height=1150;var capture810=(s,x,y,scale,selected)=>{gameCenter04={x,y};zoom8=scale;gameGrid=false;drawSettlement(canvas810,s,selected,TLGAME.reachable(geo,s.parcelId,s.hamlet.plots),'local')};capture810(city810,xx,yy+.5,1.12,demo89.square)`);
 fs.writeFileSync('delivery0810/TL-08.10-Quartier.jpg',run('canvas810').toBuffer('image/jpeg',92));
 run('capture810(city810,xx-2,yy-1.6,2.4,at810(-2,-2))');fs.writeFileSync('delivery0810/TL-08.10-Ruelles.jpg',run('canvas810').toBuffer('image/jpeg',92));
 run(`var point810=TLGAME.coords(pk810);capture810(P810,mini810.X+.8,mini810.Y+.5,3.8,pk810)`);fs.writeFileSync('delivery0810/TL-08.10-Passage.jpg',run('canvas810').toBuffer('image/jpeg',92));
 run(`var frozen810=JSON.stringify(P810);layer8='Passages';capture810(P810,mini810.X+.8,mini810.Y+.5,3.8,pk810)`);
 fs.writeFileSync('delivery0810/TL-08.10-Acces.jpg',run('canvas810').toBuffer('image/jpeg',92));
 ok(!fs.readFileSync('delivery0810/TL-08.10-Passage.jpg').equals(fs.readFileSync('delivery0810/TL-08.10-Acces.jpg')),'passage layer visually distinct');
 eq(run('JSON.stringify(P810)'),run('frozen810'),'overlay read-only');
 run("layer8=''");
 
 fs.writeFileSync('delivery0810/witness810.json',run('JSON.stringify({city:city810,mini:P810,X:xx,Y:yy,portal:pk810,organicCount:organicCount810})'));
}
console.log(JSON.stringify({checks:count,types:Object.keys(run('TLGAME.BUILD')).length,cityPlots:run('city810.hamlet.plots.length'),organicSegments:run('organicCount810'),status:'TL-08.10 verified'},null,2));
