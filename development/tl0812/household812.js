/* TL-08.12 — one treasury, one household balance, residential occupancy & actual transactions. */
const FLOW812=['wages','rentIn','rentOut','food','sales','inputs','services','investment','maintenance','refund','other'];
const STATS812=['wageDue','wagePaid','rentDue','foodBought','relief','ownFood'];
const zeroLedger812=(cash,month)=>({month,opening:cash,...Object.fromEntries([...FLOW812,...STATS812].map(k=>[k,0]))});
const active812=h=>h.estate812?.enabled===true;
const price812=r=>price8[canonical84(r)]??({eau:1,combustible:1,fodder:1,vegetables:2,legumes:2,milk:2,eggs:2,apple:2,fruit:2,honey:3,grapes:2}[canonical84(r)]??1);
const capHouse812=p=>p?.type==='maison'&&!p.life87?.abandoned?Math.max(0,Math.floor((4*lev04(p)-(activeTrade84(p)?4:0))*Math.min(1,condition87(p)/750))):0;
function homes812(s){
 const h=s.hamlet,all=[{k:s.parcelId,owner:0,cap:8,rent:0}],rates=h.estate812?.rates||{};
 for(const p of h.plots){const cap=capHouse812(p);if(!cap)continue;const owner=p.build86?.owner||0;all.push({k:p.parcelId,owner,cap,rent:owner?(rates[p.parcelId]??2):0})}
 return all.sort((a,b)=>a.k-b.k);
}
function occupants812(s){
 const h=s.hamlet,by=new Map(homes812(s).map(x=>[x.k,{...x,used:0,ids:[]}]));
 for(const f of h.households){const x=by.get(h.estate812?.homes[f.id]);if(x){x.used+=f.size;x.ids.push(f.id)}}
 return by;
}
function reconcile812(s){
 const h=s.hamlet,v=h.estate812;if(!active812(h))return;
 const all=homes812(s),available=new Map(all.map(x=>[x.k,x.cap])),by=new Map(all.map(x=>[x.k,x])),next={};
 const put=(f,x)=>{next[f.id]=x.k;available.set(x.k,available.get(x.k)-f.size)};
 // Keep existing valid tenancies first. No displacement just because an owner has a new preference.
 for(const f of h.households){const x=by.get(v.homes[f.id]);if(x&&(available.get(x.k)??0)>=f.size)put(f,x)}
 // Newly unassigned owners take vacant rooms in their own property first.
 for(const f of h.households)if(next[f.id]===undefined){const x=all.find(x=>x.owner===f.id&&available.get(x.k)>=f.size);if(x)put(f,x)}
 for(const f of h.households)if(next[f.id]===undefined){
  const valid=all.filter(x=>available.get(x.k)>=f.size&&(x.owner===0||x.owner===f.id||x.rent<=cash86(h,f.id)));
  valid.sort((a,b)=>Number(b.owner===f.id)-Number(a.owner===f.id)||a.rent-b.rent||Number(a.k===s.parcelId)-Number(b.k===s.parcelId)||a.k-b.k);
  if(valid.length)put(f,valid[0]);else next[f.id]=null;
 }
 v.homes=next;
 // Retire obsolete rent settings; the rates are permissions on existing private residences only.
 v.rates=Object.fromEntries(entries(v.rates).filter(([k])=>h.plots.some(p=>String(p.parcelId)===k&&p.type==='maison'&&p.build86?.owner)));
}
function arrivalSpace812(s){
 if(!active812(s.hamlet))return true;
 return [...occupants812(s).values()].some(x=>x.cap-x.used>=4&&(!x.owner||x.rent===0));
}
function normalizeLedger812(raw,cash,month,last=false){
 const l=raw??zeroLedger812(cash,month);check8(l&&typeof l==='object'&&!Array.isArray(l),'Budget familial invalide');
 const result={month:int8(l.month,0,month,'Date de budget invalide'),opening:int8(l.opening,0,1000000000,'Solde initial invalide')};
 for(const k of FLOW812)result[k]=int8(l[k],-1000000000,1000000000,'Flux familial invalide');
 for(const k of STATS812)result[k]=int8(l[k],0,1000000000,'Indicateur familial invalide');
 for(const k of ['wages','rentIn','sales','refund'])check8(result[k]>=0,'Recette familiale négative');
 for(const k of ['rentOut','food','inputs','services','investment','maintenance'])check8(result[k]<=0,'Dépense familiale positive');
 check8(result.wagePaid<=result.wageDue&&result.wagePaid<=result.wages&&-result.rentOut<=result.rentDue&&-result.food===result.foodBought*price812('food'),'Détail des paiements incohérent');
 const balance=result.opening+sum8(FLOW812.map(k=>result[k]));
 if(last){result.closing=int8(l.closing,0,1000000000,'Solde final invalide');check8(balance===result.closing&&result.month<month,'Bilan familial déséquilibré ou mal daté')}
 else check8(balance===cash&&result.month===month,'Budget courant déséquilibré ou mal daté');
 return result;
}
function normalizeEstate812(s,raw,g){
 const h=s.hamlet,v=raw??{enabled:false,homes:{},rates:{},current:{},last:{}};
 check8(v&&typeof v==='object'&&!Array.isArray(v),'Registre résidentiel invalide');bool8(v.enabled,'Régime résidentiel invalide');
 const out={enabled:v.enabled,homes:{},rates:{},current:{},last:{}};
 for(const k of ['homes','rates','current','last'])check8(v[k]&&typeof v[k]==='object'&&!Array.isArray(v[k]),'Registre des ménages invalide');
 const ids=new Set(h.households.map(f=>String(f.id)));
 for(const [id,k] of entries(v.homes)){check8(ids.has(id),'Occupant inconnu');out.homes[id]=k===null?null:int8(k,0,g.total-1,'Adresse invalide')}
 for(const [k,n] of entries(v.rates)){check8(/^(0|[1-9][0-9]*)$/.test(k),'Adresse de loyer invalide');int8(Number(k),0,g.total-1,'Adresse de loyer invalide');out.rates[k]=int8(n,0,12,'Loyer invalide')}
 for(const reg of ['current','last'])for(const [id,l] of entries(v[reg]))check8(ids.has(id),'Compte familial inconnu');
 if(!v.enabled){check8(!keys(v.homes).length&&!keys(v.rates).length&&!keys(v.current).length&&!keys(v.last).length&&!h.e.cargo.some(q=>q.seller812),'Régime inactif incohérent');return out}
 for(const f of h.households){out.current[f.id]=normalizeLedger812(v.current[f.id],cash86(h,f.id),h.month);if(v.last[f.id])out.last[f.id]=normalizeLedger812(v.last[f.id],0,h.month,true)}
 return out;
}
function ledger812(h,id){return h.estate812.current[id]??=(zeroLedger812(cash86(h,id),h.month))}
function record812(h,id,kind,n){
 if(!active812(h)||!id||!n)return;check8(FLOW812.includes(kind)||STATS812.includes(kind),'Flux inconnu');const l=ledger812(h,id);l[kind]+=n;check8(Number.isSafeInteger(l[kind])&&Math.abs(l[kind])<=1000000000,'Plafond du budget familial');
}
function transfer812(h,a,b,n,outKind,inKind){
 if(!n||a===b)return;changeCash86(h,a,-n,outKind);changeCash86(h,b,n,inKind);
}
function closeLedgers812(h){
 if(!active812(h))return;
 for(const f of h.households){const l=ledger812(h,f.id),cash=cash86(h,f.id);h.estate812.last[f.id]={...l,closing:cash};h.estate812.current[f.id]=zeroLedger812(cash,h.month+1)}
}
// The productive team membership is determined before work. Named construction and
// training assignments are excluded; anonymous individual actions occupy the tail.
function teamRoster812(h){
 const busy=new Set([...h.training86,...projectCrew86(h).map(w=>w.id)]);
 const unreserved=adultIds86(h).filter(id=>!busy.has(id));
 const anonymous=Math.max(0,h.labourUsed-h.training86.length);
 const valid=unreserved.slice(0,Math.max(0,unreserved.length-anonymous));
 let pos=0;return h.e.teams.map(t=>{const out=valid.slice(pos,pos+t.n);pos+=t.n;return out});
}
function payroll812(h,roster){
 if(!active812(h))return;
 for(let i=0;i<roster.length;i++){
  const ids=roster[i],days=h.e.teams[i].days;if(!ids.length||!days)continue;
  const per=Math.floor(days/ids.length),rem=days%ids.length;
  for(let n=0;n<ids.length;n++){
   const id=familyId86(ids[n]),due=Math.ceil((per+(n<rem?1:0))/4),pay=Math.min(cash86(h,0),due);
   record812(h,id,'wageDue',due);record812(h,id,'wagePaid',pay);transfer812(h,0,id,pay,'other','wages');
  }
 }
}
function workshopOwner812(h,p){return active812(h)&&activeTrade84(p)?p.build86?.owner||0:0}
function privateBatch812(h,p,input,cost){
 const owner=workshopOwner812(h,p);if(!owner)return true;
 if(h.e.cargo.some(q=>q.seller812&&q.k===p.parcelId)){p.status='Lot privé en attente d’achat';return false}
 const materials=sum8(entries(input).map(([r,n])=>n*price812(r))),service=Math.ceil(cost/4);
 if(cash86(h,owner)<materials+service){p.status='Capital d’exploitation insuffisant';return false}
 transfer812(h,owner,0,materials,'inputs','other');transfer812(h,owner,0,service,'services','other');return true;
}
function receivePrivate812(h,q){
 if(!q.seller812)return true;
 const cost=q.n*price812(q.r);if(cash86(h,0)<cost)return false;
 transfer812(h,0,q.seller812,cost,'other','sales');return true;
}
function householdMeals812(s,monthlyHomes){
 const h=s.hamlet,need=TLGAME.population(h),homes=monthlyHomes||occupants812(s),order=h.households.map((_,j)=>h.households[(j+h.month)%h.households.length]);
 let served=0;
 for(const f of order){const r=family86(h,f.id),own=Math.min(f.size,r.food);r.food-=own;served+=own;record812(h,f.id,'ownFood',own);
  const qty=Math.min(f.size-own,h.stock.food),buy=Math.min(qty,Math.floor(cash86(h,f.id)/price812('food'))),relief=qty-buy;
  transfer812(h,f.id,0,buy*price812('food'),'food','other');record812(h,f.id,'foodBought',buy);record812(h,f.id,'relief',relief);
  h.stock.food-=qty;served+=qty;r.miss=f.size-own-qty;
 }
 // Rental payment follows subsistence; no eviction, automatic credit or invented funds.
 for(const f of order){const x=[...homes.values()].find(x=>x.ids.includes(f.id));if(!x||!x.owner||x.owner===f.id||!x.rent)continue;
  record812(h,f.id,'rentDue',x.rent);const n=Math.min(x.rent,cash86(h,f.id));transfer812(h,f.id,x.owner,n,'rentOut','rentIn');
 }
 // A household can buy a small reserve only from public surplus and after rent.
 for(const f of order){const r=family86(h,f.id),n=Math.max(0,Math.min(f.size-r.food,h.stock.food-need,Math.floor((cash86(h,f.id)-4)/price812('food'))));if(!n)continue;
  transfer812(h,f.id,0,n*price812('food'),'food','other');record812(h,f.id,'foodBought',n);h.stock.food-=n;r.food+=n;
 }
 return served;
}
function estateAction812(g,s,a,note){
 const h=s.hamlet,v=h.estate812;
 if(a.op==='enable'){check8(!v.enabled,'Économie familiale déjà active');v.enabled=true;for(const f of h.households)v.current[f.id]=zeroLedger812(cash86(h,f.id),h.month);reconcile812(s);note(h,'Économie familiale activée : logements et budgets individualisés.');return}
 check8(active812(h),'Activez d’abord l’économie familiale');
 if(a.op==='rent'){
  const p=atPlot88(h,int8(a.k,0,g.total-1,'Parcelle invalide'));check8(p?.type==='maison'&&p.build86?.owner,'Le loyer concerne un logement privé');
  v.rates[p.parcelId]=int8(a.value,0,12,'Loyer invalide');note(h,'Loyer résidentiel fixé à '+a.value+' d par ménage et par mois.');return;
 }
 check8(a.op==='move','Ordre résidentiel inconnu');
 const f=h.households.find(f=>f.id===a.id),x=occupants812(s).get(a.k);
 check8(f&&x&&v.homes[f.id]!==a.k&&x.cap-x.used>=f.size,'Logement ou capacité indisponible');
 check8(!x.owner||x.owner===f.id||cash86(h,f.id)>=x.rent,'Le ménage ne peut pas payer le loyer');
 v.homes[f.id]=a.k;note(h,'Ménage '+f.id+' : adresse résidentielle modifiée.');
}
const money812=n=>(n>0?'+':'')+n+' d';
function homeLabel812(s,x,id){if(!x)return 'Sans adresse attribuée';if(x.k===s.parcelId)return 'Campement communal';const p=TLGAME.coords(x.k);return (x.owner===id?'Propriétaire occupant':x.owner?'Locataire':'Logement communal')+' · '+p.x+', '+p.y}
function householdPanel812(s){
 const h=s.hamlet,v=h.estate812;
 if(!active812(h))return box8('Économie familiale','<p>Attribuez les logements et activez les paiements des ménages. Les anciennes règles restent en place avant activation ; ce changement est irréversible pour cette partie (exportez une sauvegarde si nécessaire).</p><button data-action="'+esc(JSON.stringify({type:'estate812',op:'enable'}))+'">Activer l’économie familiale</button>');
 const by=occupants812(s);let homeless=h.households.filter(f=>v.homes[f.id]===null);
 const names={wages:'Salaires',rentIn:'Loyers reçus',rentOut:'Loyers payés',food:'Achats de vivres',sales:'Ventes du commerce',inputs:'Intrants professionnels',services:'Services de travail',investment:'Investissements',maintenance:'Entretien',refund:'Restitutions',other:'Autres mouvements'};
 const statement=l=>l?'<p>Solde initial '+l.opening+' d · solde final '+l.closing+' d</p><dl class="facts">'+FLOW812.filter(k=>l[k]).map(k=>'<dt>'+names[k]+'</dt><dd>'+money812(l[k])+'</dd>').join('')+'</dl><p>'+l.foodBought+' vivres achetés · '+l.relief+' vivres de secours'+(l.rentDue>Math.abs(l.rentOut)?' · Loyer non payé : '+(l.rentDue-Math.abs(l.rentOut))+' d':'')+(l.wageDue>l.wagePaid?' · Salaires de production non réglés : '+(l.wageDue-l.wagePaid)+' d':'')+'</p>':'<p>Le premier bilan sera disponible au prochain mois.</p>';
 return box8('Logements et budgets','<p>'+h.households.length+' ménages · '+homeless.length+' sans adresse attribuée · '+sum8(householdsCash812(h))+' d d’épargne totale.</p>'+h.households.map(f=>{
  const x=by.get(v.homes[f.id]),r=(h.e.families[f.id]??{food:0,cash:0,miss:0}),l=v.last[f.id],choices=[...by.values()].filter(y=>y.k!==x?.k&&y.cap-y.used>=f.size&&(!y.owner||y.owner===f.id||cash86(h,f.id)>=y.rent)).slice(0,24);
  return '<details><summary>Ménage '+f.id+' · '+r.cash+' d · '+esc(homeLabel812(s,x,f.id))+'</summary><p>'+f.size+' personnes · '+r.food+' vivres personnels · '+r.miss+' besoins non couverts</p>'+(x&&x.k!==s.parcelId?'<button data-site="'+x.k+'">Voir le logement</button>':'')+(x?.owner&&x.owner!==f.id?'<p>Loyer : '+x.rent+' d/mois.</p>':'')+'<h4>Dernier mois</h4>'+statement(l)+'<h4>Mouvements du mois en cours</h4><p>'+money812(sum8(FLOW812.map(k=>v.current[f.id][k])))+' · solde '+r.cash+' d</p>'+(choices.length?'<details><summary>Changer d’adresse</summary>'+choices.map(y=>'<button class="buy8" data-action="'+esc(JSON.stringify({type:'estate812',op:'move',id:f.id,k:y.k}))+'">'+esc(homeLabel812(s,y,f.id))+(y.owner&&y.owner!==f.id?' · '+y.rent+' d/mois':'')+'</button>').join('')+'</details>':'')+'</details>';
 }).join('')+'<p>Les rations de secours restent gratuites si le foyer manque de deniers. Les loyers non payés ne sont pas transformés en dettes automatiques.</p>');
}
function householdsCash812(h){return h.households.map(f=>cash86(h,f.id))}
function plotHousehold812(s,p){
 if(!active812(s.hamlet)||p?.type!=='maison')return '';
 const h=s.hamlet,x=occupants812(s).get(p.parcelId),o=p.build86?.owner||0;
 if(!x)return box8('Logement','Aucune place habitable dans l’état actuel.');
 const own=o?'Propriété du ménage '+o:'Propriété communautaire',l=o? h.estate812.last[o]:null;
 const buttons=o?[0,1,2,4,6,8,12].filter(n=>n!==x.rent).map(n=>'<button data-action="'+esc(JSON.stringify({type:'estate812',op:'rent',k:p.parcelId,value:n}))+'">'+n+' d</button>').join(''):'';
 return box8('Occupation résidentielle','<p>'+own+' · '+x.used+' / '+x.cap+' places habitées.</p>'+x.ids.map(id=>'<p>Ménage '+id+' · '+(id===o?'Propriétaire occupant':o?'Locataire':'Occupant communal')+'</p>').join('')+(o?'<p>Loyer par ménage : '+x.rent+' d/mois.</p>'+buttons:'')+(activeTrade84(p)&&o?'<p>Compte professionnel du ménage '+o+' · ventes dernier mois '+(l?.sales||0)+' d · intrants et services '+Math.abs((l?.inputs||0)+(l?.services||0))+' d · solde d’exploitation encaissé '+money812((l?.sales||0)+(l?.inputs||0)+(l?.services||0))+' (ensemble de ses ateliers). Lots privés non encaissés : '+sum8(h.e.cargo.filter(q=>q.seller812===o&&q.k===p.parcelId).map(q=>q.n*price812(q.r)))+' d.</p>':''));
}
