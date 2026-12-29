/* Construction contracts TL-08.6. Integer deniers, actual household adult slots.
   Materials are bought/consumed once at launch; the only work progress is global. */
const ROLES86=Object.freeze({
 labourer:{name:'Manœuvre',rate:1},mason:{name:'Maçon',rate:2},carpenter:{name:'Charpentier',rate:2},
 stonecutter:{name:'Tailleur de pierre',rate:2},roofer:{name:'Couvreur',rate:2},master:{name:'Maître d’œuvre',rate:3}
});
const TECH86=Object.freeze({
 basic:{name:'Construction simple',role:null,quality:55,resistance:65},
 timber:{name:'Ossature bois ouvragée',role:'carpenter',quality:68,resistance:80},
 masonry:{name:'Maçonnerie liée',role:'mason',quality:72,resistance:92}
});
const adultIds86=h=>h.households.flatMap(f=>Array.from({length:f.adults},(_,i)=>f.id+':'+(i+1)));
const familyId86=id=>Number(id.split(':')[0]);
const family86=(h,id)=>h.e.families[id]??={food:0,cash:0,miss:0};
const ownerName86=o=>o?'Ménage '+o:'Communauté';
const cash86=(h,o)=>o?(h.e.families[o]?.cash||0):h.e.money;
function changeCash86(h,o,delta){
 const n=cash86(h,o)+delta;check8(Number.isSafeInteger(n)&&n>=0&&n<=1000000000,'Deniers insuffisants ou plafond comptable');
 if(o)family86(h,o).cash=n;else h.e.money=n;
}
const allowedTech86=t=>['maison','grenier','agri.barn','agri.farm'].includes(t)||rural8[t]?.role==='processor' ? ['basic','timber','masonry']:['basic'];
function quote86(s,type,tech='basic'){
 check8(allowedTech86(type).includes(tech),'Technique incompatible avec cet ouvrage');
 const old=quote85(s,type),m={wood:old.wood,stone:old.stone};
 let days=old.days;
 if(tech==='timber'){m.wood=Math.max(1,Math.ceil(old.wood*.6));m.planches=Math.max(2,Math.ceil(old.wood*.6));m.outils=1;days+=4}
 if(tech==='masonry'){m.stone=old.stone+2;m.briques=4;m.liant=4;m.sable=4;days+=8}
 return {wood:m.wood,stone:m.stone,days,materials:m};
}
function allowedRoles86(j){
 if(j.tech==='timber')return ['labourer','carpenter','roofer','master'];
 if(j.tech==='masonry')return ['labourer','mason','stonecutter','roofer','master'];
 if(['chemin','place','pierre','prod.quarry','prod.mine'].includes(j.building))return ['labourer','mason','stonecutter','master'];
 if(j.building==='champ'||j.building.startsWith('agri.')&&!['agri.barn','agri.farm'].includes(j.building)||['bois','land.wood'].includes(j.building))return ['labourer','carpenter','master'];
 return Object.keys(ROLES86);
}
const skill86=(h,id,role)=>h.skills86[id]?.[role]||0;
function gain86(h,id,role,xp){const rec=h.skills86[id]??={};rec[role]=Math.min(1000,(rec[role]||0)+xp)}
const projectCrew86=h=>projects85(h).flatMap(j=>j.crew86||[]);
const availableIds86=h=>adultIds86(h).filter(id=>!h.training86.includes(id)&&!projectCrew86(h).some(w=>w.id===id)).slice(0,TLGAME.remaining(h));
const contract86=(s,type)=>({...quote86(s,type),tech:'basic',owner:0,crew86:[],escrow:0,initialEscrow:0,paid:0,qualityWork:0,legacy:false});
function materialCost86(j,q){return sum8(entries(q.materials).map(([r,n])=>n*(price8[r]||0)))}
const wageReserve86=j=>j.legacy?0:Math.ceil(j.days*Math.max(1,...j.crew86.map(w=>ROLES86[w.role].rate))/4)+Math.max(0,j.crew86.length-1);
function reason86(g,s,j){
 try{
  ready85(g,s,j);
  if(j.phase==='planned'){
   const h=s.hamlet,q=quote86(s,j.building,j.tech);
   check8(j.workers>0,'Affectez des adultes disponibles.');
   let missing=entries(q.materials).filter(([r,n])=>get8(h,r)<n).map(([r,n])=>[r,n-get8(h,r)]);
   check8(!missing.length,'Matériaux manquants : '+fmt8(Object.fromEntries(missing)));
   const t=TECH86[j.tech];
   if(t.role)check8(j.crew86.some(w=>w.role===t.role&&skill86(h,w.id,w.role)>=8),'Un '+ROLES86[t.role].name.toLowerCase()+' formé (8 expérience) est nécessaire.');
   if(j.tech==='masonry')check8(j.crew86.some(w=>w.role==='master'&&skill86(h,w.id,'master')>=8),'Un maître d’œuvre formé (8 expérience) est nécessaire.');
   const needed=wageReserve86(j)+(j.owner?materialCost86(j,q):0);
   check8(cash86(h,j.owner)>=needed,'Fonds insuffisants : '+needed+' d nécessaires, '+cash86(h,j.owner)+' disponibles.');
  }return '';
 }catch(e){return e.message}
}
function normalizeSkills86(h,raw,character){
 const ids=new Set(adultIds86(h));h.skills86={};
 if(raw===undefined){if(character.background==='artisan'){h.skills86['1:1']={carpenter:12,mason:8,master:8}}return}
 check8(raw&&typeof raw==='object'&&!Array.isArray(raw),'Registre de métiers invalide');
 for(const [id,rec] of entries(raw)){check8(ids.has(id)&&rec&&typeof rec==='object'&&!Array.isArray(rec),'Travailleur inconnu');h.skills86[id]={};for(const [role,xp] of entries(rec)){check8(Object.hasOwn(ROLES86,role),'Métier inconnu');h.skills86[id][role]=int8(xp,0,1000,'Expérience invalide')}}
}
function normalizeContract86(s,p,j,used){
 const h=s.hamlet,ids=adultIds86(h),old=p.tech===undefined;
 j.tech=p.tech??'basic';
 j.owner=int8(p.owner??0,0,h.households.length,'Maître d’ouvrage inconnu');
 check8(!j.owner||j.building==='maison','Seuls les logements privés sont disponibles');
 j.legacy=old&&j.phase!=='planned'?true:p.legacy??false;bool8(j.legacy,'Contrat hérité invalide');
 check8(!j.legacy||j.phase!=='planned'&&j.tech==='basic'&&!j.owner,'Contrat hérité incohérent');
 const crew=old?ids.filter(id=>!used.has(id)).slice(0,j.workers).map(id=>({id,role:'labourer',days:0,paid:0})):p.crew86;
 check8(Array.isArray(crew)&&crew.length===j.workers,'Effectif contractuel incohérent');
 j.crew86=crew.map(w=>{
  check8(ids.includes(w.id)&&!used.has(w.id),'Travailleur inconnu ou affecté deux fois');used.add(w.id);
  check8(allowedRoles86(j).includes(w.role),'Métier incompatible');
  const days=int8(w.days,0,1000000,'Journées individuelles invalides'),paid=int8(w.paid,0,1000000,'Rémunération invalide');
  check8(paid===(j.legacy?0:Math.ceil(days*ROLES86[w.role].rate/4)),'Paie individuelle incohérente');
  return {id:w.id,role:w.role,days,paid}
 });
 j.escrow=int8(p.escrow??0,0,1000000,'Réserve de salaire invalide');j.initialEscrow=int8(p.initialEscrow??0,0,1000000,'Contrat financier invalide');
 j.paid=int8(p.paid??0,0,1000000,'Total des salaires invalide');j.qualityWork=int8(p.qualityWork??(old?j.done*55:0),0,j.done*100,'Qualité invalide');
 check8(j.paid===sum8(j.crew86.map(w=>w.paid))&&j.escrow+j.paid===j.initialEscrow,'Comptabilité du chantier incohérente');
 check8(j.initialEscrow===(j.phase==='planned'?0:wageReserve86(j)),'Réserve contractuelle incohérente');
 check8(j.phase!=='planned'||(!j.qualityWork&&j.crew86.every(w=>!w.days)),'Travail avant lancement');
 return j
}
function assetMeta86(h,p,raw){
 if(!raw)return;
 const owner=int8(raw.owner,0,h.households.length,'Propriétaire inconnu');
 check8(!owner||p.type==='maison','Propriété privée incompatible');
 check8(allowedTech86(p.type).includes(raw.tech),'Technique bâtie inconnue');
 p.build86={owner,tech:raw.tech,quality:int8(raw.quality,0,100,'Qualité du bâti invalide'),resistance:TECH86[raw.tech].resistance,paid:int8(raw.paid,0,1000000,'Coût salarial invalide')};
}
function apply86(g,s,a,note){
 const h=s.hamlet,k=a.k??a.parcelId,j=projectAt85(h,k);
 if(a.op==='train'){
  check8(availableIds86(h).includes(a.id),'Adulte non disponible');
  check8(Object.hasOwn(ROLES86,a.role),'Métier inconnu');
  check8(skill86(h,a.id,a.role)<8,'Formation de base déjà acquise; pratiquez le métier');
  check8(h.e.money>=2,'La communauté doit financer 2 deniers de formation');
  // Training costs are compensation paid to the learner's household, not destroyed.
  changeCash86(h,0,-2);changeCash86(h,familyId86(a.id),2);gain86(h,a.id,a.role,4);h.training86.push(a.id);h.labourUsed++;
  note(h,'Formation : '+ROLES86[a.role].name+' · ménage '+familyId86(a.id)+'.');return
 }
 if(a.op==='plan'){
   canPlan85(g,s,k,a.building);
   const {materials,...c}=contract86(s,a.building);
   h.projects85.push({parcelId:k,building:a.building,phase:'planned',...c,done:0,workers:0,priority:h.defaultPriority85});
   note(h,'Projet réservé : '+TLGAME.BUILD[a.building].name+'.');return
 }
 if(!['assign','recruit','release','role','tech','owner','start'].includes(a.op)){applyProject85(g,s,a,note);return}
 check8(j&&j.phase==='planned','Projet absent ou équipe engagée jusqu’à achèvement.');
 const add=id=>{check8(availableIds86(h).includes(id),'Adulte indisponible');j.crew86.push({id,role:'labourer',days:0,paid:0});j.workers++};
 const release=id=>{check8(j.crew86.some(w=>w.id===id),'Adulte non affecté');j.crew86=j.crew86.filter(w=>w.id!==id);j.workers--};
 if(a.op==='assign'){
  const d=int8(a.delta,-j.workers,TLGAME.remaining(h),'Effectif indisponible');check8(d!==0,'Affectation vide');
  if(d>0)for(let i=0;i<d;i++)add(availableIds86(h)[0]);else for(let i=0;i<-d;i++)release(j.crew86.at(-1).id);
 }else if(a.op==='recruit')add(a.id);
 else if(a.op==='release')release(a.id);
 else if(a.op==='role'){const w=j.crew86.find(w=>w.id===a.id);check8(w&&allowedRoles86(j).includes(a.role),'Métier ou membre d’équipe invalide');w.role=a.role}
 else if(a.op==='tech'){
  const q=quote86(s,j.building,a.value);j.tech=a.value;j.wood=q.wood;j.stone=q.stone;j.days=q.days;
  for(const w of j.crew86)if(!allowedRoles86(j).includes(w.role))w.role='labourer'
 }else if(a.op==='owner'){
  check8(j.building==='maison','Le foncier privé n’est ouvert qu’aux logements dans cette version.');
  j.owner=int8(a.value,0,h.households.length,'Propriétaire inconnu');
 }else{
  const reason=reason86(g,s,j);check8(!reason,reason);
  const q=quote86(s,j.building,j.tech),cost=j.owner?materialCost86(j,q):0;
  if(cost){changeCash86(h,j.owner,-cost);changeCash86(h,0,cost)}
  j.initialEscrow=j.escrow=wageReserve86(j);changeCash86(h,j.owner,-j.escrow);
  for(const [r,n] of entries(q.materials))put8(h,r,-n);
  j.phase='active';note(h,'Chantier ouvert : '+TLGAME.BUILD[j.building].name+' · matériaux débités, '+j.escrow+' d réservés.');return
 }
 note(h,'Projet : '+TLGAME.BUILD[j.building].name+' · '+j.workers+' adultes réservés.');
}
function tick86(g,s,note){
 const h=s.hamlet,finished=new Set();
 let available=Math.max(0,TLGAME.labour(h)-h.labourUsed-slots8(h)-projects85(h).filter(j=>j.phase!=='active').reduce((n,j)=>n+j.workers,0));
 for(const j of projects85(h).filter(j=>j.phase==='active').sort((a,b)=>b.priority-a.priority||a.parcelId-b.parcelId)){
  const crew=j.crew86.slice(0,Math.min(available,j.workers));available-=crew.length;
  for(const w of crew){
   if(j.done>=j.days)break;
   const xp=skill86(h,w.id,w.role),master=j.crew86.some(v=>v.role==='master'&&skill86(h,v.id,'master')>=8);
   // One effective unit of work per day, with a skill/master bonus, capped at 50%.
   const rate=j.legacy?1:1+Math.min(.375,Math.floor(xp/8)*.125)+(master?.125:0);
   const days=Math.min(8,Math.ceil((j.days-j.done)/rate)),work=Math.min(j.days-j.done,Math.floor(days*rate));
   const score=j.legacy?55:Math.min(100,TECH86[j.tech].quality+Math.min(24,xp)+(master?6:0));
   j.done+=work;j.qualityWork+=work*score;w.days+=days;
   if(!j.legacy){const earned=Math.ceil(w.days*ROLES86[w.role].rate/4)-w.paid;check8(j.escrow>=earned,'Réserve salariale insuffisante');j.escrow-=earned;j.paid+=earned;w.paid+=earned;changeCash86(h,familyId86(w.id),earned);gain86(h,w.id,w.role,days)}
  }
  if(j.done===j.days){
   try{ready85(g,s,j)}catch(e){continue}
   const p=site8({parcelId:j.parcelId,type:j.building,lastWorked:-1});
   assetMeta86(h,p,{owner:j.owner,tech:j.tech,quality:Math.round(j.qualityWork/j.days),paid:j.paid});
   h.plots.push(p);changeCash86(h,j.owner,j.escrow);finished.add(j);
   note(h,TLGAME.BUILD[j.building].name+' achevé(e) · qualité '+p.build86.quality+' % · '+j.paid+' d versés. Équipe libérée.');
  }
 }
 h.projects85=h.projects85.filter(j=>!finished.has(j));
}
function detail86(g,s,j){
 const h=s.hamlet,q=quote86(s,j.building,j.tech),why=reason86(g,s,j),pct=progress85(j);
 const act=(op,label,extra={},detail='')=>gameActionButton(g,s,{type:'project85',op,k:j.parcelId,...extra},label,detail);
 const line=(name,value)=>'<div class="row8"><span>'+esc(name)+'</span><b>'+esc(String(value))+'</b></div>';
 let html='<p><strong>'+esc(PROJECT85.phases[j.phase])+'</strong> · '+esc(TLGAME.BUILD[j.building].name)+'</p>'+line('Maître d’ouvrage',ownerName86(j.owner))+line('Technique',TECH86[j.tech].name)+line('Travail',j.done+' / '+j.days+' unités · '+pct+' %')+
 '<div class="build-progress85" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+pct+'%"></span></div>';
 html+='<h4>Matériaux '+(j.phase==='planned'?'à réunir':'déjà débités')+'</h4>'+entries(q.materials).filter(([r,n])=>n).map(([r,n])=>line(item8(r),n+(j.phase==='planned'?' / '+get8(h,r)+' en stock':''))).join('');
 if(j.phase==='planned'){
  html+=link8('Stocks','Consulter stocks')+link8('Marché','Acheter au marché');
  html+='<details><summary>Technique et résistance</summary>'+allowedTech86(j.building).map(t=>act('tech',TECH86[t].name,{value:t},'Résistance indicative '+TECH86[t].resistance+' / 100')).join('')+'</details>';
  if(j.building==='maison')html+='<details><summary>Maître d’ouvrage · '+ownerName86(j.owner)+'</summary>'+[0,...h.households.map(f=>f.id)].map(o=>act('owner',ownerName86(o),{value:o},cash86(h,o)+' d disponibles')).join('')+'<p>Le propriétaire est attribué manuellement ; un ménage achète les matériaux au stock public avant lancement.</p></details>';
  html+='<h4>Financement</h4>'+line('Fonds disponibles',cash86(h,j.owner)+' d')+line('Achat des matériaux',j.owner?materialCost86(j,q)+' d':'Stock communautaire')+line('Réserve contractuelle',wageReserve86(j)+' d')+'<p>Paie progressive selon journées travaillées. Le solde non utilisé est restitué.</p>';
 }else html+='<h4>Financement</h4>'+line('Salaires versés',j.paid+' d')+line('Salaires réservés',j.escrow+' d')+(j.legacy?'<p>Contrat hérité de TL-08.5 : aucun débit rétroactif.</p>':'');
 html+='<h4>Équipe · '+j.workers+'</h4>'+j.crew86.map(w=>'<details><summary>Ménage '+familyId86(w.id)+' · adulte '+w.id.split(':')[1]+' · '+ROLES86[w.role].name+' · '+skill86(h,w.id,w.role)+' exp.</summary>'+line('Paie',w.paid+' d · '+w.days+' jours')+(j.phase==='planned'?allowedRoles86(j).filter(r=>r!==w.role).map(r=>act('role',ROLES86[r].name,{id:w.id,role:r},ROLES86[r].rate+' d / 4 jours')).join('')+act('release','Libérer cet adulte',{id:w.id}):'')+'</details>').join('');
 if(j.phase==='planned'){
  html+='<div class="team-build85">'+act('assign','−1',{delta:-1})+act('assign','+1',{delta:1})+act('assign','+2',{delta:2})+'</div><details><summary>Choisir les adultes disponibles ('+TLGAME.remaining(h)+')</summary>'+availableIds86(h).map(id=>act('recruit','Ménage '+familyId86(id)+' · adulte '+id.split(':')[1],{id},entries(h.skills86[id]||{}).map(([r,n])=>ROLES86[r].name+' '+n).join(' · ')||'Sans qualification')).join('')+'</details>'+link8('Métiers','Former des adultes')+act('start','Lancer le chantier')+act('unplan','Retirer la réservation');
 }else html+=act(j.phase==='active'?'pause':'resume',j.phase==='active'?'Interrompre le chantier':'Reprendre le chantier');
 if(why&&j.phase!=='paused')html+='<p class="notice">'+esc(why)+'</p>';
 html+='<h4>Priorité · '+PROJECT85.priorities[j.priority-1]+'</h4><div class="team-build85">'+[1,2,3].filter(n=>n!==j.priority).map(n=>act('priority',PROJECT85.priorities[n-1],{value:n})).join('')+'</div>';
 return box8('Projet de construction',html)
}
function professions86(s){
 const h=s.hamlet,free=new Set(availableIds86(h));
 return box8('Métiers du bâtiment','<p>Formation de base : 4 expérience, 2 deniers, 1 adulte disponible ce mois-ci. La pratique améliore ensuite le savoir-faire. 8 expérience ouvre les techniques spécialisées.</p>'+adultIds86(h).map(id=>'<details><summary>Ménage '+familyId86(id)+' · adulte '+id.split(':')[1]+' · '+(free.has(id)?'Disponible':'Occupé')+'</summary>'+entries(ROLES86).map(([r,d])=>'<p>'+d.name+' · '+skill86(h,id,r)+' exp. · '+d.rate+' d / 4 jours</p>'+ (r!=='labourer'&&free.has(id)&&skill86(h,id,r)<8?gameActionButton(geo,s,{type:'project85',op:'train',id,role:r},'Former : '+d.name,'2 d · 1 adulte ce mois'):'')).join('')+'</details>').join(''))+box8('Budgets des ménages',h.households.map(f=>'<div class="row8"><span>Ménage '+f.id+'</span><b>'+cash86(h,f.id)+' d</b></div>').join(''))
}
function builtDetail86(p){const b=p.build86;return b?box8('Construction et patrimoine','<p>Propriétaire : '+ownerName86(b.owner)+'<br>'+TECH86[b.tech].name+' · qualité '+b.quality+' %<br>Résistance indicative '+b.resistance+' / 100<br>Rémunération du chantier : '+b.paid+' d</p>') : ''}
