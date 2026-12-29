const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const file=process.argv[2]||'delivery0815/Terres-Libres-TL-08.15.html';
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
eq(run('APP_VERSION'),'TL-08.15');eq(run('state.hamlet.stock'),run('base.hamlet.stock'));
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
eq(run('saved.schemaVersion'),14);eq(run('saved.state.hamlet.plots[0].urbanLevel'),4);eq(run('saved.state.hamlet.stock'),run('old.hamlet.stock'));eq(run('saved.state.hamlet.plots[0].parcelId'),run('old.hamlet.plots[0].parcelId'));eq(run('saved.state.hamlet.projects85.length'),0);
const before=storage.get('tl084.solo.saves.v4');
run("saved=saveStore.act(saved.id,saved.revision,cmd('plan',k2,{building:'maison'}));saved=saveStore.act(saved.id,saved.revision,cmd('assign',k2,{delta:1}));");
eq(storage.get('tl084.solo.saves.v4'),before);ok(storage.has('tl0815.solo.saves.v14'));
eq(run('saveStore.get(saved.id).state.hamlet.projects85[0].building'),'maison');
eq(run('saveStore.get(saved.id).state.hamlet.projects85[0].workers'),1);
eq(run('JSON.parse(saveStore.exportText(saved.id)).schemaVersion'),14);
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
eq(run('legacy5.schemaVersion'),14);eq(run('legacy5.state.hamlet.projects85[0].legacy'),true);eq(run('legacy5.state.hamlet.projects85[0].escrow'),0);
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
run("var old6=structuredClone(mid);delete old6.hamlet.plots[0]?.life87;var old6save={...oldSave,id:'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',schemaVersion:6,state:old6};var migrated6=saveStore.normalize(old6save)");eq(run('migrated6.schemaVersion'),14);eq(run('migrated6.state.hamlet.projects85[0].escrow'),run('mid.hamlet.projects85[0].escrow'));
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
eq(run('migrated7.schemaVersion'),14);eq(run('migrated7.state.hamlet.plots.map(p=>p.mon87)'),run('old7state.hamlet.plots.map(p=>p.mon87)'));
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
eq(run('migrated810.schemaVersion'),14);eq(run('migrated810.state.hamlet.plots'),run('M810.hamlet.plots'));
run(`var oldV8=JSON.stringify({schemaVersion:8,saves:[raw810]});localStorage.setItem('tl088.solo.saves.v8',oldV8);var s810={...raw810,schemaVersion:9,state:P810,id:'bcdef9876543210fedcba9876543210a'};var rr810=saveStore.importText(JSON.stringify(s810)).save;var back810=saveStore.get(rr810.id);`);
eq(run('back810.schemaVersion'),14);eq(run('trace810(get810(back810.state,road810))'),'organic');eq(run('passage810(get810(back810.state,pk810))'),'covered');eq(run("localStorage.getItem('tl088.solo.saves.v8')"),run('oldV8'));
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
// Tests use real TLGAME actions for all development. Only starting terrain,
// initial food, buildings and balances are fixture inputs.
run(`var opt811=(s,op,value)=>step(s,{type:'growth811',op,value}),permit811=(s,k)=>step(s,{type:'growth811',op:'permit',k});
var roadSite811=atxy(demo89.X-2,demo89.Y), newSite811=atxy(demo89.X-1,demo89.Y), otherSite811=atxy(demo89.X-2,demo89.Y+1);
var fixture811=TLGAME.start(geo,atxy(demo89.X-3,demo89.Y),data);
putPlot88(fixture811,'chemin',demo89.X-2,demo89.Y,{urbanLevel:3,width04:'narrow'});
fixture811.hamlet.stock.food=78;fixture811.hamlet.stock.wood=50;fixture811.hamlet.stock.stone=30;fixture811.hamlet.e.auto=false;
fixture811.hamlet.e.families[1]={cash:120,food:0,miss:0};fixture811.hamlet.e.families[2]={cash:40,food:0,miss:0};
fixture811=TLGAME.normalize(geo,fixture811);
var enabled811=opt811(fixture811,'private',true), permitted811=permit811(enabled811,newSite811), before811=permit811(permitted811,otherSite811);
var disabled811=step(fixture811,{type:'month'}), unpermitted811=step(enabled811,{type:'month'});
`);
eq(run('fixture811.hamlet.growth811'),{private:false,migration:false,permits:[]});
eq(run('disabled811.hamlet.projects85.length'),0);eq(run('unpermitted811.hamlet.projects85.length'),0);
eq(run('before811.hamlet.projects85.length'),0);eq(run('before811.hamlet.stock'),run('fixture811.hamlet.stock'));
eq(run('cashTotal(before811.hamlet)'),run('cashTotal(fixture811.hamlet)'));
reject("permit811(enabled811,roadSite811)",/occupée/);
reject("permit811(enabled811,atxy(demo89.X+4,demo89.Y+4))",/Reliez|rue/);
eq(run('permit811(permitted811,newSite811).hamlet.growth811.permits'),[]);
run(`var rich811=structuredClone(before811),frozen811=JSON.stringify(rich811),pass811=step(rich811,{type:'month'}),j811=pass811.hamlet.projects85[0],jobK811=j811.parcelId;`);
eq(run('JSON.stringify(rich811)'),run('frozen811'));
eq(run('pass811.hamlet.projects85.length'),1);eq(run('j811.growth811'),'new');eq(run('j811.phase'),'active');eq(run('j811.owner'),1);
eq(run('j811.done'),0);eq(run('j811.workers'),1);eq(run('j811.crew86[0].id'),'1:1');
eq(run('pass811.hamlet.stock.wood'),42);eq(run('pass811.hamlet.stock.stone'),27);
eq(run('j811.escrow'),4);eq(run('cashTotal(pass811.hamlet)'),run('cashTotal(before811.hamlet)'));
eq(run('TLGAME.beds(pass811.hamlet)'),8);ok(run('!atPlot88(pass811.hamlet,jobK811)'));
ok(run('!permits811(pass811.hamlet).includes(jobK811)'));eq(run('permits811(pass811.hamlet).length'),1);
ok(run('growthPanel811(geo,pass811).includes("Nouveau logement")'));
ok(run('detail86(geo,pass811,j811).includes("Initiative privée")'));
run(`var poor811=structuredClone(before811);for(const r of Object.values(poor811.hamlet.e.families))r.cash=0;var poorAfter811=step(poor811,{type:'month'});
var hungry811=structuredClone(before811);hungry811.hamlet.stock.food=0;var hungryAfter811=step(hungry811,{type:'month'});
var crew811=structuredClone(before811);crew811.hamlet.e.teams[0].n=3;var crewAfter811=step(crew811,{type:'month'});
var material811=structuredClone(before811);material811.hamlet.stock.wood=0;var materialAfter811=step(material811,{type:'month'});`);
for(const name of ['poorAfter811','hungryAfter811','crewAfter811','materialAfter811'])eq(run(name+'.hamlet.projects85.length'),0,name+' must not start');
eq(run('poorAfter811.hamlet.growth811.permits'),run('before811.hamlet.growth811.permits'));
run(`var stopped811=opt811(pass811,'private',false),paused811=order(stopped811,'pause',jobK811),pauseMonth811=step(paused811,{type:'month'});var mid811=step(pass811,{type:'month'}),done811=step(mid811,{type:'month'});`);
eq(run('projectAt85(pauseMonth811.hamlet,jobK811).done'),0);
eq(run('mid811.hamlet.projects85[0].done'),8);eq(run('done811.hamlet.projects85.length'),0);
eq(run('TLGAME.beds(done811.hamlet)'),12);eq(run('atPlot88(done811.hamlet,jobK811).build86.owner'),1);
eq(run('cashTotal(done811.hamlet)'),run('cashTotal(before811.hamlet)'));
eq(run('done811.hamlet.stock.wood'),42);eq(run('done811.hamlet.stock.stone'),27);
run(`var migration811=opt811(done811,'migration',true);var migratedMonth811=step(migration811,{type:'month'});`);
eq(run('TLGAME.population(migratedMonth811.hamlet)'),12);eq(run('migratedMonth811.hamlet.pending'),null);
eq(run('migration811.hamlet.stock.food-migratedMonth811.hamlet.stock.food'),22);
ok(run('migratedMonth811.hamlet.journal.some(j=>j.text.includes("Accueil automatique"))'));
ok(run('TLGAME.population(migratedMonth811.hamlet)<=TLGAME.beds(migratedMonth811.hamlet)'));
eq(run('migratedMonth811.hamlet.projects85[0]?.growth811'),'density');
run(`var expanded811=step(step(migratedMonth811,{type:'month'}),{type:'month'});`);
eq(run('lev04(atPlot88(expanded811.hamlet,jobK811))'),2);eq(run('TLGAME.beds(expanded811.hamlet)'),16);
eq(run('atPlot88(expanded811.hamlet,jobK811).build86.owner'),1);ok(run('cashTotal(expanded811.hamlet)===cashTotal(before811.hamlet)'));
run(`var protected811=structuredClone(migratedMonth811);protected811.hamlet.projects85=[];atPlot88(protected811.hamlet,jobK811).life87.protected=true;protected811.hamlet.growth811.permits=[];protected811.hamlet.stock.food=60;var protectedAfter811=step(protected811,{type:'month'});`);
eq(run('protectedAfter811.hamlet.projects85.length'),0);
run(`var v9811=structuredClone(before811);delete v9811.hamlet.growth811;var raw9811={...oldSave,id:'81181181181181181181181181181181',schemaVersion:9,state:v9811};var migrated9811=saveStore.normalize(raw9811);`);
eq(run('migrated9811.schemaVersion'),14);eq(run('migrated9811.state.hamlet.growth811'),{private:false,migration:false,permits:[]});
run(`var save811={...raw9811,schemaVersion:10,state:pass811},round811=saveStore.normalize(save811);var corrupt811=structuredClone(pass811);corrupt811.hamlet.projects85[0].growth811='trade';`);
eq(run('round811.state.hamlet.growth811'),run('pass811.hamlet.growth811'));eq(run('round811.state.hamlet.projects85[0].growth811'),'new');
reject('TLGAME.normalize(geo,corrupt811)',/Origine de chantier/);
run(`var invalid811=structuredClone(before811);invalid811.hamlet.growth811.permits.push(newSite811);`);reject('TLGAME.normalize(geo,invalid811)',/réservations résidentielles/i);
run(`var urban811=structuredClone(fixture811);var home811=atxy(demo89.X-2,demo89.Y+1),homeB811=atxy(demo89.X-2,demo89.Y-1);
putPlot88(urban811,'maison',demo89.X-2,demo89.Y+1,{urbanLevel:4});
putPlot88(urban811,'maison',demo89.X-2,demo89.Y-1,{urbanLevel:4,family04:'artisan'});
for(let i=3;i<=5;i++)urban811.hamlet.households.push({id:i,size:4,adults:2,cultureId:'vas',languageId:'vas'});
urban811.hamlet.plots.find(p=>p.parcelId===home811).build86={owner:1,tech:'basic',quality:55,paid:0};
urban811.hamlet.plots.find(p=>p.parcelId===homeB811).build86={owner:2,tech:'basic',quality:55,paid:0};
urban811.hamlet.e.families[2].cash=120;urban811.hamlet.stock.food=78;urban811.hamlet.stock.wood=100;urban811.hamlet.stock.stone=100;
urban811=opt811(TLGAME.normalize(geo,urban811),'private',true);
var urbanNext811=step(urban811,{type:'month'}),urbanDone811=step(urbanNext811,{type:'month'});
`);
eq(run('urbanNext811.hamlet.projects85[0].growth811'),'family');
eq(run('family04(atPlot88(urbanDone811.hamlet,home811))'),'populaire');
eq(run('urbanDone811.hamlet.projects85[0].growth811'),'frontage');
run(`var frontageDone811=step(urbanDone811,{type:'month'});`);
ok(run('frontageDone811.hamlet.plots.some(p=>p.street04===roadSite811)'));
run(`var commercial811=structuredClone(urban811);commercial811.hamlet.stock.food=30;commercial811.hamlet.e.auto=true;commercial811.hamlet.e.stock.farine=80;commercial811.hamlet.e.stock.combustible=40;commercial811.hamlet.e.teams[3].n=1;commercial811.hamlet.e.teams[4].n=1;
var previewTrade811=structuredClone(commercial811);previewTrade811.hamlet.stock.food=20;var candidates811=trades811(previewTrade811);var tradeNext811=step(commercial811,{type:'month'});`);
ok(run("candidates811.some(t=>t.id==='boulangerie')"));
eq(run('tradeNext811.hamlet.projects85[0].growth811'),'trade');
eq(run('tradeNext811.hamlet.projects85[0].work87.value'),'boulangerie');
eq(run('activeTrade84(atPlot88(tradeNext811.hamlet,homeB811))'),null);
run(`var tradeMid811=step(tradeNext811,{type:'month'}),tradeDone811=step(tradeMid811,{type:'month'});`);
eq(run('atPlot88(tradeDone811.hamlet,homeB811).activity04'),'boulangerie');
ok(run('TLGAME.beds(tradeDone811.hamlet)>=TLGAME.population(tradeDone811.hamlet)'));
ok(run('trades811(tradeDone811).every(t=>t.id!=="boulangerie")'));
// Current work is never retroactively cancelled or converted by a change in policy.
run(`var manual811=plan(permitted811,newSite811,'maison');manual811=order(manual811,'assign',newSite811,{delta:1});manual811=order(manual811,'start',newSite811);`);
eq(run('manual811.hamlet.growth811.permits'),[]);ok(run('!manual811.hamlet.projects85[0].growth811'));
run(`var public811=structuredClone(urban811);for(const p of public811.hamlet.plots)if(p.build86)p.build86.owner=0;var publicAfter811=step(public811,{type:'month'});`);
eq(run('publicAfter811.hamlet.projects85.length'),0);
run(`var bake811=opt811(tradeDone811,'private',false);bake811.hamlet.stock.food=70;var flourBefore811=get8(bake811.hamlet,'farine');var bakeMonth811=step(bake811,{type:'month'});`);
ok(run('bakeMonth811.hamlet.e.cargo.some(c=>c.k===homeB811&&c.r==="pain"&&c.to===-1)'));
ok(run('get8(bakeMonth811.hamlet,"farine")<flourBefore811'));
run(`var ann811=structuredClone(tradeDone811);ann811.hamlet.stock.food=75;for(const p of ann811.hamlet.plots)if(p.type==='maison'&&p.build86&&p.parcelId!==homeB811)p.build86.owner=0;
atPlot88(ann811.hamlet,homeB811).street04=roadSite811;ann811.hamlet.projects85=[];ann811=TLGAME.normalize(geo,ann811);var annexNext811=step(ann811,{type:'month'});`);
eq(run('annexNext811.hamlet.projects85[0].growth811'),'annex');
run(`var annexDone811=step(annexNext811,{type:'month'});`);ok(run('module04(atPlot88(annexDone811.hamlet,homeB811)).includes("annex")'));
eq(run('TLGAME.beds(annexDone811.hamlet)'),run('TLGAME.beds(ann811.hamlet)'));
// Initial balances and buildings are declared fixtures. All transactions and
// settlements under test go through real TLGAME actions and monthly ticks.
run(`var est=(s,op,more={})=>step(s,{type:'estate812',op,...more});
var hh812=structuredClone(fixture811);var home812=otherSite811,co812=TLGAME.coords(home812);
putPlot88(hh812,'maison',co812.x,co812.y,{urbanLevel:2});
hh812.hamlet.plots.find(p=>p.parcelId===home812).build86={owner:1,tech:'basic',quality:55,paid:0};
hh812.hamlet.households.push({id:3,size:4,adults:2,cultureId:'vas',languageId:'vas'});
hh812.hamlet.stock.food=78;hh812.hamlet.e.families[1]={cash:120,food:0,miss:0};hh812.hamlet.e.families[2]={cash:40,food:0,miss:0};hh812.hamlet.e.families[3]={cash:0,food:0,miss:0};
hh812=TLGAME.normalize(geo,hh812);var enabled812=est(hh812,'enable'),room812=occupants812(enabled812);
var leased812=est(est(enabled812,'rent',{k:home812,value:3}),'move',{id:2,k:home812});
var cashBefore812=cashTotal(leased812.hamlet),month812=step(leased812,{type:'month'});
`);
eq(run('hh812.hamlet.estate812'),{enabled:false,homes:{},rates:{},current:{},last:{}});
eq(run('enabled812.hamlet.estate812.homes[1]'),run('home812'));
eq(run('enabled812.hamlet.estate812.homes[2]'),run('enabled812.parcelId'));
eq(run('room812.get(home812).used'),4);
eq(run('occupants812(leased812).get(home812).ids'),[1,2]);
eq(run('occupants812(leased812).get(home812).used'),8);
eq(run('atPlot88(leased812.hamlet,home812).build86.owner'),1);
reject("est(leased812,'move',{id:3,k:home812})",/capacité/);
reject("est(enabled812,'rent',{k:roadSite811,value:3})",/logement privé/);
reject("est(enabled812,'rent',{k:home812,value:100})",/Loyer invalide/);
reject("est(enabled812,'enable')",/déjà active/);
eq(run('month812.hamlet.estate812.last[1].rentIn'),3);
eq(run('month812.hamlet.estate812.last[2].rentOut'),-3);
eq(run('month812.hamlet.estate812.last[2].rentDue'),3);
eq(run('month812.hamlet.estate812.last[3].relief'),4);
eq(run('month812.hamlet.estate812.last[1].food'),-16);
eq(run('month812.hamlet.estate812.last[2].food'),-16);
eq(run('month812.hamlet.e.families[1].cash'),107);
eq(run('month812.hamlet.e.families[2].cash'),21);
eq(run('month812.hamlet.e.families[3].cash'),0);
eq(run('cashTotal(month812.hamlet)'),run('cashBefore812'));
eq(run('month812.hamlet.stock.food'),58);eq(run('month812.hamlet.e.families[1].food'),4);
eq(run('month812.hamlet.estate812.last[1].opening'),120);eq(run('month812.hamlet.estate812.last[1].closing'),107);eq(run('month812.hamlet.estate812.current[1].opening'),107);
ok(run('householdPanel812(month812).includes("Loyers reçus")'));
ok(run('plotHousehold812(month812,atPlot88(month812.hamlet,home812)).includes("8 / 8")'));
run(`var moved812=est(leased812,'move',{id:2,k:leased812.parcelId});var stable812=TLGAME.normalize(geo,moved812);`);
eq(run('stable812.hamlet.estate812.homes[2]'),run('moved812.parcelId'));
run(`var low812=structuredClone(hh812);low812.hamlet.e.families[2].cash=3;low812=est(low812,'enable');low812=est(est(low812,'rent',{k:home812,value:3}),'move',{id:2,k:home812});var lowMonth812=step(low812,{type:'month'});`);
eq(run('lowMonth812.hamlet.estate812.last[2].rentOut'),-1);
eq(run('lowMonth812.hamlet.estate812.last[2].rentDue'),3);
eq(run('lowMonth812.hamlet.estate812.last[2].relief'),3);
eq(run('lowMonth812.hamlet.estate812.homes[2]'),run('home812'));
eq(run('lowMonth812.hamlet.e.families[2].cash'),0);
eq(run('cashTotal(lowMonth812.hamlet)'),run('cashTotal(low812.hamlet)'));
run(`var fr812=structuredClone(fixture811);var f1=TLGAME.coords(newSite811),f2=TLGAME.coords(otherSite811);
putPlot88(fr812,'maison',f1.x,f1.y);putPlot88(fr812,'maison',f2.x,f2.y);fr812=TLGAME.normalize(geo,fr812);
for(const p of fr812.hamlet.plots.filter(p=>p.type==='maison'))p.life87.condition=375;
fr812=est(fr812,'enable');`);
eq(run('usableBeds87(fr812.hamlet)-TLGAME.population(fr812.hamlet)'),4);eq(run('arrivalSpace812(fr812)'),false);
reject("step(fr812,{type:'invite'})",/Quatre places libres/);
run(`var limit812=structuredClone(leased812);limit812.hamlet.estate812.current[1].opening++;`);
reject('TLGAME.normalize(geo,limit812)',/Budget courant déséquilibré/);
run(`var forged812=structuredClone(leased812);forged812.hamlet.estate812.homes[3]=home812;var fixed812=TLGAME.normalize(geo,forged812);`);
eq(run('occupants812(fixed812).get(home812).used'),8);ok(run('fixed812.hamlet.estate812.homes[3]!==home812'));
run(`var work812=structuredClone(fixture811);var wo=TLGAME.coords(newSite811);putPlot88(work812,'bois',wo.x,wo.y);
work812.hamlet.e.teams[2].n=1;work812=est(work812,'enable');var roster812=teamRoster812(work812.hamlet);var worker812=roster812[2][0];var workMonth812=step(work812,{type:'month'});`);
ok(run('worker812!==undefined'));ok(run('!availableIds86(work812.hamlet).includes(worker812)'));
eq(run('workMonth812.hamlet.e.teams[2].days'),3);
eq(run('workMonth812.hamlet.estate812.last[familyId86(worker812)].wageDue'),1);
eq(run('workMonth812.hamlet.estate812.last[familyId86(worker812)].wagePaid'),1);
ok(run('workMonth812.hamlet.estate812.last[familyId86(worker812)].wages>=1'));
eq(run('cashTotal(workMonth812.hamlet)'),run('cashTotal(work812.hamlet)'));
run(`var bankrupt812=structuredClone(work812);bankrupt812.hamlet.e.money=0;var bankruptMonth812=step(bankrupt812,{type:'month'});`);
eq(run('bankruptMonth812.hamlet.estate812.last[familyId86(worker812)].wageDue'),1);
eq(run('bankruptMonth812.hamlet.estate812.last[familyId86(worker812)].wagePaid'),0);
eq(run('cashTotal(bankruptMonth812.hamlet)'),run('cashTotal(bankrupt812.hamlet)'));
run(`var investing812=structuredClone(before811);investing812=est(investing812,'enable');var capital812=cashTotal(investing812.hamlet),investNext812=step(investing812,{type:'month'}),investmentJob812=investNext812.hamlet.projects85[0];`);
ok(run('investmentJob812?.growth811==="new"'));
eq(run('investNext812.hamlet.estate812.current[1].investment'),-26);
eq(run('cashTotal(investNext812.hamlet)'),run('capital812'));
run(`var invMid812=step(investNext812,{type:'month'}),invDone812=step(invMid812,{type:'month'});`);
eq(run('atPlot88(invDone812.hamlet,investmentJob812.parcelId).build86.owner'),1);
eq(run('invDone812.hamlet.estate812.homes[1]'),run('investmentJob812.parcelId'));
eq(run('cashTotal(invDone812.hamlet)'),run('capital812'));
run(`var workshop812=structuredClone(tradeDone811);workshop812=opt811(workshop812,'private',false);
workshop812.hamlet.stock.food=78;workshop812.hamlet.e.stock={farine:24,combustible:10,grain:4};workshop812.hamlet.e.cargo=[];
workshop812.hamlet.e.families[2].cash=130;workshop812.hamlet.e.money=120;workshop812=est(workshop812,'enable');
var bakery812=atPlot88(workshop812.hamlet,homeB811),bakeryRecipe812=recipe8(bakery812),initialWorkshopCash812=cashTotal(workshop812.hamlet),batch812=step(workshop812,{type:'month'}),privateLot812=batch812.hamlet.e.cargo.find(q=>q.seller812===2);
`);
ok(run('privateLot812&&privateLot812.r==="pain"'));eq(run('batch812.hamlet.estate812.last[2].sales'),0);
eq(run('batch812.hamlet.estate812.last[2].inputs'),run('-sum8(entries(bakeryRecipe812.inputs).map(([r,n])=>n*price812(r)))'));
eq(run('batch812.hamlet.estate812.last[2].services'),run('-Math.ceil(bakeryRecipe812.work/4)'));
eq(run('cashTotal(batch812.hamlet)'),run('initialWorkshopCash812'));
run(`var noBuyer812=structuredClone(batch812);noBuyer812.hamlet.e.money=0;var noBuyerNext812=step(noBuyer812,{type:'month'});`);
eq(run('noBuyerNext812.hamlet.estate812.last[2].sales'),0);ok(run('noBuyerNext812.hamlet.e.cargo.some(q=>q.seller812===2&&q.eta===0)'));
eq(run('noBuyerNext812.hamlet.estate812.last[2].inputs'),0);
run(`var sold812=step(batch812,{type:'month'});`);
eq(run('sold812.hamlet.estate812.last[2].sales'),run('privateLot812.n*price812(privateLot812.r)'));
eq(run('cashTotal(sold812.hamlet)'),run('initialWorkshopCash812'));
ok(run('get8(sold812.hamlet,"farine")<=get8(batch812.hamlet,"farine")'));
run(`var blocked812=structuredClone(workshop812);delete blocked812.hamlet.estate812;blocked812.hamlet.e.families[2].cash=0;blocked812=est(blocked812,'enable');var blockedMonth812=step(blocked812,{type:'month'});`);
ok(run('!blockedMonth812.hamlet.e.cargo.some(q=>q.seller812===2)'));eq(run('blockedMonth812.hamlet.estate812.last[2].inputs'),0);
run(`var saved812={...oldSave,id:'81281281281281281281281281281281',schemaVersion:11,state:sold812};var back812=saveStore.normalize(saved812);var legacy812=structuredClone(hh812);delete legacy812.hamlet.estate812;var v10812=saveStore.normalize({...saved812,schemaVersion:10,state:legacy812});`);
eq(run('back812.schemaVersion'),14);eq(run('back812.state.hamlet.estate812'),run('sold812.hamlet.estate812'));
eq(run('v10812.state.hamlet.estate812'),{enabled:false,homes:{},rates:{},current:{},last:{}});
run(`var oldKey812=JSON.stringify({schemaVersion:10,saves:[{...saved812,schemaVersion:10,state:legacy812}]});localStorage.setItem('tl0811.solo.saves.v10',oldKey812);var local812=saveStore.importText(JSON.stringify(saved812)).save;`);
eq(run('saveStore.get(local812.id).state.hamlet.estate812'),run('sold812.hamlet.estate812'));eq(run("localStorage.getItem('tl0811.solo.saves.v10')"),run('oldKey812'));
run(`var forgedFlow812=structuredClone(month812);forgedFlow812.hamlet.estate812.last[1].food=16;forgedFlow812.hamlet.estate812.last[1].opening-=32;`);
reject('TLGAME.normalize(geo,forgedFlow812)',/Dépense familiale positive/);

