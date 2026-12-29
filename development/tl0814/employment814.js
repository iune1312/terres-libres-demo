/* TL-08.14 — identified private employment and production experience; no second labour pool. */
const PROF814=Object.freeze(Object.assign(
 Object.fromEntries(['Cultures','Élevage','Extraction','Transformation','Transport'].map((name,i)=>['public:'+i,name])),
 Object.fromEntries(entries(homeTrade84).map(([id,q])=>['trade:'+id,q.name]))));
const employmentOn814=h=>h.employment814?.enabled===true;
const employmentSlots814=h=>employmentOn814(h)?h.employment814.jobs.length:0;
const tradeRole814=p=>'trade:'+p.activity04;
const xp814=(h,id,role)=>h.employment814?.skills[id]?.[role]||0;
const skillRank814=xp=>xp>=32?'Expérimenté':xp>=8?'Qualifié':'Apprenti';
function gain814(h,id,role,days){const x=h.employment814.skills[id]??={};x[role]=Math.min(1000,(x[role]||0)+days)}
const workSite814=(h,p)=>!!(workshopOwner812(h,p)&&activeTrade84(p));
const activeSite814=(h,p)=>workSite814(h,p)&&!p.stop&&usable87(p)&&!activeWork87(h,p.parcelId);
const jobAt814=(h,k)=>employmentOn814(h)?h.employment814.jobs.find(j=>j.k===k):undefined;
const employed814=h=>new Set(employmentOn814(h)?h.employment814.jobs.map(j=>j.id):[]);
const blankEmployment814=()=>({enabled:false,jobs:[],paused:[],skills:{},last:null});
const workDays814=8;
const wage814=(h,p,id,pressure=0)=>familyId86(id)===workshopOwner812(h,p)?0:1+Number(xp814(h,id,tradeRole814(p))>=8)+Number(xp814(h,id,tradeRole814(p))>=32)+Math.min(1,pressure);
const due814=(j,days)=>Math.ceil(j.rate*days/4);
const workerLabel814=id=>'Ménage '+familyId86(id)+' · adulte '+id.split(':')[1];
function normalizeEmployment814(h,raw,g,previous){
 if(raw===undefined)return blankEmployment814();
 check8(raw&&typeof raw==='object'&&!Array.isArray(raw),'Registre professionnel invalide');bool8(raw.enabled,'Régime professionnel invalide');
 check8(Array.isArray(raw.jobs)&&Array.isArray(raw.paused)&&raw.skills&&typeof raw.skills==='object'&&!Array.isArray(raw.skills),'Registre professionnel invalide');
 if(!raw.enabled){check8(!raw.jobs.length&&!raw.paused.length&&!keys(raw.skills).length&&raw.last===null,'Registre professionnel inactif incohérent');return blankEmployment814()}
 check8(marketOn813(h),'Emploi privé sans marché local');
 const out={enabled:true,jobs:[],paused:[],skills:{},last:null},ids=new Set(adultIds86(h)),people=new Set(),places=new Set(),busy=new Set([...h.training86,...projectCrew86(h).map(w=>w.id)]);
 for(const [id,x] of entries(raw.skills)){
  check8(ids.has(id)&&x&&typeof x==='object'&&!Array.isArray(x),'Apprenti inconnu');out.skills[id]={};
  for(const [role,n] of entries(x)){check8(Object.hasOwn(PROF814,role),'Profession inconnue');out.skills[id][role]=int8(n,0,1000,'Expérience professionnelle invalide')}
 }
 for(const k of raw.paused){int8(k,0,g.total-1,'Adresse d’embauche invalide');check8(!out.paused.includes(k),'Pause en doublon');if(workSite814(h,atPlot88(h,k)))out.paused.push(k)}
 for(const x of raw.jobs){
  check8(x&&ids.has(x.id)&&!people.has(x.id)&&!busy.has(x.id),'Travailleur inconnu ou affecté deux fois');people.add(x.id);
  const k=int8(x.k,0,g.total-1,'Atelier invalide');check8(!places.has(k),'Deux contrats pour le même atelier');places.add(k);
  const j={id:x.id,k,owner:int8(x.owner,1,h.households.length,'Employeur inconnu'),role:x.role,rate:int8(x.rate,0,4,'Taux salarial invalide'),since:int8(x.since,0,h.month,'Date d’embauche invalide'),idle:int8(x.idle,0,1,'Inactivité contractuelle invalide')};
  check8(Object.hasOwn(PROF814,j.role)&&j.role.startsWith('trade:')&&(familyId86(j.id)===j.owner?j.rate===0:j.rate>=1),'Contrat professionnel incohérent');
  const p=atPlot88(h,k);
  // A vanished or re-specialized workshop releases its staff; no employment survives demolition.
  if(!workSite814(h,p)||p.activity04!==j.role.slice(6)||p.stop||!usable87(p)||out.paused.includes(k))continue;
  check8(j.owner===workshopOwner812(h,p),'Employeur différent du propriétaire');
  out.jobs.push(j);
 }
 check8(slots8(h)+assigned85(h)+h.labourUsed+out.jobs.length<=rawAdults85(h),'Effectif total supérieur à la population adulte');
 if(raw.last!==null){
  const l=raw.last;check8(l&&l.month===h.month-1&&Array.isArray(l.rows)&&l.rows.length<=ids.size,'Bilan professionnel invalide');
  const unique=new Set();out.last={month:l.month,rows:l.rows.map(x=>{
   check8(x&&ids.has(x.id)&&!unique.has(x.id)&&Object.hasOwn(PROF814,x.role),'Travailleur du bilan invalide');unique.add(x.id);
   const row={id:x.id,role:x.role,k:x.k===null?null:int8(x.k,0,g.total-1,'Site de travail invalide'),owner:int8(x.owner,0,h.households.length,'Employeur du bilan inconnu'),rate:int8(x.rate,0,4,'Taux invalide'),days:int8(x.days,0,20,'Journées de travail invalides'),due:int8(x.due,0,20,'Salaire dû invalide'),paid:int8(x.paid,0,20,'Salaire payé invalide')};
   check8((row.owner===0?row.k===null&&row.role.startsWith('public:')&&row.rate>=1:row.k!==null&&row.role.startsWith('trade:')&&row.days<=8&&(row.owner===familyId86(row.id)?row.rate===0:row.rate>=1))&&row.due===due814(row,row.days)&&row.paid<=row.due&&(row.owner===0||row.paid===row.due),'Paie professionnelle incohérente');
   return row;
  })};
  for(const f of h.households){const rows=out.last.rows.filter(x=>familyId86(x.id)===f.id),ledger=h.estate812.last[f.id];
   if(rows.length)check8(ledger&&sum8(rows.map(x=>x.due))===ledger.wageDue&&sum8(rows.map(x=>x.paid))===ledger.wagePaid,'Salaires et budgets incohérents');
   const employer=out.last.rows.filter(x=>x.owner===f.id);if(employer.length)check8(ledger&&sum8(employer.map(x=>x.paid))===-ledger.services,'Dépenses salariales et budgets incohérents');
  }
 }
 return out;
}
function vacancy814(h,p){
 if(!activeSite814(h,p)||h.employment814.paused.includes(p.parcelId)||jobAt814(h,p.parcelId))return false;
 if(openPrivate813(h,p))return false;
 return true;
}
function canHire814(h,p,id,pressure){
 const q=recipe8(p),owner=workshopOwner812(h,p),rate=wage814(h,p,id,pressure),pay=due814({rate},q.work);
 let cost=pay;
 for(const [r,n] of entries(q.inputs)){let left=n;
  for(const x of options813(h,canonical84(r),owner)){const q=Math.min(left,availableSale813(h,x,owner));cost+=q*x.c;left-=q;if(!left)break}
  if(left)return false;
 }
 const value=sum8(entries(wearOutput87(p,q.outputs)).map(([r,n])=>n*quote813(h,r)));
 return cost<=cash86(h,owner)&&value>=cost;
}
function matchEmployment814(s,note){
 const h=s.hamlet;if(!employmentOn814(h))return;
 const openings=h.plots.filter(p=>vacancy814(h,p)).sort((a,b)=>Number(!!b.first)-Number(!!a.first)||a.parcelId-b.parcelId);
 for(const p of openings){
  const free=availableIds86(h);if(!free.length)break;
  const owner=workshopOwner812(h,p),role=tradeRole814(p),pressure=openings.length>free.length?1:0;
  free.sort((a,b)=>Number(familyId86(b)===owner)-Number(familyId86(a)===owner)||xp814(h,b,role)-xp814(h,a,role)||a.localeCompare(b,undefined,{numeric:true}));
  const id=free.find(id=>canHire814(h,p,id,pressure));if(!id)continue;
  h.employment814.jobs.push({id,k:p.parcelId,owner,role,rate:wage814(h,p,id,pressure),since:h.month,idle:0});
  if(note)note(h,(familyId86(id)===owner?'Installation à son compte : ':'Embauche privée : ')+workerLabel814(id)+' · '+PROF814[role]+'.');
 }
}
function beginEmployment814(s,note){
 const h=s.hamlet;if(!employmentOn814(h))return;
 // An existing workplace under alteration retains its contract, but performs no work.
 h.employment814.rows=[];
 const pressure=h.plots.filter(p=>vacancy814(h,p)).length>TLGAME.remaining(h)?1:0;
 for(const j of h.employment814.jobs){const p=atPlot88(h,j.k);if(workSite814(h,p))j.rate=wage814(h,p,j.id,pressure)}
 matchEmployment814(s,note);
}
function recordWork814(h,j,days,paid){
 const row={id:j.id,k:j.k,owner:j.owner,role:j.role,rate:j.rate,days,due:due814(j,days),paid};
 check8(!h.employment814.rows.some(x=>x.id===row.id),'Travailleur employé deux fois');
 h.employment814.rows.push(row);if(days)gain814(h,j.id,j.role,days);
}
function privatePay814(h,p,cost){
 const j=jobAt814(h,p.parcelId);check8(j,'Atelier sans travailleur');
 const due=due814(j,cost),worker=familyId86(j.id);
 record812(h,worker,'wageDue',due);record812(h,worker,'wagePaid',due);
 transfer812(h,j.owner,worker,due,'services','wages');recordWork814(h,j,cost,due);
}
function payPublic814(h,roster){
 for(let i=0;i<roster.length;i++){
  const ids=roster[i],days=h.e.teams[i].days;if(!ids.length)continue;
  const each=Math.floor(days/ids.length),rem=days%ids.length,role='public:'+i;
  for(let n=0;n<ids.length;n++){
   const id=ids[n],d=each+(n<rem?1:0),worker=familyId86(id),rate=1+Number(xp814(h,id,role)>=8)+Number(xp814(h,id,role)>=32),due=Math.ceil(d*rate/4),paid=Math.min(due,cash86(h,0),1000000000-cash86(h,worker));
   record812(h,worker,'wageDue',due);record812(h,worker,'wagePaid',paid);transfer812(h,0,worker,paid,'other','wages');
   recordWork814(h,{id,k:null,owner:0,role,rate},d,paid);
  }
 }
}
function closeEmployment814(h,note){
 if(!employmentOn814(h))return;
 const v=h.employment814;
 for(const j of v.jobs){
  if(v.rows.some(x=>x.id===j.id)){j.idle=0;continue}
  recordWork814(h,j,0,0);j.idle++;
 }
 v.jobs=v.jobs.filter(j=>{if(j.idle<2)return true;note(h,'Fin du contrat après deux mois sans travail : '+workerLabel814(j.id)+'.');return false});
 v.last={month:h.month,rows:v.rows};delete v.rows;
}
function trimEmployment814(h){
 if(!employmentOn814(h))return;
 // Existing named construction contracts remain senior. No invisible worker may survive a loss of labour capacity.
 const cap=Math.max(0,TLGAME.labour(h)-assigned85(h)-h.labourUsed);
 if(h.employment814.jobs.length>cap)h.employment814.jobs=h.employment814.jobs.slice(0,cap);
}
function employmentAction814(g,s,a,note){
 const h=s.hamlet,v=h.employment814;
 if(a.op==='enable'){
  check8(marketOn813(h),'Ouvrez d’abord le marché local');check8(!employmentOn814(h),'Emploi individuel déjà actif');
  h.employment814={...blankEmployment814(),enabled:true};
  // Legacy industrial workers had run private workshops through a shared pool. Free at most the missing posts, only once.
  const posts=h.plots.filter(p=>vacancy814(h,p)).length,publicSites=h.plots.filter(p=>job8(p)===3&&!p.stop&&usable87(p)&&!workSite814(h,p)).length,move=Math.min(posts,Math.max(0,h.e.teams[3].n-publicSites));
  h.e.teams[3].n-=move;
  matchEmployment814(s,note);note(h,'Emploi individuel ouvert'+(move?' · '+move+' poste(s) de transformation libéré(s)':'')+'.');return;
 }
 check8(employmentOn814(h),'Emploi individuel inactif');
 if(a.op==='train'){
  check8(availableIds86(h).includes(a.id),'Adulte non disponible');
  check8(Object.hasOwn(PROF814,a.role)&&xp814(h,a.id,a.role)<8,'Qualification inconnue ou déjà acquise');
  check8(cash86(h,0)>=2&&cash86(h,familyId86(a.id))<=999999998,'Fonds de formation insuffisants');
  transfer812(h,0,familyId86(a.id),2,'other','wages');gain814(h,a.id,a.role,4);h.training86.push(a.id);h.labourUsed++;note(h,'Apprentissage : '+PROF814[a.role]+' · '+workerLabel814(a.id)+'.');return;
 }
 check8(['pause','resume'].includes(a.op),'Ordre professionnel inconnu');
 const p=atPlot88(h,int8(a.k,0,g.total-1,'Atelier invalide'));check8(workSite814(h,p),'Atelier privé inconnu');
 if(a.op==='pause'){check8(!v.paused.includes(a.k),'Embauche déjà suspendue');v.paused.push(a.k);v.jobs=v.jobs.filter(j=>j.k!==a.k)}
 else{check8(v.paused.includes(a.k),'Embauche déjà ouverte');v.paused=v.paused.filter(k=>k!==a.k);matchEmployment814(s,note)}
 note(h,a.op==='pause'?'Embauche suspendue.':'Embauche rouverte.');
}
function employmentButton814(label,op,data={}){return '<button data-action="'+esc(JSON.stringify({type:'employment814',op,...data}))+'">'+esc(label)+'</button>'}
function employmentPanel814(s){
 const h=s.hamlet,v=h.employment814;
 if(!employmentOn814(h))return box8('Emploi individuel',marketOn813(h)?'<p>Les ateliers privés recrutent directement les adultes libres. L’activation remplace le service collectif de ces ateliers et reste irréversible pour la partie.</p>'+employmentButton814('Ouvrir l’emploi individuel','enable'):'<p>Ouvrez le marché local avant l’emploi individuel.</p>'+link8('Marché local'));
 const publicIds=new Map(teamRoster812(h).flatMap((ids,i)=>ids.map(id=>[id,'public:'+i]))),jobs=new Map(v.jobs.map(j=>[j.id,j])),free=new Set(availableIds86(h)),last=new Map((v.last?.rows||[]).map(x=>[x.id,x]));
 const shops=h.plots.filter(p=>workSite814(h,p)),vacant=shops.filter(p=>activeSite814(h,p)&&!jobAt814(h,p.parcelId)&&!v.paused.includes(p.parcelId)).length;
 const roles=[...new Set([...keys(PROF814).filter(k=>k.startsWith('public:')),...shops.map(tradeRole814)])];
 const adults=adultIds86(h).map(id=>{const j=jobs.get(id),role=j?.role||publicIds.get(id),previous=last.get(id),skills=entries(v.skills[id]||{}).sort((a,b)=>b[1]-a[1]);
 const label=j?(j.rate?'Salarié privé':'À son compte'):role?'Équipe publique':free.has(id)?'En recherche':h.training86.includes(id)?'En formation':'Réservé';
 return '<details><summary>'+workerLabel814(id)+' · '+label+'</summary>'+(role?'<p>'+esc(PROF814[role])+' · '+skillRank814(xp814(h,id,role))+' · '+xp814(h,id,role)+' exp.</p>':'')+(j?'<p>Contrat depuis '+esc(TLGAME.date(j.since))+' · '+(j.rate?j.rate+' d / 4 jours':'Activité du foyer')+'.</p><button data-site="'+j.k+'">Voir l’atelier</button>':'')+(previous?'<p>Dernier mois : '+previous.days+' jours · '+previous.paid+' / '+previous.due+' d versés.</p>':'')+skills.map(([r,n])=>'<p>'+esc(PROF814[r])+' · '+n+' exp. · '+skillRank814(n)+'</p>').join('')+(free.has(id)?'<details><summary>Former cet adulte</summary>'+roles.filter(r=>xp814(h,id,r)<8).map(r=>employmentButton814(PROF814[r]+' · 2 d','train',{id,role:r})).join('')+'</details>':'')+'</details>'});
 return box8('Emploi et qualifications','<p>'+v.jobs.length+' emplois privés · '+slots8(h)+' en équipes publiques · '+assigned85(h)+' chantiers · '+free.size+' adultes libres · '+vacant+' postes privés vacants.</p>'+adults.join('')+'<p>La pratique fait progresser les qualifications. Les postes privés sont attribués aux adultes libres selon le savoir-faire et les fonds disponibles ; un contrat sans travail est libéré après deux mois.</p>')+box8('Ateliers privés',shops.map(p=>'<button class="buy8" data-site="'+p.parcelId+'"><b>'+esc(siteName84(p))+'</b><small>'+esc(v.paused.includes(p.parcelId)?'Embauche suspendue':jobAt814(h,p.parcelId)?workerLabel814(jobAt814(h,p.parcelId).id):'Poste vacant')+'</small></button>').join('')||'<p>Aucun atelier résidentiel privé.</p>');
}
function plotEmployment814(s,p){
 const h=s.hamlet;if(!employmentOn814(h)||!workSite814(h,p))return '';
 const v=h.employment814,j=jobAt814(h,p.parcelId),l=v.last?.rows.find(x=>x.k===p.parcelId),paused=v.paused.includes(p.parcelId);
 return box8('Emploi de l’atelier',j?'<p>'+workerLabel814(j.id)+' · '+(j.rate?'Salarié · '+j.rate+' d / 4 jours':'Travaille à son compte')+' · '+skillRank814(xp814(h,j.id,j.role))+'</p>'+(l?'<p>Dernier mois : '+l.days+' jours · '+l.paid+' d payés.</p>':'')+employmentButton814('Suspendre l’embauche','pause',{k:p.parcelId}):'<p>'+(paused?'Embauche suspendue':'Poste ouvert : aucun adulte libre et abordable actuellement recruté.')+'</p>'+(paused?employmentButton814('Rouvrir l’embauche','resume',{k:p.parcelId}):employmentButton814('Suspendre l’embauche','pause',{k:p.parcelId})));
}
