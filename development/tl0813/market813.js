/* TL-08.13 — local clearing market. Offers remain private property until purchased. */
const NEED813=Object.freeze({
 staple:{name:'Subsistance',goods:['food','pain','repas','legumes','orge','grain','fish','milk','meat','eggs','vegetables','fruit','apple','cheese','charcuterie','poissonprepare','dryfruit']},
 variety:{name:'Alimentation variée',goods:['vegetables','legumes','milk','eggs','fish','meat','fruit','apple','cheese','charcuterie','poissonprepare','dryfruit','honey']},
 heat:{name:'Combustible',goods:['combustible']},
 hygiene:{name:'Hygiène',goods:['savon']},
 clothes:{name:'Habillement',goods:['vetements','drap']},
 shoes:{name:'Chaussures',goods:['chaussures']},
 vessels:{name:'Récipients et mobilier',goods:['pots','meubles']},
 light:{name:'Éclairage',goods:['bougies']},
 drink:{name:'Boissons',goods:['biere','wine']}
});
const MARKET_GOODS813=[...new Set([...keys(price8),...Object.values(NEED813).flatMap(x=>x.goods),...Object.values(homeTrade84).flatMap(q=>[...keys(q.inputs),...keys(q.outputs)]),...Object.values(A8.PROCESS_RECIPES).flatMap(v=>Object.values(v).flatMap(q=>[...keys(q.inputs),...keys(q.outputs)]))].map(canonical84))].filter(validResource8).sort();
const marketGood813=r=>MARKET_GOODS813.includes(r);
const marketOn813=h=>h.market813?.enabled===true;
const quote813=(h,r)=>marketOn813(h)?h.market813.quotes[canonical84(r)]??price812(r):price812(r);
const bound813=r=>[Math.max(1,Math.floor(price812(r)/2)),Math.max(2,price812(r)*2)];
const stockPublic813=(h,r)=>Math.max(0,get8(h,r)-(r==='grain'?h.e.reserve:0));
const marketCapacity813=h=>60+sum8(h.plots.filter(p=>usable87(p)&&!activeWork87(h,p.parcelId)).map(p=>p.type==='place'?40:['grenier','agri.barn','agri.farm'].includes(p.type)?30*(p.level||1):0));
const marketUsed813=h=>sum8((h.market813?.offers||[]).map(o=>o.n));
const privateStock813=(h,r)=>sum8((h.market813?.offers||[]).filter(o=>o.r===r).map(o=>o.n));
const zeroGoods813=()=>({house:0,work:0,depot:0,relief:0,own:0,privateSold:0,privatePaid:0,paid:0,delivered:0,lost:0});
const zeroNeed813=()=>({want:0,got:0,spent:0,relief:0,own:0});
const period813=month=>({month,goods:{},families:{}});
const blankMarket813=()=>({enabled:false,quotes:{},offers:[],current:null,last:null});
const goodFlow813=(h,r,k,n)=>{if(!n)return;const x=h.market813.current.goods[r]??=zeroGoods813();x[k]+=n};
const needFlow813=(h,id,k)=>((h.market813.current.families[id]??={})[k]??=zeroNeed813());
const need813=(f,k,m)=>{
 const u=Math.ceil(f.size/4),period={hygiene:2,clothes:6,shoes:8,vessels:9,light:3,drink:2}[k];
 if(k==='staple')return f.size;
 if(k==='variety')return u;
 if(k==='heat')return (m%12<2||m%12>=9?2:1)*u;
 return (m+f.id)%period===0?u:0;
};
function forecast813(h){
 const want={};
 for(const f of h.households)for(const [k,d] of entries(NEED813)){
  const n=need813(f,k,h.month);
  // Alternatives share one need; do not count every equivalent as necessary.
  if(n)for(const r of d.goods)want[r]=(want[r]||0)+n/d.goods.length;
 }
 for(const p of h.plots){if(p.stop||!usable87(p)||activeWork87(h,p.parcelId))continue;const q=recipe8(p);if(!q)continue;for(const [r,n] of entries(q.inputs))want[canonical84(r)]=(want[canonical84(r)]||0)+n}
 // The ordinary food ration is a separate public reserve, not dependent on the mix of foods.
 want.food=Math.max(want.food||0,TLGAME.population(h)*.75);
 return want;
}
function formPrices813(h){
 const want=forecast813(h),last=h.market813.last?.goods||{};
 return Object.fromEntries(MARKET_GOODS813.map(r=>{
  const n=Math.max(Math.ceil(want[r]||0),(last[r]?.house||0)+(last[r]?.work||0)+(last[r]?.relief||0)),stock=stockPublic813(h,r)+privateStock813(h,r),base=price812(r),[lo,hi]=bound813(r);
  const x=n?Math.round(base*(.5+1.5*n/(n+2*stock))):stock?Math.round(base*.75):base;
  return [r,Math.max(lo,Math.min(hi,x))];
 }));
}
function normQuotes813(raw){
 check8(raw&&typeof raw==='object'&&!Array.isArray(raw)&&keys(raw).length===MARKET_GOODS813.length,'Tarifs locaux incomplets');
 return Object.fromEntries(MARKET_GOODS813.map(r=>[r,int8(raw[r],...bound813(r),'Tarif local invalide')]));
}
function normalizePeriod813(h,p,month,last){
 check8(p&&typeof p==='object'&&p.goods&&p.families&&typeof p.goods==='object'&&typeof p.families==='object'&&!Array.isArray(p.goods)&&!Array.isArray(p.families),'Bilan du marché invalide');
 const out=period813(int8(p.month,0,h.month,'Date du marché invalide'));check8(last?out.month===month-1:out.month===month,'Date du marché incohérente');
 for(const [r,x] of entries(p.goods)){check8(marketGood813(r)&&x&&typeof x==='object','Marchandise du marché inconnue');const t={};for(const k of keys(zeroGoods813()))t[k]=int8(x[k],0,1000000000,'Flux du marché invalide');check8(t.privateSold<=t.house+t.work+t.depot&&t.own<=t.house+t.work&&t.privatePaid<=t.paid,'Ventes locales incohérentes');out.goods[r]=t}
 for(const [id,x] of entries(p.families)){
  check8(h.households.some(f=>String(f.id)===id)&&x&&typeof x==='object'&&!Array.isArray(x),'Besoins du ménage invalide');const t={};
  for(const [k,v] of entries(x)){check8(Object.hasOwn(NEED813,k)&&v&&typeof v==='object','Besoin inconnu');const a={};for(const field of keys(zeroNeed813()))a[field]=int8(v[field],0,1000000000,'Besoins invalides');check8(a.got<=a.want&&a.relief+a.own<=a.got,'Couverture des besoins incohérente');t[k]=a}out.families[id]=t;
 }
 if(last)out.quotes=normQuotes813(p.quotes);
 return out;
}
function normalizeMarket813(h,raw,g){
 if(raw===undefined)return blankMarket813();
 check8(raw&&typeof raw==='object'&&!Array.isArray(raw),'Marché local invalide');bool8(raw.enabled,'Régime du marché invalide');
 if(!raw.enabled){check8(Array.isArray(raw.offers)&&raw.offers.length===0&&raw.current===null&&raw.last===null&&raw.quotes&&keys(raw.quotes).length===0,'Marché inactif incohérent');return blankMarket813()}
 check8(active812(h),'Marché local sans économie familiale');const out={enabled:true,quotes:normQuotes813(raw.quotes),offers:[],current:normalizePeriod813(h,raw.current,h.month,false),last:raw.last===null?null:normalizePeriod813(h,raw.last,h.month,true)};
 check8(Array.isArray(raw.offers)&&raw.offers.length<=10000,'Offres privées invalides');
 const seen=new Set();
 for(const x of raw.offers){check8(x&&marketGood813(x.r),'Offre privée invalide');const o={k:int8(x.k,0,g.total-1,'Origine de l’offre invalide'),owner:int8(x.owner,1,h.households.length,'Vendeur de l’offre invalide'),r:x.r,n:int8(x.n,1,100000,'Quantité de l’offre invalide'),at:int8(x.at,0,h.month,'Date de l’offre invalide')};const id=[o.k,o.owner,o.r,o.at].join(':');check8(!seen.has(id),'Offre en doublon');seen.add(id);out.offers.push(o)}
 check8(sum8(out.offers.map(o=>o.n))<=100000,'Volume maximal du marché dépassé');
 for(const [period,ledger] of [[out.current,h.estate812.current],[out.last,h.estate812.last]]){
  if(!period)continue;
  const paid=sum8(Object.values(period.goods).map(x=>x.privatePaid)),sales=sum8(Object.values(ledger).map(l=>l.sales));
  check8(paid===sales,'Encaissements du marché et budgets incohérents');
  if(period===out.last)for(const [id,x] of entries(period.families)){const l=ledger[id];check8(l&&l.foodUnit===period.quotes.food&&sum8(Object.values(x).map(a=>a.spent))<=-l.food-l.needs,'Dépenses du marché et budget incohérents')}
 }
 return out;
}
function arriveMarket813(h,q){
 if(!marketGood813(q.r)||q.n+marketUsed813(h)>marketCapacity813(h))return false;
 const os=h.market813.offers,o=os.find(o=>o.k===q.k&&o.owner===q.seller812&&o.r===q.r&&o.at===h.month);
 if(o)o.n+=q.n;else os.push({k:q.k,owner:q.seller812,r:q.r,n:q.n,at:h.month});
 goodFlow813(h,q.r,'delivered',q.n);return true;
}
const openPrivate813=(h,p)=>h.e.cargo.some(q=>q.seller812&&q.k===p.parcelId)||h.market813.offers.some(o=>o.k===p.parcelId);
function options813(h,r,buyer,publicAllowed=true){
 let a=h.market813.offers.filter(o=>o.r===r&&o.n>0).map(o=>({r,o,owner:o.owner,n:o.n,c:o.owner===buyer?0:quote813(h,r)}));
 if(publicAllowed&&stockPublic813(h,r)>0)a.push({r,o:null,owner:0,n:stockPublic813(h,r),c:buyer===0?0:quote813(h,r)});
 // Buy from cheapest sources, then oldest private offers; equal-price private stock has priority.
 return a.sort((a,b)=>a.c-b.c||Number(!a.o)-Number(!b.o)||(a.o?.at??0)-(b.o?.at??0)||(a.o?.k??0)-(b.o?.k??0));
}
function availableSale813(h,x,buyer){
 return x.owner===buyer||!x.c?x.n:Math.min(x.n,Math.floor((1000000000-cash86(h,x.owner))/x.c));
}
function purchase813(h,x,buyer,n,kind,flow){
 check8(n>0&&n<=availableSale813(h,x,buyer),'Quantité locale indisponible');
 const cost=n*x.c;check8(cash86(h,buyer)>=cost,'Deniers insuffisants');
 if(x.o){check8(x.o.n>=n,'Offre épuisée');x.o.n-=n}else put8(h,x.r,-n);
 if(cost)transfer812(h,buyer,x.owner,cost,kind,x.owner?'sales':'other');
 goodFlow813(h,x.r,flow,n);goodFlow813(h,x.r,'paid',cost);
 if(x.o){if(x.owner===buyer)goodFlow813(h,x.r,'own',n);else{goodFlow813(h,x.r,'privateSold',n);goodFlow813(h,x.r,'privatePaid',cost)}}
 return cost;
}
function purgeOffers813(h){h.market813.offers=h.market813.offers.filter(o=>o.n>0)}
// Atomic batch plan. A public workshop uses its own stock for free; a private workshop pays
// its real suppliers, including the public depot. Stock from one's own offer is self-use.
function prepareInputs813(h,p,raw,cost){
 const owner=workshopOwner812(h,p),service=owner?Math.ceil(cost/4):0,plan=[],credits=new Map();let total=service;
 if(owner&&openPrivate813(h,p)){p.status='Marchandises privées en attente de débouché';return false}
 if(owner&&cash86(h,0)+service>1000000000){p.status='Plafond du dépôt';return false}
 const input={};for(const [r,n] of entries(raw))input[canonical84(r)]=(input[canonical84(r)]||0)+n;
 for(const [r,n] of entries(input)){
  let need=n;const sources=options813(h,r,owner);
  for(const x of sources){
   if(!need)break;const room=x.owner===owner||!x.c?x.n:Math.max(0,Math.floor((1000000000-cash86(h,x.owner)-(credits.get(x.owner)||0))/x.c)),q=Math.min(need,room,x.n);
   if(!q)continue;const value=q*x.c;total+=value;credits.set(x.owner,(credits.get(x.owner)||0)+value);plan.push([x,q]);need-=q;
  }
  if(need){p.status='Manque au marché · '+item8(r);return false}
 }
 if(cash86(h,owner)<total||(owner&&cash86(h,0)+(credits.get(0)||0)+service>1000000000)){p.status='Capital d’exploitation insuffisant';return false}
 if(owner&&sum8(entries(wearOutput87(p,recipe8(p).outputs)).map(([r,n])=>n*quote813(h,r)))<total){p.status='Lot estimé déficitaire aux cours actuels';return false}
 for(const [x,n] of plan)purchase813(h,x,owner,n,'inputs','work');
 if(service)transfer812(h,owner,0,service,'services','other');
 purgeOffers813(h);return true;
}
function buyHouse813(h,f,goods,n,floor,stats,foodLedger=false){
 let left=n;
 const opts=goods.flatMap(r=>options813(h,r,f.id)).sort((a,b)=>a.c-b.c||Number(!a.o)-Number(!b.o)||goods.indexOf(a.r)-goods.indexOf(b.r)||(a.o?.at??0)-(b.o?.at??0));
 for(const x of opts){if(!left)break;const qty=Math.min(left,availableSale813(h,x,f.id),x.c?Math.max(0,Math.floor((cash86(h,f.id)-floor)/x.c)):left);
  if(!qty)continue;const isFood=foodLedger&&x.r==='food'&&x.owner!==f.id;
  const paid=purchase813(h,x,f.id,qty,isFood?'food':'needs','house');
  if(isFood)record812(h,f.id,'foodBought',qty);
  stats.got+=qty;stats.spent+=paid;if(x.o&&x.owner===f.id)stats.own+=qty;left-=qty;
 }
 purgeOffers813(h);return n-left;
}
function householdMeals813(s,monthlyHomes){
 const h=s.hamlet,order=h.households.map((_,j)=>h.households[(j+h.month)%h.households.length]),homes=monthlyHomes||occupants812(s),pop=TLGAME.population(h);
 let served=0;
 for(const f of order){
  const r=family86(h,f.id),l=ledger812(h,f.id),a=needFlow813(h,f.id,'staple');a.want=f.size;l.foodUnit=quote813(h,'food');
  const own=Math.min(f.size,r.food);r.food-=own;a.got+=own;a.own+=own;record812(h,f.id,'ownFood',own);
  buyHouse813(h,f,NEED813.staple.goods,f.size-a.got,0,a,true);
  // No compulsory acquisition of private property; only the communal reserve can supply relief.
  for(const k of h.e.auto?NEED813.staple.goods:['food']){
   const n=Math.min(f.size-a.got,stockPublic813(h,k));if(!n)continue;put8(h,k,-n);a.got+=n;a.relief+=n;record812(h,f.id,'relief',n);goodFlow813(h,k,'relief',n);
  }
  served+=a.got;r.miss=f.size-a.got;
 }
 for(const f of order){const x=[...homes.values()].find(x=>x.ids.includes(f.id));if(!x||!x.owner||x.owner===f.id||!x.rent)continue;record812(h,f.id,'rentDue',x.rent);transfer812(h,f.id,x.owner,Math.min(x.rent,cash86(h,f.id)),'rentOut','rentIn')}
 // Subsistence first, then rent, then needs. Comfort spending retains a cash buffer for next month.
 for(const f of order){
  const fam=family86(h,f.id);
  for(const k of ['heat','variety','hygiene','clothes','shoes','vessels','light','drink']){
   const n=need813(f,k,h.month);if(!n)continue;const a=needFlow813(h,f.id,k);a.want=n;
   if(!fam.miss)buyHouse813(h,f,NEED813[k].goods,n,k==='heat'?4:Math.max(4,f.size*quote813(h,'food')),a);
  }
  const n=Math.max(0,Math.min(f.size-fam.food,h.stock.food-pop,Math.floor((cash86(h,f.id)-4)/quote813(h,'food'))));
  if(n){const x={r:'food',o:null,owner:0,n,c:quote813(h,'food')},qty=availableSale813(h,x,f.id);if(qty){purchase813(h,x,f.id,qty,'food','house');record812(h,f.id,'foodBought',qty);fam.food+=qty}}
 }
 return served;
}
const PERISH813=new Set(['fish','milk','meat','grapes','fruit','vegetables','eggs','pain','repas','apple']);
function closeMarket813(h){
 if(!marketOn813(h))return;
 for(const o of h.market813.offers)if(PERISH813.has(o.r)&&o.at<h.month){
  const n=Math.min(o.n,h.month-o.at>=3?o.n:Math.ceil(o.n*.23));o.n-=n;goodFlow813(h,o.r,'lost',n);
 }
 purgeOffers813(h);
 const p=h.market813.current;h.market813.last={...p,quotes:{...h.market813.quotes}};h.market813.current=period813(h.month+1);
}
function advancePrices813(h){if(marketOn813(h))h.market813.quotes=formPrices813(h)}
function marketAction813(g,s,a,note){
 const h=s.hamlet;
 if(a.op==='enable'){check8(active812(h),'Activez d’abord l’économie familiale');check8(!marketOn813(h),'Marché local déjà actif');h.market813={enabled:true,quotes:{},offers:[],current:period813(h.month),last:null};advancePrices813(h);note(h,'Marché local ouvert : les marchandises privées attendent un acheteur.');return}
 check8(marketOn813(h)&&a.op==='buy','Ordre de marché local invalide');
 const r=a.r,n=int8(a.n,1,4,'Taille du lot invalide');check8(marketGood813(r),'Marchandise inconnue');
 check8(privateStock813(h,r)>=n&&cash86(h,0)>=n*quote813(h,r),'Offres ou trésorerie insuffisantes');
 const room=r==='food'?TLGAME.storage(h)-h.stock.food:['wood','stone'].includes(r)?100000-get8(h,r):cap8(h)-sum8(Object.values(h.e.stock));
 check8(room>=n,'Dépôt communal plein');
 const opts=options813(h,r,0,false);check8(sum8(opts.map(x=>availableSale813(h,x,0)))>=n,'Plafond comptable du vendeur');
 let left=n;for(const x of opts){const q=Math.min(left,availableSale813(h,x,0));if(q){purchase813(h,x,0,q,'other','depot');left-=q}if(!left)break}
 check8(left===0,'Achat incomplet');put8(h,r,n);purgeOffers813(h);note(h,'Achat communal : '+n+' '+item8(r)+' au marché local.');
}
function marketFamily813(h,id){
 const l=h.market813.last?.families[id];if(!l)return '<p>Les besoins seront détaillés au prochain mois.</p>';
 return '<dl class="facts">'+entries(NEED813).filter(([k])=>l[k]?.want).map(([k,d])=>'<dt>'+d.name+'</dt><dd>'+l[k].got+' / '+l[k].want+(l[k].spent?' · '+l[k].spent+' d':'')+'</dd>').join('')+'</dl>';
}
function marketPanel813(s){
 const h=s.hamlet,v=h.market813;
 if(!marketOn813(h))return box8('Marché local',active812(h)?'<p>Activez les prix variables, l’achat des biens par les ménages et la propriété privée des stocks en vente. Les productions privées ne seront plus rachetées automatiquement. Exportez votre partie : cette activation est irréversible.</p><button data-action="'+esc(JSON.stringify({type:'market813',op:'enable'}))+'">Ouvrir le marché local</button>':'<p>Activez d’abord l’économie familiale dans Société.</p><button data-game-tab="Population">Société</button>');
 const last=v.last,forecast=forecast813(h),goods=MARKET_GOODS813.filter(r=>stockPublic813(h,r)||privateStock813(h,r)||last?.goods[r]||h.plots.some(p=>{const q=recipe8(p);return q&&(Object.hasOwn(q.inputs,r)||Object.hasOwn(q.outputs,r))}));
 const summary=last?entries(NEED813).map(([k,d])=>{const a=Object.values(last.families).map(f=>f[k]||zeroNeed813()),w=sum8(a.map(x=>x.want));return w?'<div class="row8"><span>'+d.name+'</span><b>'+sum8(a.map(x=>x.got))+' / '+w+'</b></div>':''}).join(''):'<p>Premier bilan après le changement de mois.</p>';
 const rows=goods.map(r=>{const a=last?.goods[r]||zeroGoods813(),p=quote813(h,r),old=last?.quotes[r]??p,priv=privateStock813(h,r),pub=stockPublic813(h,r),btn=priv&&cash86(h,0)>=p?'<button data-action="'+esc(JSON.stringify({type:'market813',op:'buy',r,n:1}))+'">Acheter 1 · '+p+' d</button>':'';return '<details><summary>'+esc(item8(r))+' · '+p+' d '+(p>old?'↑':p<old?'↓':'')+' · '+(pub+priv)+' en stock</summary><p>Communal : '+pub+' · Privé : '+priv+' · demande indicative : '+Math.ceil(forecast[r]||0)+' · dernier mois : '+a.privateSold+' vendus par les artisans · '+a.privatePaid+' d encaissés · '+a.lost+' perdus.</p><p>Ménages : '+a.house+' unités · ateliers : '+a.work+' · achats du dépôt : '+a.depot+'</p>'+btn+'</details>'}).join('');
 const unavailable=MARKET_GOODS813.filter(r=>forecast[r]>0&&!goods.includes(r)).map(r=>'<div class="row8"><span>'+esc(item8(r))+' · indisponible</span><b>'+quote813(h,r)+' d</b></div>').join('');
 return box8('Marché local · '+h.e.money+' d communaux','<p>Prix valables tout le mois. Marchandises privées : '+marketUsed813(h)+' / '+marketCapacity813(h)+' unités. Le dépôt, les ménages et les ateliers achètent sur leurs fonds réels.</p>'+rows+(unavailable?'<details><summary>Biens recherchés mais indisponibles</summary>'+unavailable+'</details>':''))+box8('Besoins couverts le mois dernier',summary)+box8('Offres privées',v.offers.map(o=>'<div class="row8"><span>Ménage '+o.owner+' · '+esc(item8(o.r))+' · '+o.n+' u.</span><b>'+quote813(h,o.r)+' d/u.</b></div>').join('')||'<p>Aucune marchandise privée disponible.</p>');
}
function workshopMarket813(h,p){
 if(!marketOn813(h)||!workshopOwner812(h,p))return '';
 const offers=h.market813.offers.filter(o=>o.k===p.parcelId),q=recipe8(p),n=sum8(offers.map(o=>o.n)),cost=sum8(entries(q.inputs).map(([r,n])=>n*quote813(h,r)))+Math.ceil(q.work/4),value=sum8(entries(q.outputs).map(([r,n])=>n*quote813(h,r)));
 return box8('Débouchés de l’atelier','<p>'+n+' unités proposées à la vente'+(n?' · '+esc(fmt8(offers.reduce((a,o)=>(a[o.r]=(a[o.r]||0)+o.n,a),{}))):'')+'. Coût indicatif du prochain lot : '+cost+' d ; valeur aux cours actuels : '+value+' d. Aucun revenu garanti.</p>'+link8('Marché local','Consulter le marché'));
}