run(`var badLot812=structuredClone(batch812);badLot812.hamlet.e.cargo.find(q=>q.seller812).seller812=99;`);
reject('TLGAME.normalize(geo,badLot812)',/Vendeur privé inconnu/);
run(`var snap812=JSON.stringify(month812);householdPanel812(month812);plotHousehold812(month812,atPlot88(month812.hamlet,home812));`);
eq(run('JSON.stringify(month812)'),run('snap812'),'UI projections do not mutate');

// Market witnesses use TL-08.12 scenarios; fixture stock and balances are not generated by the market.
run(`var market813=(s,op,more={})=>step(s,{type:'market813',op,...more});
 var rich813=structuredClone(workshop812);rich813.hamlet.stock.food=4;var m813=market813(rich813,'enable'),initial813=cashTotal(m813.hamlet),mb813=step(m813,{type:'month'}),lot813=mb813.hamlet.e.cargo.find(q=>q.seller812===2),sale813=step(mb813,{type:'month'});
 var marketAccount813=s=>({market:s.hamlet.market813,ledger:s.hamlet.estate812.last,stock:s.hamlet.stock,commerce:s.hamlet.e.stock,money:s.hamlet.e.money,households:s.hamlet.e.families,cargo:s.hamlet.e.cargo});`);
eq(run('workshop812.hamlet.market813'),{enabled:false,quotes:{},offers:[],current:null,last:null});
reject("market813(fixture811,'enable')",/économie familiale/);
reject("market813(m813,'enable')",/déjà actif/);
ok(run('MARKET_GOODS813.length>40'));eq(run('cashTotal(m813.hamlet)'),run('initial813'));
eq(run('cashTotal(mb813.hamlet)'),run('initial813'));
ok(run('lot813&&lot813.r==="pain"'));eq(run('mb813.hamlet.market813.offers.length'),0);
eq(run('mb813.hamlet.estate812.last[2].sales'),0);
ok(run('mb813.hamlet.estate812.last[2].inputs<0'));
eq(run('cashTotal(sale813.hamlet)'),run('initial813'));
ok(run('sale813.hamlet.market813.last.goods.pain.delivered===lot813.n'));
ok(run('sale813.hamlet.market813.last.goods.pain.privateSold>0'));
ok(run('sale813.hamlet.estate812.last[2].sales>0'));
eq(run('sale813.hamlet.estate812.last[2].sales'),run('sale813.hamlet.market813.last.goods.pain.privatePaid'));
eq(run('sale813.hamlet.market813.last.goods.pain.privatePaid'),run('sale813.hamlet.market813.last.goods.pain.privateSold*mb813.hamlet.market813.quotes.pain'));
eq(run('privateStock813(sale813.hamlet,"pain")+sale813.hamlet.market813.last.goods.pain.privateSold+sale813.hamlet.market813.last.goods.pain.own'),run('lot813.n'));
ok(run('sale813.hamlet.estate812.last[2].inputs===0'),"an artisan waits until the previous batch is cleared");
ok(run('sale813.hamlet.market813.last.families[1].staple.got===4'));
ok(run('sale813.hamlet.market813.last.families[2].staple.got===4'));
ok(run('marketPanel813(sale813).includes("Offres privées")'));ok(run('marketPanel813(sale813).includes("Besoins couverts")'));
ok(run('workshopMarket813(sale813.hamlet,atPlot88(sale813.hamlet,homeB811)).includes("Débouchés")'));
ok(run('marketFamily813(sale813.hamlet,1).includes("Subsistance")'));
run(`var snap813=JSON.stringify(sale813);marketPanel813(sale813);householdPanel812(sale813);workshopMarket813(sale813.hamlet,atPlot88(sale813.hamlet,homeB811));`);
eq(run('JSON.stringify(sale813)'),run('snap813'));
// Market price is a locked monthly quote. Identical demographics; scarcity vs surplus.
run(`var low813=structuredClone(hh812);low813.hamlet.stock.food=0;low813=est(low813,'enable');low813=market813(low813,'enable');
 var high813=market813(est(hh812,'enable'),'enable');`);
