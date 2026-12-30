/* TL-08.16 — bounded logistics, seed access and economic diagnostics.
   No supplementary wallets, stock ledgers or synthetic demand. */
const foodStock816=r=>NEED813.staple.goods.includes(canonical84(r))||['farine','orge'].includes(canonical84(r));
const perishable816=r=>PERISH813.has(canonical84(r));
function stockRoom816(h,r){
 r=canonical84(r);
 if(r==='food')return Math.max(0,TLGAME.storage(h)-h.stock.food);
 if(['wood','stone'].includes(r))return Math.max(0,100000-get8(h,r));
 const cap=cap8(h),total=sum8(Object.values(h.e.stock));
 let room=cap-total;
 if(!foodStock816(r)){
  const other=sum8(entries(h.e.stock).filter(([k])=>!foodStock816(k)).map(([,n])=>n));
  room=Math.min(room,Math.floor(cap/2)-other);
 }
 // Keep bulky by-products from filling all of the non-food depots.
 const feed=sum8(h.plots.filter(p=>job8(p)===1&&!p.stop&&usable87(p)).map(p=>Math.ceil(p.herd/2)));
 if(r==='fodder')room=Math.min(room,Math.max(16,feed*4)-get8(h,r));
 if(r==='manure')room=Math.min(room,Math.max(8,h.plots.filter(p=>job8(p)===0).length*2)-get8(h,r));
 return Math.max(0,room);
}
function marketRoom816(h,r){
 const cap=marketCapacity813(h),offers=h.market813.offers;
 let room=cap-marketUsed813(h);
 if(!foodStock816(r))room=Math.min(room,Math.floor(cap*2/3)-sum8(offers.filter(o=>!foodStock816(o.r)).map(o=>o.n)));
 if(['fodder','manure'].includes(r))room=Math.min(room,Math.floor(cap/4)-privateStock813(h,r));
 return Math.max(0,room);
}
function ageCargo816(h,q){
 // Legacy lots acquire a date at the first new tick, never retroactive spoilage.
 q.born??=h.month;
 if(q.to>=0||!perishable816(q.r)||h.month-q.born<2)return 0;
 const n=h.month-q.born>=4?q.n:Math.ceil(q.n*.23);q.n-=n;
 if(marketGood813(q.r))goodFlow813(h,q.r,'lost',n);
 return n;
}
function deliverCargo816(h,q,budget){
 const e=h.e;
 if(!q.n)return {keep:false,delivered:0};
 if(budget[4]<1)return {keep:true,delivered:0};
 const room=()=>q.to>=0?q.n:q.seller812?marketRoom816(h,q.r):stockRoom816(h,q.r);
 if(q.eta<=0&&room()<1)return {keep:true,delivered:0};
 budget[4]--;e.teams[4].days++;e.teams[4].xp++;
 q.eta=Math.max(0,q.eta-1);if(q.eta>0)return {keep:true,delivered:0};
 if(q.to>=0){let b=e.neighbors[q.to];b[q.r]=(b[q.r]||0)+q.n;e.money+=q.c;return {keep:false,delivered:1}}
 const n=Math.min(q.n,room());if(!n)return {keep:true,delivered:0};
 if(q.seller812){if(!arriveMarket813(h,{...q,n}))return {keep:true,delivered:0}}
 else put8(h,q.r,n);
 q.n-=n;return {keep:q.n>0,delivered:1};
}
function primary816(p){
 const q=recipe8(p);return q?canonical84(keys(q.outputs)[0]):null;
}
function queued816(h,p,r,owner){
 return sum8(h.e.cargo.filter(q=>q.k===p.parcelId&&q.r===r&&q.to===-1&&(q.seller812||0)===owner).map(q=>q.n))+(owner&&marketOn813(h)?sum8(h.market813.offers.filter(o=>o.k===p.parcelId&&o.r===r&&o.owner===owner).map(o=>o.n)):0);
}
function primaryPending816(h,p){
 if(!marketOn813(h))return openPrivate813(h,p);
 const r=primary816(p),owner=workshopOwner812(h,p);
 return r?queued816(h,p,r,owner)>0:openPrivate813(h,p);
}
function outputRoom816(h,p,r,owner,n){return Math.max(0,Math.max(24,Math.min(240,2*n*Math.max(1,p.level||1)))-queued816(h,p,r,owner))}
function ship816(s,p,o,d=0){
 const h=s.hamlet,owner=workshopOwner812(h,p);let lost=0;
 for(const [raw,n] of entries(o)){
  const r=canonical84(raw);if(!n)continue;
  const kept=Math.min(n,outputRoom816(h,p,r,owner,n)),overflow=n-kept;
  if(kept){goods815(h,p.parcelId,owner,'produced',r,kept);h.e.cargo.push({from:siteName84(p)||TLGAME.BUILD[p.type].name,r,n:kept,eta:route8(s,p.parcelId).months+d,to:-1,k:p.parcelId,born:h.month,...(owner?{seller812:owner}:{})})}
  if(overflow){lost+=overflow;if(marketGood813(r))goodFlow813(h,r,'lost',overflow)}
 }
 if(lost)log8(h,siteName84(p)+' · '+lost+' unités perdues faute de stockage sur site');
 return lost;
}
function publicReduction816(h){return [3,2,1,0,4].map(i=>h.e.teams[i]).find(t=>t.n)}
function balance816(s){
 const h=s.hamlet;if(!marketOn813(h))return '';
 const l=h.market813.last,f=Object.values(l?.families||{}),need=sum8(f.map(x=>x.staple?.want||0)),got=sum8(f.map(x=>x.staple?.got||0)),rows=Object.values(h.estate812.last),arrears=sum8(rows.map(x=>x.wageDue-x.wagePaid)),poor=h.households.filter(f=>!cash86(h,f.id)).length,stock=sum8(Object.values(h.e.stock)),transit=sum8(h.e.cargo.map(q=>q.n));
 const queues={};for(const q of h.e.cargo)queues[q.r]=(queues[q.r]||0)+q.n;
 const largest=entries(queues).sort((a,b)=>b[1]-a[1]).slice(0,8);
 return box8('Équilibre économique','<dl class="facts"><dt>Vivres consommés, dernier mois</dt><dd>'+got+' / '+need+'</dd><dt>Trésorerie communale</dt><dd>'+cash86(h,0)+' d</dd><dt>Ménages sans deniers</dt><dd>'+poor+' / '+h.households.length+'</dd><dt>Salaires dus mais non payés</dt><dd>'+arrears+' d</dd><dt>Dépôt de marchandises</dt><dd>'+stock+' / '+cap8(h)+'</dd><dt>Offres privées</dt><dd>'+marketUsed813(h)+' / '+marketCapacity813(h)+'</dd><dt>Lots en transit</dt><dd>'+h.e.cargo.length+' · '+transit+' unités</dd></dl>'+
 (need&&got<need?'<p class="notice">Pénurie réelle : vérifier réserves de semences, cultures, transport et pouvoir d’achat.</p>':'')+
 (!h.e.teams[4].n&&transit?'<p class="notice">Aucun convoyeur : le travail ne peut pas livrer les marchandises.</p>':'')+
 (largest.length?'<h4>Principales marchandises à livrer</h4>'+largest.map(([r,n])=>'<div class="row8"><span>'+esc(item8(r))+'</span><b>'+n+'</b></div>').join(''):'')+
 '<p>Les livraisons automatiques préservent la moitié du dépôt pour les vivres et les farines ; un achat manuel peut utiliser la capacité restante. Les surplus de fourrage et de fumier sont limités. Aucun salaire fictif ni achat sans deniers.</p>'+link8('Équipes')+link8('Stocks')+link8('Convois')+link8('Marché local'));
}
