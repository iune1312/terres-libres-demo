const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const file=process.argv[2]||'delivery0817/Terres-Libres-TL-08.17.html';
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
run(`
var act816=(s,a)=>TLGAME.step(geo,s,a);
var data816={hamletName:'Hameau témoin',character:{name:'Témoin',age:26,cultureId:'vas',languageId:'vas',background:'cultivateur',origin:'locale',pronouns:'elle'}};
var make816=(scenario)=>{
 let origin=Array.from({length:geo.total},(_,k)=>k).find(k=>{
  try{TLGAME.site(geo,k);const {x,y}=TLGAME.coords(k);return x>10&&y>10&&x<310&&y<310&&Array.from({length:7},(_,i)=>i-3).every(dx=>Array.from({length:7},(_,j)=>j-3).every(dy=>!geo.inspect(TL06.idx(x+dx,y+dy)).water))}catch{return false}
 });
 let s=TLGAME.start(geo,origin,data816),h=s.hamlet,front=[origin],used=new Set(front),i=0;
 const build=(type,props={})=>{
  while(i<front.length){for(const k of TLGAME.adjacent(front[i]))if(!used.has(k)&&!geo.inspect(k).water){used.add(k);front.push(k);const p=site8({type,parcelId:k,lastWorked:-1,...props});h.plots.push(p);return k}i++}
  throw Error('Terrain test épuisé');
 };
 const key={},privateSites=[];
 const add=(name,t,p={},owner=0)=>{const k=key[name]=build(t,p);if(owner)privateSites.push([k,owner]);return k};
 const mixed=scenario==='mixed',blocked=scenario==='blocked',scarce=scenario==='scarce',pop=mixed?24:scarce?16:16;
 h.name='Témoin '+scenario;
 for(let n=3;n<=pop/4;n++)h.households.push({id:n,size:4,adults:2,cultureId:'vas',languageId:'vas'});
 add('place','place');add('barn','grenier');add('farm','agri.farm');
 for(let n=0;n<pop/4-1;n++)add('home'+n,'maison',{urbanLevel:2});
 for(let n=0;n<(scarce?1:mixed?5:6);n++)add('field'+n,'champ',{soil:74-(n%3)*3,v:n%3===0?'beans':'wheat'},mixed&&n<2?n+1:0);
 for(let n=0;n<(scarce?1:3);n++)add('garden'+n,'agri.garden',{soil:80,v:'vegetables'},mixed&&n===0?3:0);
 if(!scarce){add('pasture','agri.pasture',{soil:70,v:'meadow'});add('poultry','agri.poultry',{v:'hens',herd:3});}
 if(mixed){add('wood','bois',{left:100});add('board','prod.boardwork',{v:'boards',level:2},4);add('mill','prod.mill',{v:'hand'},5);add('bakery','prod.bakery',{v:'bread'},6)}
 h.stock.food=scarce?8:60;h.stock.wood=55;h.stock.stone=28;h.e.stock={grain:scarce?8:36,fodder:30,combustible:35,farine:12};h.e.reserve=4;h.e.money=200;h.e.auto=true;
 for(const f of h.households)h.e.families[f.id]={cash:scarce?4:90,food:0,miss:0};
 h.e.teams.forEach(t=>t.n=0);
 h.e.teams[0].n=scarce?1:mixed?3:4;h.e.teams[1].n=scarce?0:1;h.e.teams[2].n=mixed?1:0;h.e.teams[4].n=blocked?0:1;
 s=TLGAME.normalize(geo,s);s=act816(s,{type:'estate812',op:'enable'});s=act816(s,{type:'market813',op:'enable'});s=act816(s,{type:'employment814',op:'enable'});s=act816(s,{type:'enterprise815',op:'enable'});
 for(const [k,owner] of privateSites)s=act816(s,{type:'enterprise815',op:'acquire',k,owner});
 return {s,key};
};
var wealth816=h=>h.e.money+sum8(Object.values(h.e.families).map(f=>f.cash))+sum8(h.projects85.map(j=>j.escrow))+sum8(h.e.neighbors.map(b=>b.coins))+sum8(h.e.cargo.filter(q=>q.to>=0).map(q=>q.c));
var snap816=s=>{const h=s.hamlet,market=h.market813.last,sites=Object.values(h.enterprise815.last?.sites||{}),flows=market?.goods||{};
return {debt:sum8(h.households.map(f=>debt817(h,f.id))),tax:h.fiscal817.last?.income.tax||0,fee:h.fiscal817.last?.income.fee||0,repay:h.fiscal817.last?.expense.arrears||0,transport:h.fiscal817.last?.expense.transport||0,month:h.month,pop:TLGAME.population(h),morale:h.morale,miss:sum8(Object.values(h.e.families).map(f=>f.miss)),money:h.e.money,houseCash:sum8(Object.values(h.e.families).map(f=>f.cash)),poor:Object.values(h.e.families).filter(f=>!f.cash).length,wealth:wealth816(h),jobs:h.employment814.jobs.length,privateDays:sum8(sites.map(a=>a.days)),sales:sum8(sites.map(a=>a.sales)),inputs:sum8(sites.map(a=>a.inputs)),wages:sum8(sites.map(a=>a.wages)),grain:get8(h,'grain'),food:get8(h,'food'),grainPrice:quote813(h,'grain'),goods:sum8(Object.values(h.e.stock)),capacity:cap8(h),cargo:h.e.cargo.length,transit:sum8(h.e.cargo.map(q=>q.n)),market:marketUsed813(h),marketCap:marketCapacity813(h),loss:sum8(Object.values(flows).map(x=>x.lost)),wageArrears:sum8(Object.values(h.estate812.last).map(x=>x.wageDue-x.wagePaid)),plots:h.plots.length,stuck:h.plots.filter(p=>/attente|Manque|insuffisant|vacant|plein/.test(p.status||'')).length}}
var simulate816=(scenario,months=48,policy='default')=>{
 let {s,key}=make816(scenario); s=act816(s,{type:'fiscal817',op:'enable'});if(policy==='zero'){for(const k of ['rate','fee'])s=act816(s,{type:'fiscal817',op:'policy',key:k,value:0})}else if(policy==='high'){s=act816(s,{type:'fiscal817',op:'policy',key:'rate',value:30});s=act816(s,{type:'fiscal817',op:'policy',key:'fee',value:2})}let start=snap816(s),rows=[],error=null;
 for(let n=0;n<months;n++){try{s=act816(s,{type:'month'});rows.push(snap816(s))}catch(e){error={month:s.hamlet.month,message:e.message};break}}
 return {scenario,start,rows,error,end:s,key};
};
`);
let result={version:run('APP_VERSION'),scenarios:{}};const mode=process.argv[4]||'default';result.policy=mode;
for(const name of ['rural','mixed','blocked','scarce']){
 const x=run(`simulate816('${name}',48,'${mode}')`),r=x.rows,last=r.at(-1),s=x.start;
 const stats={tax:r.reduce((a,b)=>a+b.tax,0),fees:r.reduce((a,b)=>a+b.fee,0),repaid:r.reduce((a,b)=>a+b.repay,0),transport:r.reduce((a,b)=>a+b.transport,0),finalDebt:last?.debt,months:r.length,error:x.error,missed: r.reduce((a,b)=>a+b.miss,0),demand:r.reduce((a,b)=>a+b.pop,0),peakTransit:Math.max(s.transit,...r.map(b=>b.transit)),peakCargo:Math.max(s.cargo,...r.map(b=>b.cargo)),peakMarket:Math.max(s.market,...r.map(b=>b.market)),wageArrears:r.reduce((a,b)=>a+b.wageArrears,0),loss:r.reduce((a,b)=>a+b.loss,0),sales:r.reduce((a,b)=>a+b.sales,0),wealthDelta:last?last.wealth-s.wealth:0,final:last};
 result.scenarios[name]={stats,start:s,rows:r};console.log(name,JSON.stringify(stats));
 if(process.env.WITNESS817==='1'&&(name==='rural'||name==='mixed')){
  context.longEnd=x.end;
  const raw=run('JSON.stringify(saveStore.normalize({kind:SOLO.TYPE,schemaVersion:SOLO.VERSION,id:"81781781781781781781781781781781",revision:1,name:"Bourg témoin après quatre ans",createdAt:"2026-12-30T00:00:00.000Z",updatedAt:"2026-12-30T00:00:00.000Z",world:{id:geo.id,revision:geo.revision},state:longEnd}))');
  if(name==='mixed')fs.writeFileSync('delivery0817/TL-08.17-Partie-temoin.json',raw);
  run("prepareTerrain();var canvas816=document.createElement('canvas');canvas816.width=1400;canvas816.height=1000;gameCenter04=TLGAME.coords(longEnd.parcelId);zoom8=1.6;gameGrid=false;layer8='Exploitations';drawSettlement(canvas816,longEnd,longEnd.parcelId,TLGAME.reachable(geo,longEnd.parcelId,longEnd.hamlet.plots),'map')");
  fs.writeFileSync('delivery0817/TL-08.17-'+(name==='mixed'?'Bourg':'Village')+'.jpg',run('canvas816').toBuffer('image/jpeg',92));
 }
}
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(result,null,2));