eq(run('quote813(low813.hamlet,"food")'),4);
ok(run('quote813(high813.hamlet,"food")<quote813(low813.hamlet,"food")'));
eq(run('quote813(high813.hamlet,"food")'),1);
run(`var noMoney813=structuredClone(mb813);noMoney813.hamlet.e.money=0;for(const f of noMoney813.hamlet.households){noMoney813.hamlet.e.families[f.id].cash=0;noMoney813.hamlet.estate812.current[f.id]=zeroLedger812(0,noMoney813.hamlet.month)}
 var noMoneyAfter813=step(noMoney813,{type:'month'});`);
eq(run('noMoneyAfter813.hamlet.estate812.last[2].sales'),0);
eq(run('noMoneyAfter813.hamlet.market813.last.goods.pain.privatePaid||0'),0);
ok(run('privateStock813(noMoneyAfter813.hamlet,"pain")>0'));
eq(run('cashTotal(noMoneyAfter813.hamlet)'),run('cashTotal(noMoney813.hamlet)'));
ok(run('noMoneyAfter813.hamlet.market813.last.families[1].staple.relief>=0'));
// A communal purchase must move actual private stock and exact deniers.
run(`var public813=structuredClone(noMoneyAfter813);public813.hamlet.e.money=50;
 var beforeBuy813=cashTotal(public813.hamlet),quoteBuy813=quote813(public813.hamlet,"pain"),privBuy813=privateStock813(public813.hamlet,"pain");
 var buying813=market813(public813,'buy',{r:'pain',n:1});`);
