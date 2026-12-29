/* TL-08.11 — voluntary private growth, no parallel financial or labour ledger. */
const GROWTH811={new:'Nouveau logement',density:'Densification',family:'Urbanisation du bâti',frontage:'Alignement riverain',trade:'Atelier de proximité',annex:'Cour de travail'};
const GROWTH_LIMIT811=64;
function normalizeGrowth811(h,raw,g){
 const v=raw??{private:false,migration:false,permits:[]};
 check8(v&&typeof v==='object'&&!Array.isArray(v),'Politique de croissance invalide');
 bool8(v.private,'Autorisation privée invalide');bool8(v.migration,'Accueil automatique invalide');
 check8(Array.isArray(v.permits)&&v.permits.length<=GROWTH_LIMIT811&&new Set(v.permits).size===v.permits.length,'Réservations résidentielles invalides');
 return {private:v.private,migration:v.migration,permits:v.permits.map(k=>int8(k,0,g.total-1,'Terrain résidentiel invalide')).sort((a,b)=>a-b)};
}
const permits811=h=>h.growth811?.permits??[];
const freeBeds811=h=>usableBeds87(h)-TLGAME.population(h)-(h.pending?4:0);
function road811(g,s,k,urban=false,map=occupied04(s)){
 return neighbors04(k).map(n=>map.get(n)).filter(p=>p&&usable87(p)&&(p.type==='place'||p.type==='chemin'&&(!urban||lev04(p)>=3)))
 .sort((a,b)=>(b.type==='place'?5:lev04(b))-(a.type==='place'?5:lev04(a))||a.parcelId-b.parcelId);
}
function permitReason811(g,s,k){
 try{
  canPlan85(g,s,k,'maison');
  check8(road811(g,s,k).length>0,'Une rue ou place existante doit desservir le terrain');
  return '';
 }catch(e){return e.message}
}
function setGrowth811(g,s,a,note){
 const h=s.hamlet,v=h.growth811;
 if(a.op==='private'||a.op==='migration'){
  bool8(a.value,'Autorisation invalide');v[a.op]=a.value;
  note(h,(a.op==='private'?'Initiative résidentielle privée':'Accueil automatique')+' : '+(a.value?'autorisé':'suspendu')+'.');return;
 }
 check8(a.op==='permit','Ordre de croissance inconnu');
 const k=int8(a.k,0,g.total-1,'Terrain résidentiel invalide');
 if(v.permits.includes(k)){v.permits=v.permits.filter(n=>n!==k);note(h,'Autorisation résidentielle retirée.');return}
 const why=permitReason811(g,s,k);check8(!why,why);check8(v.permits.length<GROWTH_LIMIT811,'Limite de terrains autorisés');
 v.permits.push(k);v.permits.sort((a,b)=>a-b);note(h,'Terrain ouvert à l’initiative résidentielle privée.');
}
function expectedStock811(h,r){
 return get8(h,r)+sum8(h.e.cargo.filter(c=>c.to<0&&canonical84(c.r)===canonical84(r)).map(c=>c.n));
}
function demand811(s){
 const h=s.hamlet,pop=TLGAME.population(h),d={};
 const active=h.plots.filter(p=>isSite84(p)&&usable87(p)&&!p.stop);
 for(const p of active){
  const q=recipe8(p);
  for(const [r,n] of entries(q?.inputs||{})){
   const shortage=n+(r==='grain'?h.e.reserve:0)-expectedStock811(h,r);
   if(shortage>0)d[r]=(d[r]||0)+shortage;
  }
 }
 // Food use is already simulated by tick8; other commodities need actual recipe deficits.
 if(h.e.auto&&h.stock.food<=Math.ceil(pop*1.25)){
  for(const r of ['pain','repas','charcuterie','poissonprepare','cheese'])
   if(expectedStock811(h,r)<Math.max(2,Math.ceil(pop/4)))d[r]=Math.max(d[r]||0,Math.ceil(pop/4)-expectedStock811(h,r));
 }
 return d;
}
function trades811(s){
 const h=s.hamlet,needs=demand811(s),maxDays=h.e.teams[3].n*(8+(h.e.teams[3].gear?4:0)+Math.min(3,Math.floor(h.e.teams[3].xp/10)));
 const active=h.plots.filter(p=>job8(p)===3&&usable87(p)&&!p.stop),used=sum8(active.map(p=>(recipe8(p)?.work||3)*(p.level||1)));
 if(!h.e.teams[4].n||maxDays<=used)return [];
 return entries(homeTrade84).filter(([id,q])=>q.work<=maxDays-used
  &&!active.some(p=>p.activity04===id||keys(q.outputs).some(r=>(recipe8(p)?.outputs||{})[r]>0))
  &&!projects85(h).some(j=>j.work87?.op==='trade'&&j.work87.value===id)
  &&entries(q.inputs).every(([r,n])=>get8(h,r)>=2*n+(r==='grain'?h.e.reserve:0))
  &&entries(q.outputs).some(([r,n])=>needs[r]>0&&n>0))
 .map(([id,q])=>({id,score:sum8(entries(q.outputs).map(([r,n])=>Math.min(needs[r]||0,n)))}))
 .sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
}
function growthCandidates811(g,s){
 const h=s.hamlet,pop=TLGAME.population(h),map=occupied04(s),busy=new Set(projects85(h).map(j=>j.parcelId));
 const houses=h.plots.filter(p=>p.type==='maison'&&p.build86?.owner>0&&condition87(p)>=750&&usable87(p)&&!p.life87?.protected&&!busy.has(p.parcelId))
  .map(p=>({p,roads:road811(g,s,p.parcelId,true,map)})).sort((a,b)=>b.roads.length-a.roads.length||lev04(a.p)-lev04(b.p)||a.p.parcelId-b.p.parcelId);
 const work=(p,op,value,reason)=>({k:p.parcelId,owner:p.build86.owner,op,value,reason});
 const out=[];
 if(freeBeds811(h)<4){
  // Do not reserve more homes while existing residential capacity is already under construction.
  if(projects85(h).some(j=>j.building==='maison'&&(!j.work87||j.work87.op==='upgrade'||j.work87.op==='restore')))return [];
  for(const {p,roads} of houses)if(lev04(p)<(roads.length&&pop>=20?6:2))out.push(work(p,'upgrade',null,'density'));
  const owned=new Set(h.plots.filter(p=>p.type==='maison'&&p.build86?.owner).map(p=>p.build86.owner));
  for(const j of projects85(h))if(j.building==='maison'&&j.owner)owned.add(j.owner);
  const owners=h.households.filter(f=>!owned.has(f.id)).sort((a,b)=>cash86(h,b.id)-cash86(h,a.id)||a.id-b.id);
  for(const k of permits811(h).filter(k=>!map.has(k)&&!busy.has(k)&&road811(g,s,k,false,map).length&& !h.e.neighbors.some(n=>n.k===k))){
   for(const f of owners.slice(0,4))out.push({k,owner:f.id,op:'new',reason:'new'});
  }
  return out.slice(0,128);
 }
 if(pop<20||h.pending)return [];
 const trade=freeBeds811(h)>=8?trades811(s):[],routeDist=trade.length?routes04(s).dist:null;
 for(const {p,roads} of houses)if(roads.length&&lev04(p)>=3&&family04(p)!=='rural'&&!p.activity04&&passage810(p)!=='covered'&&routeDist?.has(p.parcelId))
  for(const t of trade.slice(0,3))out.push(work(p,'trade',t.id,'trade'));
 for(const {p,roads} of houses)if(roads.length&&lev04(p)>=3&&family04(p)==='rural')out.push(work(p,'family','populaire','family'));
 for(const {p,roads} of houses)if(lev04(p)>=3&&family04(p)!=='rural'&&p.street04===undefined)
  for(const r of roads.filter(p=>p.type==='chemin'))out.push(work(p,'frontage',r.parcelId,'frontage'));
 for(const {p} of houses)if(activeTrade84(p)&&!p.stop&&passage810(p)!=='covered'&&!module04(p).includes('annex'))out.push(work(p,'module','annex','annex'));
 return out.slice(0,128);
}
function growthBlock811(h){
 if(!h.growth811.private)return 'Initiative privée suspendue.';
 if(projects85(h).some(j=>j.growth811))return 'Un chantier privé autonome est déjà engagé.';
 if(h.morale<65)return 'Cohésion insuffisante (65 % nécessaires).';
 if(h.stock.food<TLGAME.population(h))return 'Il faut conserver un mois de vivres après les repas.';
 if(TLGAME.remaining(h)<2)return 'Deux adultes libres nécessaires : un chantier, un adulte conservé disponible.';
 return '';
}
function estimate811(s,c){
 const h=s.hamlet,p=atPlot88(h,c.k),q=c.op==='new'?quote86(s,'maison'):workCost87(s,p,{kind:'urban',op:c.op,value:c.value});
 const j={days:q.days,owner:c.owner,crew86:[{role:'labourer'}]};
 return {q,price:materialCost86(j,q)+wageReserve86(j)};
}
function afford811(s,c){
 const h=s.hamlet,{q,price}=estimate811(s,c);
 // Preserve a small private cash reserve; materials are paid to the public warehouse by contract.
 return cash86(h,c.owner)>=price+4&&entries(q.materials).every(([r,n])=>get8(h,r)>=n);
}
function scheduleGrowth811(g,s,note,covered){
 const h=s.hamlet;
 if(covered===false||growthBlock811(h))return s;
 const candidates=growthCandidates811(g,s);
 for(const c of candidates){
  if(!afford811(s,c))continue;
  const draft=structuredClone(s),d=draft.hamlet,k=c.k;
  try{
   if(c.op==='new'){
    apply86(g,draft,{op:'plan',building:'maison',k},note);
    apply86(g,draft,{op:'owner',k,value:c.owner},note);
   }else planWork87(g,draft,k,'urban',c.op,c.value,note);
   const id=availableIds86(d).find(id=>familyId86(id)===c.owner)||availableIds86(d)[0];
   apply86(g,draft,{op:'recruit',k,id},note);
   apply86(g,draft,{op:'start',k},note);
   const job=projectAt85(d,k);job.growth811=c.reason;
   if(c.op==='new')d.growth811.permits=d.growth811.permits.filter(n=>n!==k);
   note(d,'Initiative du ménage '+c.owner+' : '+GROWTH811[c.reason]+' · chantier financé.');
   return TLGAME.normalize(g,draft);
  }catch(e){/* Trial discarded completely: no reservation, money or labour leaked. */}
 }
 return s;
}
function growthPanel811(g,s){
 const h=s.hamlet,v=h.growth811,free=freeBeds811(h),jobs=projects85(h).filter(j=>j.growth811);
 const toggle=(op,on,label)=>'<button data-action="'+esc(JSON.stringify({type:'growth811',op,value:!on}))+'">'+esc(label)+'</button>';
 const state=growthBlock811(h);
 const choices=!state?growthCandidates811(g,s):[];
 const possible=choices.filter(c=>afford811(s,c));
 const why=state||(!choices.length?(free<4?'Pas de logement privé extensible ou de terrain riverain autorisé.':'Aucun besoin résidentiel ou local admissible.') : !possible.length?'Ménages ou dépôt de matériaux insuffisamment approvisionnés.':'Initiative envisageable au prochain mois suffisamment nourri.');
 return box8('Croissance du quartier',
 '<p><b>'+Math.max(0,free)+' places disponibles</b> après réservation des arrivées · '+permits811(h).length+' terrain(s) ouverts à la construction privée.</p>'+
 '<p>Initiative privée : <b>'+(v.private?'autorisée':'suspendue')+'</b> · '+esc(why)+'</p>'+toggle('private',v.private,v.private?'Suspendre les nouvelles initiatives':'Autoriser les initiatives privées')+
 '<p>Accueil automatique : <b>'+(v.migration?'autorisé':'suspendu')+'</b>. Au plus une invitation tous les trois mois, sur les mêmes conditions d’accueil et de coût.</p>'+toggle('migration',v.migration,v.migration?'Suspendre l’accueil automatique':'Autoriser l’accueil automatique')+
 jobs.map(j=>'<p><button class="buy8" data-site="'+j.parcelId+'">Ménage '+j.owner+' · '+esc(GROWTH811[j.growth811])+' · '+progress85(j)+' %</button></p>').join('')+
 '<p>Les ménages paient leurs chantiers. Seuls les logements privés et les terrains expressément ouverts sont concernés. Les équipes, la vente et la consommation restent gérées par l’économie existante.</p>');
}
function permitPanel811(g,s,k){
 const h=s.hamlet,yes=permits811(h).includes(k),why=yes?'':permitReason811(g,s,k);
 if(why)return '';
 return box8('Initiative privée','<p>'+(yes?'Ce terrain est ouvert à la construction d’un logement privé.':'Terrain riverain libre : vous pouvez y autoriser un futur logement privé.')+'</p><button data-action="'+esc(JSON.stringify({type:'growth811',op:'permit',k}))+'">'+(yes?'Retirer l’autorisation':'Autoriser un logement privé')+'</button>');
}
