/* TL-08.15 — privately financed productive parcels; shared market, jobs, construction and transport. */
const enterpriseOn815=h=>h.enterprise815?.enabled===true;
const productiveType815=t=>!!rural8[alias8[t]||t]&&!['farm','storage'].includes(rural8[alias8[t]||t].role);
const privateType815=t=>t==='maison'||productiveType815(t);
const enterpriseOwner815=(h,p)=>enterpriseOn815(h)&&p&&productiveType815(p.type)?p.build86?.owner||0:0;
const enterpriseSite815=(h,p)=>!!enterpriseOwner815(h,p);
const siteRole815=p=>'site:'+kind8(p)+':'+p.v;
const professionSites815=()=>Object.fromEntries(entries(rural8).filter(([t,d])=>productiveType815(t)).flatMap(([t,d])=>entries(d.variants).map(([v,n])=>['site:'+t+':'+v,n])));
const jobsAt815=(h,k)=>employmentOn814(h)?h.employment814.jobs.filter(j=>j.k===k):[];
const posts815=p=>productiveType815(p.type)&&job8(p)===3?Math.min(3,p.level):1;
const blankEnterprise815=()=>({enabled:false,current:null,last:null});
const period815=month=>({month,sites:{}});
const flows815=['sales','inputs','wages','maintenance','investment','refund','days','batches'];
const blankSite815=(k,owner)=>({k,owner,...Object.fromEntries(flows815.map(f=>[f,0])),produced:{},sold:{}});
function account815(h,k,owner){
 if(!enterpriseOn815(h)||!owner)return null;
 return h.enterprise815.current.sites[k+':'+owner]??=blankSite815(k,owner);
}
function flow815(h,k,owner,field,n){
 if(!n||!enterpriseOn815(h)||!owner)return;
 const a=account815(h,k,owner);a[field]+=n;
 check8(Number.isSafeInteger(a[field])&&a[field]<=1000000000,'Plafond du bilan d’exploitation');
}
function goods815(h,k,owner,field,r,n){
 if(!n||!enterpriseOn815(h)||!owner)return;
 const a=account815(h,k,owner),rr=canonical84(r);a[field][rr]=(a[field][rr]||0)+n;check8(a[field][rr]<=1000000000,'Plafond de production');
}
function normalizeEnterprise815(h,raw,g){
 const v=raw??blankEnterprise815();
 check8(v&&typeof v==='object'&&!Array.isArray(v),'Registre d’exploitations invalide');bool8(v.enabled,'Régime d’exploitations invalide');
 const owns=h.plots.some(p=>productiveType815(p.type)&&p.build86?.owner)||h.projects85.some(j=>productiveType815(j.building)&&j.owner);
 if(!v.enabled){check8(!owns&&v.current===null&&v.last===null,'Exploitation privée sans régime économique');return blankEnterprise815()}
 check8(h.employment814?.enabled&&marketOn813(h),'Exploitation privée sans emploi individuel');
 const norm=(a,last)=>{
  check8(a&&a.month===h.month-(last?1:0)&&a.sites&&typeof a.sites==='object'&&!Array.isArray(a.sites)&&keys(a.sites).length<=10000,'Bilan d’exploitation invalide');
  const z=period815(a.month);
  for(const [id,x] of entries(a.sites)){
   const k=int8(x.k,0,g.total-1,'Adresse d’exploitation invalide'),owner=int8(x.owner,1,h.households.length,'Exploitant inconnu');check8(id===k+':'+owner,'Clé d’exploitation incohérente');
   const row=blankSite815(k,owner);for(const f of flows815)row[f]=int8(x[f],0,1000000000,'Flux d’exploitation invalide');
   for(const f of ['produced','sold']){check8(x[f]&&typeof x[f]==='object'&&!Array.isArray(x[f]),'Production invalide');for(const [r,n] of entries(x[f])){check8(marketGood813(r),'Marchandise d’exploitation inconnue');row[f][r]=int8(n,1,1000000000,'Volume invalide')}}
   z.sites[id]=row;
  }
  for(const f of h.households){const a=Object.values(z.sites).filter(x=>x.owner===f.id),l=(last?h.estate812.last:h.estate812.current)[f.id];if(!a.length)continue;
   check8(l&&sum8(a.map(x=>x.sales))<=l.sales&&sum8(a.map(x=>x.inputs))<=-l.inputs&&sum8(a.map(x=>x.wages))<=-l.services&&sum8(a.map(x=>x.maintenance))<=-l.maintenance&&sum8(a.map(x=>x.investment))<=-l.investment&&sum8(a.map(x=>x.refund))<=l.refund,'Bilan d’exploitation incompatible avec le budget du ménage');
  }
  return z;
 };
 return {enabled:true,current:norm(v.current,false),last:v.last===null?null:norm(v.last,true)};
}
function closeEnterprise815(h){if(enterpriseOn815(h)){h.enterprise815.last=h.enterprise815.current;h.enterprise815.current=period815(h.month+1)}}
function acquisition815(s,p){
 const l=currentLife87(s.hamlet,p);
 return Math.max(2,Math.ceil((l.wood*price812('wood')+l.stone*price812('stone')+4)*Math.max(.25,condition87(p)/1000)+p.herd*4));
}
function enterpriseAction815(g,s,a,note){
 const h=s.hamlet;
 if(a.op==='enable'){check8(employmentOn814(h),'Ouvrez d’abord l’emploi individuel');check8(!enterpriseOn815(h),'Exploitations privées déjà ouvertes');h.enterprise815={enabled:true,current:period815(h.month),last:null};note(h,'Exploitations privées autorisées : acquisition ou construction financée par les ménages.');return}
 check8(enterpriseOn815(h)&&a.op==='acquire','Ordre d’exploitation inconnu');
 const k=int8(a.k,0,g.total-1,'Adresse invalide'),p=h.plots.find(p=>p.parcelId===k),owner=int8(a.owner,1,h.households.length,'Ménage inconnu');
 check8(p&&productiveType815(p.type)&&!p.build86?.owner&&!projectAt85(h,k)&&!p.life87?.protected&&!p.life87?.abandoned,'Installation non cessible');
 const cost=acquisition815(s,p);check8(cash86(h,owner)>=cost&&cash86(h,0)+cost<=1000000000,'Fonds d’acquisition insuffisants');
 transfer812(h,owner,0,cost,'investment','other');flow815(h,k,owner,'investment',cost);
 p.build86=p.build86?{...p.build86,owner}:{owner,tech:'basic',quality:55,resistance:65,paid:0};
 delete p.dedicated;
 note(h,'Cession de '+siteName84(p)+' au ménage '+owner+' · '+cost+' d.');
 matchEmployment814(s,note);
}
// Plan the real seasonal operation, without changing the parcel or consuming goods.
function planEnterprise815(s,p){
 const h=s.hamlet,m=h.month%12,t=kind8(p),v=p.v,i=job8(p),q=recipe8(p),patch={},input={},out={};
 let status='',cost=q?.work||3;
 if(i===0&&v==='fallow')return {status:'Jachère',patch:{soil:Math.min(100,p.soil+2)}};
 if(i===0&&p.sown&&m>=8)return {status:'Moisson perdue',patch:{sown:false}};
 if(t==='agri.field'){
  if(!p.sown){if(m>2)return {status:'Semis en mars–mai'};input.grain=2;patch.sown=true;status='Semé'}
  else if(m<5)return {status:'En croissance'};
  else{const n=Math.round((22+p.soil*.34)*(weather8(s,h.month)==='Sec'&&!p.irrigated?.72:1)*(v==='rye'?1.04:1))+(s.character.background==='cultivateur'?3:0);
   out[['beans','peas'].includes(v)?'legumes':v==='hops'?'houblon':v==='barley'?'orge':v==='oats'?'fodder':'grain']=n;out.fodder=5;patch.sown=false;patch.soil=Math.min(100,Math.max(20,p.soil+(['beans','peas'].includes(v)?7:-6)))}
 }else if(i===0){
  if(t==='agri.garden'&&m<9)out[v]=Math.max(3,Math.round(p.soil/10))*p.level;
  else if(t==='agri.pasture'&&m<9)out.fodder=10*p.level;
  else if(t==='agri.apiary'&&m===5)out.honey=8;
  else if(['agri.orchard','agri.vine'].includes(t)&&m===6&&p.age>=12)out[t==='agri.vine'?'grapes':v==='apple'?'apple':'fruit']=24;
  else return {status:p.age<12&&['agri.vine','agri.orchard'].includes(t)?'Plantation immature':'Hors saison'};
 }else if(i===1){
  if(!p.herd)return {status:'Acheter du cheptel'};
  input.fodder=Math.ceil(p.herd/2);const herd=p.herd+(m===1&&p.herd>=2&&p.herd<animals8[v]*p.level?1:0);patch.herd=herd;
  out.manure=1;if(v==='sheep'&&m===2)out.wool=herd*3;
  if(['hens','geese'].includes(v))out.eggs=herd;
  if(['cattle','goats'].includes(v)&&m<8)out.milk=3*herd;
 }else if(q){
  if(v==='animal'){
   const ox=h.plots.find(x=>x.v==='oxen'&&x.herd>=2&&enterpriseOwner815(h,x)===enterpriseOwner815(h,p)&&!x.stop&&usable87(x)&&!activeWork87(h,x.parcelId));
   if(!ox||h.plots.some(x=>x.parcelId<p.parcelId&&x.type==='prod.mill'&&x.v==='animal'&&enterpriseOwner815(h,x)===enterpriseOwner815(h,p)&&!x.stop&&usable87(x)))return {status:'Attelage privé indisponible'};
  }
  if(v==='wind'&&weather8(s,h.month)==='Sec')return {status:'Vent insuffisant'};
  Object.assign(input,q.inputs);Object.assign(out,q.outputs);
  if(q.deposit){if(p.left<out[q.deposit])return {status:'Épuisé'};patch.left=p.left-out[q.deposit];if(t==='land.wood')out.tanin=1}
 }else return {status:'Sans activité productive'};
 const produced=wearOutput87(p,out);
 return {input,out:produced,patch,cost,delay:q?.delay||0,status,margin:i>=2};
}
function pending815(h,p){
 const lots=h.e.cargo.filter(q=>q.seller812&&q.k===p.parcelId),offers=h.market813.offers.filter(o=>o.k===p.parcelId);
 return {n:sum8([...lots,...offers].map(o=>o.n)),lots:lots.length};
}
function canHire815(s,p,id,pressure){
 const h=s.hamlet,plan=planEnterprise815(s,p);
 if(!plan.cost)return false;
 const j={id,rate:wage814(h,p,id,pressure)},owner=enterpriseOwner815(h,p);
 let cost=due814(j,plan.cost);
 for(const [r,n] of entries(plan.input)){let left=n;
  for(const x of options813(h,canonical84(r),owner)){const q=Math.min(left,availableSale813(h,x,owner));cost+=q*x.c;left-=q;if(!left)break}
  if(left)return false;
 }
 return cost<=cash86(h,owner)&&(!plan.margin||sum8(entries(plan.out).map(([r,n])=>n*quote813(h,r)))>=cost);
}
function tickEnterprise815(s,p,ship){
 const h=s.hamlet,i=job8(p),pending=pending815(h,p),plan=planEnterprise815(s,p);
 if(!plan.cost){Object.assign(p,plan.patch||{});p.status=plan.status;return}
 const jobs=jobsAt815(h,p.parcelId);
 if(!jobs.length){p.status='Poste privé vacant';return}
 // Backpressure: one outstanding industrial production cycle. Seasonal crops and
 // livestock may still work until a bounded on-site queue is full.
 if((i>=2&&pending.n)||(i===0&&keys(plan.out).length&&pending.n>=120)){p.status='Marchandises en attente de débouché';return}
 // Livestock continues to consume feed even if manure / milk cannot be dispatched.
 let total={},worked=0;
 for(const j of jobs.slice(0,posts815(p))){
  const a=worked?planEnterprise815(s,p):plan;if(!a.cost)break;
  const output=i===1&&pending.n>=120?{}:a.out;
  if(a.cost>workDays814||!prepareInputs813(h,p,a.input,a.cost,{job:j,out:output,allowPending:true,allowLoss:!a.margin}))break;
  Object.assign(p,a.patch);if(i===1&&pending.n>=120)for(const [r,n] of entries(a.out))goodFlow813(h,canonical84(r),'lost',n);for(const [r,n] of entries(output))total[r]=(total[r]||0)+n;
  flow815(h,p.parcelId,j.owner,'batches',1);worked++;p.lastWorked=h.month;
 }
 if(worked){if(keys(total).length)ship(p,total,plan.delay);p.status=keys(total).length?fmt8(total):plan.status||(i===1&&pending.n>=120?'Cheptel nourri · débouchés saturés':'Activité réalisée')}
}
function privateOrder815(s,a,p){
 const h=s.hamlet,owner=enterpriseOwner815(h,p),k=p.parcelId;
 check8(!projectAt85(h,k),'Chantier réservé sur cette installation');
 if(a.op==='assign')throw Error('Les postes privés utilisent les contrats individuels');
 if(a.op==='herd'){
  check8(job8(p)===1,'Enclos inconnu');const b=h.e.neighbors.find(b=>active8(h,b)&&b.livestock>0);
  check8(b&&cash86(h,owner)>=4&&p.herd<animals8[p.v]*p.level,'Enclos plein ou fonds insuffisants');
  changeCash86(h,owner,-4,'investment');flow815(h,k,owner,'investment',4);b.coins+=4;b.livestock--;p.herd++;return true;
 }
 if(a.op==='meat'){
  check8(job8(p)===1&&p.herd>0,'Aucune bête');check8(TLGAME.remaining(h)>0,'Aucun adulte libre pour l’abattage');
  check8(pending815(h,p).n<120,'Marchandises en attente');
  h.labourUsed++;p.herd--;
  for(const [r,n] of entries({meat:6,peaux:1,suif:2})){h.e.cargo.push({from:siteName84(p),r,n,eta:route8(s,k).months,to:-1,k,seller812:owner});goods815(h,k,owner,'produced',r,n)}
  return true;
 }
 if(a.op==='manure'){
  check8(job8(p)===0,'Fumure réservée aux cultures');let n=2,total=0;const plan=[];
  for(const x of options813(h,'manure',owner)){const m=Math.min(n,availableSale813(h,x,owner));if(m){plan.push([x,m]);total+=m*x.c;n-=m}if(!n)break}
  check8(!n&&cash86(h,owner)>=total,'Fumier ou deniers insuffisants');
  for(const [x,m] of plan)purchase813(h,x,owner,m,'inputs','work');flow815(h,k,owner,'inputs',total);purgeOffers813(h);p.soil=Math.min(100,p.soil+12);return true;
 }
 return false;
}
const enterpriseButton815=(label,op,data={})=>'<button data-action="'+esc(JSON.stringify({type:'enterprise815',op,...data}))+'">'+esc(label)+'</button>';
const net815=a=>a.sales-a.inputs-a.wages-a.maintenance;
function statement815(a){return !a?'<p>Aucun mouvement enregistré.</p>':'<dl class="facts"><dt>Ventes encaissées</dt><dd>'+a.sales+' d</dd><dt>Intrants</dt><dd>'+a.inputs+' d</dd><dt>Salaires</dt><dd>'+a.wages+' d</dd><dt>Entretien</dt><dd>'+a.maintenance+' d</dd><dt>Solde d’exploitation</dt><dd>'+money812(net815(a))+'</dd><dt>Investissements nets</dt><dd>'+money812(a.refund-a.investment)+'</dd><dt>Journées réellement travaillées</dt><dd>'+a.days+'</dd><dt>Production expédiée</dt><dd>'+esc(fmt8(a.produced))+'</dd><dt>Marchandises vendues</dt><dd>'+esc(fmt8(a.sold))+'</dd></dl>'}
function plotEnterprise815(s,p){
 const h=s.hamlet;if(!productiveType815(p.type)||!enterpriseOn815(h))return '';
 const owner=enterpriseOwner815(h,p),k=p.parcelId;
 if(!owner){if(p.life87?.protected||p.life87?.abandoned||projectAt85(h,k))return '';
  const c=acquisition815(s,p);return box8('Exploitation communale','<p>Cession au prix de '+c+' d, cheptel compris. Le ménage finance ensuite intrants, salaires et travaux.</p><details><summary>Céder à un ménage</summary>'+h.households.map(f=>cash86(h,f.id)>=c?enterpriseButton815('Ménage '+f.id+' · '+cash86(h,f.id)+' d','acquire',{k,owner:f.id}):'<p>Ménage '+f.id+' · fonds insuffisants ('+cash86(h,f.id)+' d)</p>').join('')+'</details>');
 }
 const v=h.enterprise815,jobs=jobsAt815(h,k),a=v.current.sites[k+':'+owner],l=v.last?.sites[k+':'+owner],pending=pending815(h,p),paused=h.employment814.paused.includes(k);
 return box8('Exploitation du ménage '+owner,'<p>Trésorerie familiale disponible : '+cash86(h,owner)+' d · '+jobs.length+' / '+posts815(p)+' postes occupés · '+pending.n+' unités en transit ou en vente.</p>'+jobs.map(j=>'<p>'+workerLabel814(j.id)+' · '+(j.rate?j.rate+' d / 4 jours':'À son compte')+' · '+skillRank814(xp814(h,j.id,j.role))+'</p>').join('')+employmentButton814(paused?'Rouvrir le recrutement':'Suspendre le recrutement',paused?'resume':'pause',{k})+'<h4>Dernier mois</h4>'+statement815(l)+'<details><summary>Mois actuel</summary>'+statement815(a)+'</details><p>Le stock reste privé jusqu’à son achat ou son utilisation par le ménage. Aucun revenu n’est crédité à l’expédition.</p>'+link8('Exploitations'));
}
function enterprisesPanel815(s){
 const h=s.hamlet;
 if(!enterpriseOn815(h))return box8('Exploitations privées',employmentOn814(h)?'<p>Autoriser les ménages à financer et exploiter leurs parcelles agricoles et industrielles. Cette ouverture est irréversible pour la partie.</p>'+enterpriseButton815('Ouvrir les exploitations privées','enable'):'<p>Activez d’abord l’emploi individuel.</p>'+link8('Métiers'));
 const plots=h.plots.filter(p=>productiveType815(p.type)),owned=plots.filter(p=>enterpriseSite815(h,p)),a=Object.values(h.enterprise815.last?.sites||{}),current=Object.values(h.enterprise815.current.sites);
 return box8('Exploitations privées · '+owned.length,'<p>'+sum8(owned.map(p=>jobsAt815(h,p.parcelId).length))+' emplois · '+sum8(owned.map(p=>pending815(h,p).n))+' unités en attente · '+sum8(a.map(x=>x.sales))+' d encaissés le mois dernier.</p><p>Résultat encaissé hors investissements : '+money812(sum8(a.map(net815)))+'. Le compte par parcelle est une ventilation du budget familial, pas une seconde caisse.</p>'+owned.map(p=>'<button class="buy8" data-site="'+p.parcelId+'"><b>'+esc(siteName84(p))+'</b><small>Ménage '+enterpriseOwner815(h,p)+' · '+jobsAt815(h,p.parcelId).length+'/'+posts815(p)+' postes · '+esc(p.status)+'</small></button>').join('')+(!owned.length?'<p>Choisissez une installation communale existante à céder, ou attribuez un ménage maître d’ouvrage à un nouveau chantier productif.</p>':''))+box8('Installations communales cessibles',plots.filter(p=>!p.build86?.owner&&!projectAt85(h,p.parcelId)&&!p.life87?.protected&&!p.life87?.abandoned).map(p=>'<button class="buy8" data-site="'+p.parcelId+'"><b>'+esc(siteName84(p))+'</b><small>'+acquisition815(s,p)+' d · voir le dossier</small></button>').join('')||'<p>Aucune installation disponible.</p>');
}