eq(run('privateStock813(buying813.hamlet,"pain")'),run('privBuy813-1'));
eq(run('get8(buying813.hamlet,"pain")'),run('get8(public813.hamlet,"pain")+1'));
eq(run('cash86(buying813.hamlet,0)'),run('50-quoteBuy813'));
eq(run('cash86(buying813.hamlet,2)'),run('cash86(public813.hamlet,2)+quoteBuy813'));
eq(run('cashTotal(buying813.hamlet)'),run('beforeBuy813'));
reject("market813(noMoneyAfter813,'buy',{r:'pain',n:1})",/trésorerie/);
reject("market813(public813,'buy',{r:'pain',n:5})",/Taille/);
reject("market813(public813,'buy',{r:'potasse',n:1})",/Offres/);
// Diverse needs count actual consumptions, not just possession. Goods in this fixture are initial inventory.
run(`var needs813=structuredClone(hh812);needs813.hamlet.e.stock={combustible:20,vegetables:20,savon:10,vetements:10,chaussures:10,pots:10,bougies:10,biere:10};needs813.hamlet.e.auto=false;needs813=market813(est(needs813,'enable'),'enable');
 var monthNeeds813=step(needs813,{type:'month'}),fNeeds813=monthNeeds813.hamlet.market813.last.families[1];`);
eq(run('fNeeds813.staple.got'),4);ok(run('fNeeds813.variety.got>0'));ok(run('fNeeds813.heat.got>0'));ok(run('monthNeeds813.hamlet.estate812.last[1].needs<0'));
eq(run('cashTotal(monthNeeds813.hamlet)'),run('cashTotal(needs813.hamlet)'));
eq(run('monthNeeds813.hamlet.estate812.last[1].food'),run('-monthNeeds813.hamlet.estate812.last[1].foodBought*monthNeeds813.hamlet.estate812.last[1].foodUnit'));
ok(run('get8(monthNeeds813.hamlet,"combustible")<get8(needs813.hamlet,"combustible")'));
run(`var emptyNeeds813=structuredClone(needs813);emptyNeeds813.hamlet.e.stock={};var unmet813=step(emptyNeeds813,{type:'month'});`);
eq(run('unmet813.hamlet.market813.last.families[1].variety.got'),0);eq(run('unmet813.hamlet.market813.last.families[1].heat.got'),0);
// Supplier tests: use an arrived consignment from a second household and zero public flour.
run(`var supply813=structuredClone(m813),hSupply813=supply813.hamlet,pSupply813=atPlot88(hSupply813,homeB811),recipeSupply813=recipe8(pSupply813);
 hSupply813.e.stock.farine=0;hSupply813.market813.offers=[{k:home812,owner:1,r:'farine',n:recipeSupply813.inputs.farine,at:hSupply813.month}];
 supply813=TLGAME.normalize(geo,supply813);var stepSupply813=step(supply813,{type:'month'});`);
eq(run('privateStock813(stepSupply813.hamlet,"farine")'),0);
eq(run('stepSupply813.hamlet.market813.last.goods.farine.privateSold'),run('recipeSupply813.inputs.farine'));
eq(run('stepSupply813.hamlet.estate812.last[1].sales'),run('recipeSupply813.inputs.farine*quote813(supply813.hamlet,"farine")'));
ok(run('stepSupply813.hamlet.e.cargo.some(q=>q.seller812===2&&q.r==="pain")'));
eq(run('cashTotal(stepSupply813.hamlet)'),run('cashTotal(supply813.hamlet)'));
run(`var insolvent813=structuredClone(supply813);insolvent813.hamlet.e.families[2].cash=0;insolvent813.hamlet.estate812.current[2]=zeroLedger812(0,insolvent813.hamlet.month);var noBatch813=step(insolvent813,{type:'month'});`);
eq(run('privateStock813(noBatch813.hamlet,"farine")'),run('recipeSupply813.inputs.farine'));
eq(run('noBatch813.hamlet.estate812.last[2].inputs'),0);eq(run('noBatch813.hamlet.estate812.last[1].sales'),0);
ok(run('!noBatch813.hamlet.e.cargo.some(q=>q.seller812===2)'));
// Transit occupies work, delivery occupies market capacity; saturation cannot make money or goods appear.
run(`var congest813=structuredClone(mb813);congest813.hamlet.market813.offers=[{k:home812,owner:1,r:'pots',n:marketCapacity813(congest813.hamlet),at:congest813.hamlet.month}];var congestion813=step(congest813,{type:'month'});`);
ok(run('congestion813.hamlet.e.cargo.some(q=>q.seller812===2&&q.eta===0)'));
eq(run('congestion813.hamlet.estate812.last[2].sales'),0);
eq(run('cashTotal(congestion813.hamlet)'),run('cashTotal(congest813.hamlet)'));
// Corrupt fields are rejected, and v11 saves remain compatible and opt-in.
run(`var fakeQuote813=structuredClone(sale813);fakeQuote813.hamlet.market813.quotes.pain=99;var fakeOffer813=structuredClone(public813);fakeOffer813.hamlet.market813.offers[0].owner=99;
 var fakeNeed813=structuredClone(monthNeeds813);fakeNeed813.hamlet.market813.last.families[1].heat.got=99;
 var fakeFood813=structuredClone(sale813);fakeFood813.hamlet.estate812.last[1].foodUnit=99;`);
reject('TLGAME.normalize(geo,fakeQuote813)',/Tarif local/);reject('TLGAME.normalize(geo,fakeOffer813)',/Vendeur de l’offre/);reject('TLGAME.normalize(geo,fakeNeed813)',/Couverture/);reject('TLGAME.normalize(geo,fakeFood813)',/Prix des vivres/);
run(`var old813=structuredClone(month812);delete old813.hamlet.market813;
 for(const l of [...Object.values(old813.hamlet.estate812.last),...Object.values(old813.hamlet.estate812.current)]){delete l.needs;delete l.foodUnit}
 var oldSave813={...oldSave,id:'81381381381381381381381381381381',schemaVersion:11,state:old813};
 var migrated813=saveStore.normalize(oldSave813),newSaved813=saveStore.normalize({...oldSave813,schemaVersion:12,state:sale813});`);
eq(run('migrated813.schemaVersion'),14);eq(run('migrated813.state.hamlet.market813.enabled'),false);
eq(run('migrated813.state.hamlet.estate812.last[1].foodUnit'),2);eq(run('migrated813.state.hamlet.estate812.last[1].needs'),0);
eq(run('newSaved813.state.hamlet.market813'),run('sale813.hamlet.market813'));
run(`var oldText813=JSON.stringify({schemaVersion:11,saves:[oldSave813]});localStorage.setItem('tl0812.solo.saves.v11',oldText813);
 var stored813=saveStore.importText(JSON.stringify(newSaved813)).save;`);
eq(run("localStorage.getItem('tl0812.solo.saves.v11')"),run('oldText813'));
eq(run('saveStore.get(stored813.id).state.hamlet.market813'),run('sale813.hamlet.market813'));
// Negative-margin batch, spoilage, stable prices and ledger cross-check.
run(`var lossBatch813=structuredClone(m813),hLoss813=lossBatch813.hamlet;
hLoss813.market813.quotes.pain=bound813('pain')[0];hLoss813.market813.quotes.farine=bound813('farine')[1];hLoss813.market813.quotes.combustible=bound813('combustible')[1];
var blockedLoss813=step(lossBatch813,{type:'month'});`);
ok(run('!blockedLoss813.hamlet.e.cargo.some(q=>q.seller812===2)'));
eq(run('blockedLoss813.hamlet.estate812.last[2].inputs'),0);
ok(run('atPlot88(blockedLoss813.hamlet,homeB811).status.includes("déficitaire")'));
eq(run('buying813.hamlet.market813.quotes'),run('public813.hamlet.market813.quotes'));
run(`var waste813=structuredClone(noMoneyAfter813);var visibleWaste813=privateStock813(waste813.hamlet,"pain");
waste813.hamlet.market813.offers[0].at=waste813.hamlet.month-3;
for(const f of waste813.hamlet.households){family86(waste813.hamlet,f.id).cash=0;waste813.hamlet.estate812.current[f.id]=zeroLedger812(0,waste813.hamlet.month);family86(waste813.hamlet,f.id).food=f.size}
var wasted813=step(waste813,{type:'month'});`);
eq(run('privateStock813(wasted813.hamlet,"pain")'),0);eq(run('wasted813.hamlet.market813.last.goods.pain.lost'),run('visibleWaste813'));
eq(run('cashTotal(wasted813.hamlet)'),run('cashTotal(waste813.hamlet)'));
run(`var wrongPaid813=structuredClone(sale813);wrongPaid813.hamlet.market813.last.goods.pain.privatePaid--;`);
reject('TLGAME.normalize(geo,wrongPaid813)',/Encaissements/);


// The employment fixture is the actual TL-08.13 private bakery and market.
run(`var employ814=(s,op,more={})=>step(s,{type:'employment814',op,...more});
 var e814=employ814(m813,'enable'),j814=jobAt814(e814.hamlet,homeB811),initial814=cashTotal(e814.hamlet),produced814=step(e814,{type:'month'}),row814=produced814.hamlet.employment814.last.rows.find(x=>x.k===homeB811);
 var member814=(s,id)=>s.hamlet.employment814.last?.rows.find(x=>x.id===id);`);
eq(run('m813.hamlet.employment814'),{enabled:false,jobs:[],paused:[],skills:{},last:null});
reject("employ814(workshop812,'enable')",/marché local/);
reject("employ814(e814,'enable')",/déjà actif/);
ok(run('j814&&j814.owner===2'));
eq(run('familyId86(j814.id)'),2);
eq(run('j814.rate'),0);
ok(run('!availableIds86(e814.hamlet).includes(j814.id)'));
ok(run('!teamRoster812(e814.hamlet).flat().includes(j814.id)'));
ok(run('TLGAME.remaining(e814.hamlet)+slots8(e814.hamlet)+assigned85(e814.hamlet)+employmentSlots814(e814.hamlet)+e814.hamlet.labourUsed<=TLGAME.labour(e814.hamlet)'));
eq(run('cashTotal(produced814.hamlet)'),run('initial814'));
eq(run('row814.days'),run('recipe8(atPlot88(e814.hamlet,homeB811)).work'));
eq(run('row814.paid'),0);
eq(run('xp814(produced814.hamlet,j814.id,j814.role)'),run('row814.days'));
eq(run('produced814.hamlet.e.teams[3].days'),0);
eq(run('produced814.hamlet.estate812.last[2].services'),0);
ok(run('produced814.hamlet.e.cargo.some(q=>q.seller812===2&&q.r==="pain")'));
ok(run('employmentPanel814(e814).includes("À son compte")'));
ok(run('plotEmployment814(e814,atPlot88(e814.hamlet,homeB811)).includes("Travaille à son compte")'));
run(`var c814=plan(e814,newSite811,'maison');`);
reject("order(c814,'recruit',newSite811,{id:j814.id})",/Adulte indisponible/);
reject("step(e814,{type:'project85',op:'train',id:j814.id,role:'mason'})",/Adulte non disponible/);
reject("employ814(e814,'train',{id:j814.id,role:j814.role})",/Adulte non disponible/);
// Both owner household adults are reserved in existing construction training slots.
// This forces a genuine hire from another household, rather than a self-payment.
run(`var wageBase814=structuredClone(m813);wageBase814=step(wageBase814,{type:'eco',op:'free'});wageBase814=step(wageBase814,{type:'eco',op:'plus',i:4});
 for(const id of ['2:1','2:2'])wageBase814=step(wageBase814,{type:'project85',op:'train',id,role:'mason'});
 var hired814=employ814(wageBase814,'enable'),contract814=jobAt814(hired814.hamlet,homeB811),workerFamily814=familyId86(contract814.id),
 payrollMonth814=step(hired814,{type:'month'}),paid814=member814(payrollMonth814,contract814.id);
 `);
ok(run('contract814&&workerFamily814!==2&&contract814.rate>=1'));
ok(run('!hired814.hamlet.training86.includes(contract814.id)'));
eq(run('paid814.owner'),2);eq(run('paid814.days'),run('recipe8(atPlot88(hired814.hamlet,homeB811)).work'));
eq(run('paid814.paid'),run('Math.ceil(paid814.days*contract814.rate/4)'));
eq(run('payrollMonth814.hamlet.estate812.last[2].services'),run('-paid814.paid'));
ok(run('payrollMonth814.hamlet.estate812.last[workerFamily814].wages>=paid814.paid'));
ok(run('payrollMonth814.hamlet.estate812.last[workerFamily814].wagePaid>=paid814.paid'));
eq(run('cashTotal(payrollMonth814.hamlet)'),run('cashTotal(hired814.hamlet)'));
eq(run('payrollMonth814.hamlet.employment814.last.rows.filter(x=>x.id===contract814.id).length'),1);
eq(run('xp814(payrollMonth814.hamlet,contract814.id,contract814.role)'),run('paid814.days'));
eq(run('payrollMonth814.hamlet.e.teams[3].days'),0);
ok(run('employmentPanel814(payrollMonth814).includes("Dernier mois")'));
ok(run('plotEmployment814(payrollMonth814,atPlot88(payrollMonth814.hamlet,homeB811)).includes("Salarié")'));
run(`var s814=JSON.stringify(payrollMonth814);employmentPanel814(payrollMonth814);plotEmployment814(payrollMonth814,atPlot88(payrollMonth814.hamlet,homeB811));`);
eq(run('JSON.stringify(payrollMonth814)'),run('s814'));
// Explicit hold releases the individual; a new vacancy can be opened.
run(`var held814=employ814(hired814,'pause',{k:homeB811}),reopened814=employ814(held814,'resume',{k:homeB811});`);
eq(run('employmentSlots814(held814.hamlet)'),0);ok(run('held814.hamlet.employment814.paused.includes(homeB811)'));
ok(run('availableIds86(held814.hamlet).includes(contract814.id)'));ok(run('jobAt814(reopened814.hamlet,homeB811)'));
reject("employ814(held814,'pause',{k:homeB811})",/déjà suspendue/);
reject("employ814(hired814,'pause',{k:roadSite811})",/Atelier privé inconnu/);
// Qualification changes wages; the exact work of a new apprentice advances skill.
run(`var trained814=structuredClone(hired814);trained814.hamlet.employment814.skills[contract814.id]={[contract814.role]:8};
 var qualified814=step(trained814,{type:'month'}),qualifiedRow814=member814(qualified814,contract814.id);`);
ok(run('qualifiedRow814.rate>paid814.rate'));eq(run('qualifiedRow814.paid'),run('Math.ceil(qualifiedRow814.rate*qualifiedRow814.days/4)'));
eq(run('xp814(qualified814.hamlet,contract814.id,contract814.role)'),run('8+qualifiedRow814.days'));
eq(run('cashTotal(qualified814.hamlet)'),run('cashTotal(trained814.hamlet)'));
// Wage plus materials must be payable atomically: no paid worker or inputs if the owner is insolvent.
run(`var insolvent814=structuredClone(hired814);insolvent814.hamlet.e.families[2].cash=0;insolvent814.hamlet.estate812.current[2]=zeroLedger812(0,insolvent814.hamlet.month);
 var blocked814=step(insolvent814,{type:'month'});`);
eq(run('member814(blocked814,contract814.id).days'),0);eq(run('member814(blocked814,contract814.id).paid'),0);
eq(run('blocked814.hamlet.estate812.last[2].inputs'),0);eq(run('blocked814.hamlet.estate812.last[2].services'),0);
ok(run('!blocked814.hamlet.e.cargo.some(q=>q.seller812===2)'));eq(run('jobAt814(blocked814.hamlet,homeB811).idle'),1);
run(`var noJob814=step(blocked814,{type:'month'});`);
ok(run('!jobAt814(noJob814.hamlet,homeB811)'));
ok(run('noJob814.hamlet.journal.some(j=>j.text.includes("Fin du contrat"))'));
// Public roles acquire work-specific skills; still paid by communal funds with exact budget constraints.
run(`var publicBase814=structuredClone(work812);publicBase814=market813(publicBase814,'enable');publicBase814=employ814(publicBase814,'enable');
 var publicRoster814=teamRoster812(publicBase814.hamlet),publicAdult814=publicRoster814[2][0],publicMonth814=step(publicBase814,{type:'month'}),publicRow814=member814(publicMonth814,publicAdult814);`);
eq(run('publicRow814.role'),'public:2');eq(run('publicRow814.days'),3);eq(run('publicRow814.paid'),1);
eq(run('xp814(publicMonth814.hamlet,publicAdult814,"public:2")'),3);
eq(run('cashTotal(publicMonth814.hamlet)'),run('cashTotal(publicBase814.hamlet)'));
run(`var teachBase814=employ814(market813(est(fixture811,'enable'),'enable'),'enable'),learnId814=availableIds86(teachBase814.hamlet)[0];
 var teach814=employ814(teachBase814,'train',{id:learnId814,role:'public:0'});`);
eq(run('xp814(teach814.hamlet,learnId814,"public:0")'),4);ok(run('teach814.hamlet.training86.includes(learnId814)'));
eq(run('cashTotal(teach814.hamlet)'),run('cashTotal(teachBase814.hamlet)'));
reject("employ814(teach814,'train',{id:learnId814,role:'public:0'})",/Adulte non disponible/);
// Save validation, v12 migration and disjoint records.
run(`var duplicate814=structuredClone(hired814);duplicate814.hamlet.employment814.jobs.push({...contract814});
 var forged814=structuredClone(payrollMonth814);forged814.hamlet.employment814.last.rows.find(x=>x.id===contract814.id).paid++;
 var fakeXP814=structuredClone(hired814);fakeXP814.hamlet.employment814.skills[contract814.id]={'trade:inconnu':1};`);
reject('TLGAME.normalize(geo,duplicate814)',/affecté deux fois/);
reject('TLGAME.normalize(geo,forged814)',/Paie professionnelle incohérente/);
reject('TLGAME.normalize(geo,fakeXP814)',/Profession inconnue/);
run(`var v12814=structuredClone(sale813);delete v12814.hamlet.employment814;
 var oldSave814={...oldSave,id:'81481481481481481481481481481481',schemaVersion:12,state:v12814};
 var migrated814=saveStore.normalize(oldSave814),save814=saveStore.normalize({...oldSave814,schemaVersion:14,state:payrollMonth814});`);
eq(run('migrated814.schemaVersion'),14);eq(run('migrated814.state.hamlet.employment814.enabled'),false);
eq(run('save814.state.hamlet.employment814'),run('payrollMonth814.hamlet.employment814'));
run(`var oldKey814=JSON.stringify({schemaVersion:12,saves:[oldSave814]});localStorage.setItem('tl0813.solo.saves.v12',oldKey814);
 var saved814=saveStore.importText(JSON.stringify(save814)).save;`);
eq(run("localStorage.getItem('tl0813.solo.saves.v12')"),run('oldKey814'));
eq(run('saveStore.get(saved814.id).state.hamlet.employment814'),run('payrollMonth814.hamlet.employment814'));
/* Included after the cumulative TL-08.14 regression harness. */
run(`var open815=(s,op,more={})=>step(s,{type:'enterprise815',op,...more});
 var seeded815=(type,extra={},where=newSite811)=>{
 const s=structuredClone(fixture811),c=TLGAME.coords(where);putPlot88(s,type,c.x,c.y,extra);
 s.hamlet.e.families[1].cash=350;s.hamlet.e.families[2].cash=350;s.hamlet.e.money=200;s.hamlet.stock.food=78;s.hamlet.stock.wood=50;s.hamlet.stock.stone=50;s.hamlet.e.stock.grain=40;s.hamlet.e.stock.fodder=30;s.hamlet.e.teams[4].n=1;
 return employ814(market813(est(TLGAME.normalize(geo,s),'enable'),'enable'),'enable')};
 var own815=(s,k=newSite811,owner=1)=>open815(open815(s,'enable'),'acquire',{k,owner});
 var acc815=(s,k=newSite811,owner=1,last=true)=>(last?s.hamlet.enterprise815.last:s.hamlet.enterprise815.current)?.sites[k+':'+owner];
 var factory0=seeded815('prod.boardwork',{level:2,v:'boards'}),factory=own815(factory0),factoryJobs=jobsAt815(factory.hamlet,newSite811),factoryMonth=step(factory,{type:'month'}),factoryAccount=acc815(factoryMonth);
 `);
eq(run('factory0.hamlet.enterprise815'),{enabled:false,current:null,last:null});
reject("open815(m813,'enable')",/emploi individuel/);
eq(run('enterpriseOwner815(factory.hamlet,atPlot88(factory.hamlet,newSite811))'),1);
eq(run('cashTotal(factory.hamlet)'),run('cashTotal(factory0.hamlet)'));
eq(run('cash86(factory.hamlet,1)'),run('cash86(factory0.hamlet,1)-acquisition815(factory0,atPlot88(factory0.hamlet,newSite811))'));
eq(run('acc815(factory,newSite811,1,false).investment'),run('acquisition815(factory0,atPlot88(factory0.hamlet,newSite811))'));
eq(run('factoryJobs.length'),2);
ok(run('factoryJobs.some(j=>j.rate===0)&&factoryJobs.some(j=>j.rate>0)'));
ok(run('factoryJobs.every(j=>!teamRoster812(factory.hamlet).flat().includes(j.id))'));
eq(run('factoryMonth.hamlet.e.teams[3].days'),0);
eq(run('factoryAccount.batches'),2);
eq(run('factoryAccount.days'),8);
eq(run('factoryAccount.produced.planches'),6);
eq(run('factoryAccount.inputs'),8*run('quote813(factory.hamlet,"wood")'));
eq(run('factoryAccount.wages'),run('sum8(factoryMonth.hamlet.employment814.last.rows.filter(x=>x.k===newSite811).map(x=>x.paid))'));
eq(run('factoryAccount.sales'),0);
eq(run('factoryMonth.hamlet.e.cargo.filter(q=>q.seller812===1&&q.k===newSite811).reduce((n,q)=>n+q.n,0)'),6);
eq(run('cashTotal(factoryMonth.hamlet)'),run('cashTotal(factory.hamlet)'));
eq(run('factoryMonth.hamlet.stock.wood'),42);
ok(run('plotEnterprise815(factoryMonth,atPlot88(factoryMonth.hamlet,newSite811)).includes("Solde d’exploitation")'));
ok(run('enterprisesPanel815(factoryMonth).includes("Exploitations privées")'));
reject("open815(factory,'acquire',{k:newSite811,owner:2})",/non cessible/);
reject("step(factory,{type:'eco',op:'assign',k:newSite811})",/contrats individuels/);
run(`var delivery815=structuredClone(factoryMonth);for(let n=0;n<6&&!delivery815.hamlet.market813.offers.some(o=>o.k===newSite811);n++)delivery815=step(delivery815,{type:'month'});
 var available815=delivery815.hamlet.market813.offers.find(o=>o.k===newSite811&&o.r==='planches'),price815=quote813(delivery815.hamlet,'planches'),sold815=market813(delivery815,'buy',{r:'planches',n:2});`);
ok(run('available815&&available815.owner===1'));
eq(run('cash86(sold815.hamlet,1)-cash86(delivery815.hamlet,1)'),run('price815*2'));
eq(run('acc815(sold815,newSite811,1,false).sales'),run('price815*2'));
eq(run('acc815(sold815,newSite811,1,false).sold.planches'),2);
eq(run('cashTotal(sold815.hamlet)'),run('cashTotal(delivery815.hamlet)'));
run(`var poor815=structuredClone(factory);poor815.hamlet.e.families[1].cash=0;poor815.hamlet.estate812.current[1]=zeroLedger812(0,poor815.hamlet.month);poor815.hamlet.enterprise815.current=period815(poor815.hamlet.month);
 var poorMonth815=step(poor815,{type:'month'});`);
ok(run('!poorMonth815.hamlet.e.cargo.some(q=>q.seller812===1)'));
eq(run('poorMonth815.hamlet.stock.wood'),50);
eq(run('poorMonth815.hamlet.employment814.last.rows.filter(x=>x.k===newSite811).map(x=>x.paid)'),[0,0]);
run(`var field0=seeded815('champ',{soil:70,v:'wheat'}),field815=own815(field0),sowing815=step(field815,{type:'month'});`);
eq(run('atPlot88(sowing815.hamlet,newSite811).sown'),true);
eq(run('atPlot88(sowing815.hamlet,newSite811).soil'),70);
eq(run('sowing815.hamlet.e.teams[0].days'),0);
eq(run('acc815(sowing815).inputs'),run('2*quote813(field815.hamlet,"grain")'));
eq(run('acc815(sowing815).days'),3);
eq(run('acc815(sowing815).sales'),0);
run(`var seedPoor815=structuredClone(field815);seedPoor815.hamlet.e.families[1].cash=0;seedPoor815.hamlet.estate812.current[1]=zeroLedger812(0,seedPoor815.hamlet.month);seedPoor815.hamlet.enterprise815.current=period815(seedPoor815.hamlet.month);
 var seedFail815=step(seedPoor815,{type:'month'});`);
ok(run('!atPlot88(seedFail815.hamlet,newSite811).sown'));
eq(run('atPlot88(seedFail815.hamlet,newSite811).soil'),70);
eq(run('seedFail815.hamlet.employment814.last.rows.find(x=>x.k===newSite811).days'),0);
run(`var harvest815=sowing815;while(harvest815.hamlet.month<6)harvest815=step(harvest815,{type:'month'});`);
eq(run('atPlot88(harvest815.hamlet,newSite811).sown'),false);
eq(run('atPlot88(harvest815.hamlet,newSite811).soil'),64);
ok(run('harvest815.hamlet.e.cargo.some(q=>q.seller812===1&&q.r==="grain"&&q.n>20)'));
eq(run('acc815(harvest815).produced.fodder'),5);
eq(run('cashTotal(harvest815.hamlet)'),run('cashTotal(field815.hamlet)'));
run(`var mine0=seeded815('prod.mine',{v:'iron',left:18,level:2}),mine815=own815(mine0),mineMonth815=step(mine815,{type:'month'});`);
eq(run('jobsAt815(mine815.hamlet,newSite811).length'),1);
eq(run('atPlot88(mineMonth815.hamlet,newSite811).left'),12);
eq(run('acc815(mineMonth815).produced.minerai_fer'),6);
eq(run('mineMonth815.hamlet.e.teams[2].days'),0);
run(`var mineEmpty815=structuredClone(mine815);atPlot88(mineEmpty815.hamlet,newSite811).left=2;var emptyNext815=step(mineEmpty815,{type:'month'});`);
eq(run('atPlot88(emptyNext815.hamlet,newSite811).left'),2);
ok(run('!emptyNext815.hamlet.e.cargo.some(q=>q.seller812===1)'));
run(`var livestock0=seeded815('agri.poultry',{v:'hens',herd:3}),livestock815=own815(livestock0),livestockMonth815=step(livestock815,{type:'month'});`);
eq(run('acc815(livestockMonth815).produced.eggs'),3);
eq(run('acc815(livestockMonth815).produced.manure'),1);
eq(run('acc815(livestockMonth815).inputs'),run('2*quote813(livestock815.hamlet,"fodder")'));
eq(run('livestockMonth815.hamlet.e.teams[1].days'),0);
run(`var noFeed815=structuredClone(livestock815);noFeed815.hamlet.e.stock.fodder=0;var noFeedMonth815=step(noFeed815,{type:'month'});`);
ok(run('!noFeedMonth815.hamlet.e.cargo.some(q=>q.seller812===1)'));
eq(run('atPlot88(noFeedMonth815.hamlet,newSite811).herd'),3);
run(`var build815=open815(employ814(market813(est(fixture811,'enable'),'enable'),'enable'),'enable');
 build815=plan(build815,newSite811,'champ');build815=order(build815,'owner',newSite811,{value:1});build815=order(build815,'assign',newSite811,{delta:1});
 var started815=order(build815,'start',newSite811),complete815=step(started815,{type:'month'});`);
eq(run('projectAt85(started815.hamlet,newSite811).owner'),1);
ok(run('acc815(started815,newSite811,1,false).investment>0'));
eq(run('atPlot88(complete815.hamlet,newSite811).build86.owner'),1);
eq(run('cashTotal(complete815.hamlet)'),run('cashTotal(build815.hamlet)'));
reject("order(plan(open815(employ814(market813(est(fixture811,'enable'),'enable'),'enable'),'enable'),newSite811,'chemin'),'owner',newSite811,{value:1})",/foncier privé/);
run(`var extension0=own815(seeded815('prod.boardwork',{level:1,v:'boards'}));var extensionHeld=employ814(extension0,'pause',{k:newSite811});var ext815=step(extensionHeld,{type:'eco',op:'upgrade',k:newSite811});ext815=order(ext815,'assign',newSite811,{delta:1});var extStarted815=order(ext815,'start',newSite811),extDone815=step(step(extStarted815,{type:'month'}),{type:'month'});`);
eq(run('atPlot88(extDone815.hamlet,newSite811).level'),2);
eq(run('atPlot88(extDone815.hamlet,newSite811).build86.owner'),1);
eq(run('posts815(atPlot88(extDone815.hamlet,newSite811))'),2);
eq(run('cashTotal(extDone815.hamlet)'),run('cashTotal(extension0.hamlet)'));
reject("step(field815,{type:'eco',op:'upgrade',k:newSite811})",/aménagements/);
run(`var forged815=structuredClone(factoryMonth);forged815.hamlet.enterprise815.last.sites[newSite811+':1'].sales=99999;
 var disabled815=structuredClone(factory);disabled815.hamlet.enterprise815=blankEnterprise815();
 var excess815=structuredClone(factory);excess815.hamlet.employment814.jobs.push({...factoryJobs[0],id:'2:2',rate:1});`);
reject("TLGAME.normalize(geo,forged815)",/budget du ménage/);
reject("TLGAME.normalize(geo,disabled815)",/sans régime/);
reject("TLGAME.normalize(geo,excess815)",/capacité dépassée|affecté deux fois/);
run(`var legacy815=structuredClone(payrollMonth814);delete legacy815.hamlet.enterprise815;for(const r of keys(legacy815.hamlet.market813.quotes))if(!LEGACY_GOODS815.includes(r)){delete legacy815.hamlet.market813.quotes[r];delete legacy815.hamlet.market813.last.quotes[r]}
 var oldSave815={...save814,schemaVersion:13,state:legacy815},newSave815=saveStore.normalize(oldSave815);
 var fixtureSave815=saveStore.normalize({...save814,schemaVersion:14,state:factoryMonth,name:'Exploitation privée'});`);
eq(run('newSave815.schemaVersion'),14);eq(run('newSave815.state.hamlet.enterprise815.enabled'),false);
eq(run('newSave815.state.hamlet.employment814'),run('legacy815.hamlet.employment814'));
eq(run('fixtureSave815.state.hamlet.enterprise815'),run('factoryMonth.hamlet.enterprise815'));
ok(run('MARKET_GOODS813.includes("manure")&&MARKET_GOODS813.includes("houblon")'));
if(process.env.CAPTURE815==='1'){
 run(`prepareTerrain();var canvas815=document.createElement('canvas');canvas815.width=1400;canvas815.height=1000;var capture815=(s,k,layer='')=>{gameCenter04={x:demo89.X-2,y:demo89.Y-0.65};zoom8=3;gameGrid=false;layer8=layer;drawSettlement(canvas815,s,k,TLGAME.reachable(geo,s.parcelId,s.hamlet.plots),'map')};capture815(factoryMonth,newSite811,'Emplois')`);
 fs.writeFileSync('delivery0815/TL-08.15-Atelier.jpg',run('canvas815').toBuffer('image/jpeg',92));
 run("capture815(harvest815,newSite811,'Exploitations')");
 fs.writeFileSync('delivery0815/TL-08.15-Champ.jpg',run('canvas815').toBuffer('image/jpeg',92));
 run("capture815(mineMonth815,newSite811,'Exploitations')");
 fs.writeFileSync('delivery0815/TL-08.15-Mine.jpg',run('canvas815').toBuffer('image/jpeg',92));
 fs.writeFileSync('delivery0815/TL-08.15-Partie-temoin.json',run('JSON.stringify(fixtureSave815,null,2)'));
 fs.writeFileSync('delivery0815/witness815.json',run('JSON.stringify({factory:factoryAccount,harvest:acc815(harvest815),mine:acc815(mineMonth815),livestock:acc815(livestockMonth815),sale:acc815(sold815,newSite811,1,false)},null,2)'));
}
console.log(JSON.stringify({checks:count,types:Object.keys(run('TLGAME.BUILD')).length,status:'TL-08.15 regression verified'},null,2));
