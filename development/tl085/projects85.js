/* TL-08.5 — Construction commune.
   The current game has communal ownership, aggregate adult labour and one-cell
   build entries. All planned jobs use the existing geography, stock and time.
   No project grants a built parcel, productive capacity or network connection. */
const PROJECT85=Object.freeze({daysPerAdultMonth:8,priorities:['Faible','Normale','Haute'],phases:{planned:'Planifié',active:'En chantier',paused:'Interrompu'}})
const projects85=h=>h.projects85||[];
const projectAt85=(h,k)=>projects85(h).find(j=>j.parcelId===k);
const assigned85=h=>projects85(h).reduce((n,j)=>n+j.workers,0);
const rawAdults85=h=>Math.max(2,h.households.reduce((n,x)=>n+x.adults,0));
const projectedPlots85=h=>[...h.plots,...projects85(h).map(j=>({parcelId:j.parcelId,type:j.building,lastWorked:-1}))];
const projectMap85=s=>new Map([[s.parcelId,{type:'camp'}],...projectedPlots85(s.hamlet).map(p=>[p.parcelId,p])]);
const quote85=(s,type)=>{const c=TLGAME.price(s.character,type);return {wood:c.wood,stone:c.stone,days:c.labour*PROJECT85.daysPerAdultMonth}};
const progress85=j=>Math.min(100,Math.floor(j.done/j.days*100));
function siteChecks85(g,s,k,type){
 const h=s.hamlet,land=g.inspect(k);
 check8(Object.hasOwn(TLGAME.BUILD,type),'Construction inconnue.');
 check8(Number.isInteger(k)&&k>=0&&k<g.total&&k!==s.parcelId&&land&&!land.water,'Parcelle hors carte ou en eau.');
 check8(!h.e.neighbors.some(n=>n.k===k),'Site réservé à une communauté extérieure.');
 check8(!h.plots.some(p=>p.parcelId===k),'Cette parcelle est déjà occupée.');
 if(type==='prod.mine')check8(h.e.survey.includes(k),'Prospectez cette parcelle.');
 if(['land.wood','bois'].includes(type))check8(land.woodlandPct>=5,'Boisement insuffisant.');
}
function checkGeometry85(g,s,k,type,map){
 check8(joined04(g,k,type,map),'Reliez ce projet au campement ou à une parcelle aménagée ou planifiée.');
 check8(type==='chemin'||!reserved04(g,k,map),'Dégagement réservé à une voie diagonale.');
 const next=new Map(map);next.set(k,{type,parcelId:k,lastWorked:-1});
 check8(connected04(g,s.parcelId,next),'Ce placement couperait la continuité du réseau.');
 if(s.hamlet.plots.some(p=>p.street04!==undefined)){
   validateFrontages04({parcelId:s.parcelId,hamlet:{plots:[...next].filter(([i])=>i!==s.parcelId).map(([i,p])=>({...p,parcelId:i}))}});
 }
}
function canPlan85(g,s,k,type){
 const h=s.hamlet;
 check8(h.plots.length+projects85(h).length<URBAN04.limit,'Limite de parcelles atteinte.');
 siteChecks85(g,s,k,type);
 check8(!projectAt85(h,k),'Un projet réserve déjà cette parcelle.');
 checkGeometry85(g,s,k,type,projectMap85(s));
 return quote85(s,type);
}
function ready85(g,s,j){
 siteChecks85(g,s,j.parcelId,j.building);
 try{checkGeometry85(g,s,j.parcelId,j.building,occupied04(s))}
 catch(e){throw Error('Implantation réelle : '+e.message)}
}
function projectReason85(g,s,j){
 try{
   ready85(g,s,j);
   if(j.phase==='planned'){
    check8(j.workers>0,'Affectez des adultes disponibles.');
    check8(s.hamlet.stock.wood>=j.wood&&s.hamlet.stock.stone>=j.stone,'Matériaux insuffisants dans les réserves.');
   }
   return '';
 }catch(e){return e.message}
}
function normalizeProjects85(g,s,raw,defaultPriority){
 const h=s.hamlet;
 h.defaultPriority85=int8(defaultPriority??2,1,3,'Priorité territoriale invalide');
 check8(raw===undefined||Array.isArray(raw),'Registre de projets invalide');
 const input=raw??[];
 check8(input.length+h.plots.length<=URBAN04.limit,'Trop de projets et parcelles');
 const reserved=new Set();
 h.projects85=input.map(p=>{
   check8(p&&typeof p==='object'&&!Array.isArray(p),'Projet invalide');
   check8(typeof p.building==='string'&&Object.hasOwn(TLGAME.BUILD,p.building),'Construction de projet inconnue');
   const k=int8(p.parcelId,0,g.total-1,'Parcelle de projet invalide');
   siteChecks85(g,s,k,p.building);
   check8(!reserved.has(k),'Deux projets réservent la même parcelle');reserved.add(k);
   check8(Object.hasOwn(PROJECT85.phases,p.phase),'État de projet inconnu');
   const cost=quote85(s,p.building);
   check8(p.wood===cost.wood&&p.stone===cost.stone&&p.days===cost.days,'Devis de chantier incompatible');
   const j={parcelId:k,building:p.building,phase:p.phase,wood:p.wood,stone:p.stone,days:p.days,done:int8(p.done,0,p.days,'Progression invalide'),workers:int8(p.workers,0,rawAdults85(h),'Effectif de chantier invalide'),priority:int8(p.priority,1,3,'Priorité invalide')};
   check8(j.phase==='planned'?j.done===0:j.workers>0,'Chantier sans travailleurs ou projet déjà travaillé');
   return j;
 });
 check8(slots8(h)+assigned85(h)+h.labourUsed<=rawAdults85(h),'Effectif total supérieur à la population adulte');
 check8(connected04(g,s.parcelId,projectMap85(s)),'Projet isolé du réseau de parcelles.');
 if(h.plots.some(p=>p.street04!==undefined))
  validateFrontages04({parcelId:s.parcelId,hamlet:{plots:projectedPlots85(h)}});
 return h.projects85;
}
function applyProject85(g,s,a,note){
 const h=s.hamlet,k=a.k??a.parcelId;
 const j=projectAt85(h,k);
 const desc=j?TLGAME.BUILD[j.building].name:'';
 switch(a.op){
  case 'plan':{
   const c=canPlan85(g,s,k,a.building);
   h.projects85.push({parcelId:k,building:a.building,phase:'planned',...c,done:0,workers:0,priority:h.defaultPriority85});
   note(h,'Projet réservé : '+TLGAME.BUILD[a.building].name+' ('+TLGAME.coords(k).x+', '+TLGAME.coords(k).y+').');break;
  }
  case 'default':
   h.defaultPriority85=int8(a.value,1,3,'Priorité invalide');note(h,'Priorité des prochains projets : '+PROJECT85.priorities[a.value-1]+'.');break;
  default:
   check8(j,'Projet inconnu');
   if(a.op==='assign'){
    check8(j.phase==='planned','Équipe engagée jusqu’à achèvement.');
    const d=int8(a.delta,-rawAdults85(h),rawAdults85(h),'Effectif invalide');
    check8(d!==0&&j.workers+d>=0&&(d<0||TLGAME.remaining(h)>=d),'Effectif indisponible.');
    j.workers+=d;note(h,desc+' : '+j.workers+' adulte(s) réservé(s).');
   }else if(a.op==='priority'){
    j.priority=int8(a.value,1,3,'Priorité invalide');note(h,'Priorité du projet modifiée.');
   }else if(a.op==='start'){
    check8(j.phase==='planned','Ce chantier est déjà lancé.');
    const reason=projectReason85(g,s,j);check8(!reason,reason);
    h.stock.wood-=j.wood;h.stock.stone-=j.stone;
    j.phase='active';note(h,'Ouverture du chantier : '+desc+'. Matériaux débités.');
   }else if(a.op==='pause'){
    check8(j.phase==='active','Chantier non actif.');j.phase='paused';note(h,'Chantier interrompu : '+desc+'.');
   }else if(a.op==='resume'){
    check8(j.phase==='paused','Chantier non interrompu.');j.phase='active';note(h,'Reprise du chantier : '+desc+'.');
   }else if(a.op==='unplan'){
    check8(j.phase==='planned','Un chantier financé ne peut pas être annulé dans cette version.');
    const remaining=h.projects85.filter(p=>p!==j);
    const trial={...s,hamlet:{...h,projects85:remaining}};
    check8(connected04(g,s.parcelId,projectMap85(trial)),'Ce projet relie d’autres réservations. Retirez d’abord les projets dépendants.');
    h.projects85=remaining;note(h,'Réservation retirée : '+desc+'.');
   }else throw Error('Ordre de chantier inconnu');
 }
}
function tickProjects85(g,s,note){
 const h=s.hamlet;
 // Adults attached to planned or paused jobs remain reserved. No automatic transfer.
 let available=Math.max(0,TLGAME.labour(h)-h.labourUsed-slots8(h)-projects85(h).filter(j=>j.phase!=='active').reduce((n,j)=>n+j.workers,0));
 const finished=new Set();
 for(const j of projects85(h).filter(j=>j.phase==='active').sort((a,b)=>b.priority-a.priority||a.parcelId-b.parcelId)){
  const crew=Math.min(available,j.workers);available-=crew;
  const before=j.done;j.done=Math.min(j.days,j.done+crew*PROJECT85.daysPerAdultMonth);
  if(j.done===j.days){
    try{
      ready85(g,s,j);
      h.plots.push(site8({parcelId:j.parcelId,type:j.building,lastWorked:-1}));
      finished.add(j);note(h,TLGAME.BUILD[j.building].name+' achevé(e). Équipe libérée.');
    }catch(e){if(before!==j.done)note(h,'Travaux terminés, mise en service en attente : '+TLGAME.BUILD[j.building].name+'.')}
  }
 }
 h.projects85=h.projects85.filter(j=>!finished.has(j));
}
function projectDetail85(g,s,j){
 const h=s.hamlet,act=(op,label,extra={},detail='')=>gameActionButton(g,s,{type:'project85',op,k:j.parcelId,...extra},label,detail);
 const why=projectReason85(g,s,j), pct=progress85(j);
 let panel='<p><strong>'+esc(PROJECT85.phases[j.phase])+'</strong> · '+esc(TLGAME.BUILD[j.building].name)+'</p>'+
 '<p>'+j.wood+' bois · '+j.stone+' pierre · '+j.days+' journées de travail'+(j.phase==='planned'?' (devis)':' · matériaux déjà débités')+'</p>'+
 '<div class="build-progress85" role="progressbar" aria-label="Progression du chantier" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+pct+'%"></span></div><p>'+pct+' % · '+j.done+' / '+j.days+' journées · '+j.workers+' adultes réservés</p>';
 if(j.phase==='planned'){
   panel+='<p>Adulte disponible : '+TLGAME.remaining(h)+'. L’équipe sera engagée jusqu’à l’achèvement. 8 journées par adulte et par mois.</p><div class="team-build85">'+act('assign','−1',{delta:-1})+act('assign','+1',{delta:1})+act('assign','+2',{delta:2})+(TLGAME.remaining(h)>2?act('assign','Tous les libres',{delta:TLGAME.remaining(h)}):'')+'</div>';
   panel+=act('start','Lancer le chantier',{},'Débit unique du stock')+act('unplan','Retirer la réservation');
 }else{
   if(j.phase==='active')panel+=act('pause','Interrompre le chantier');
   else panel+=act('resume','Reprendre le chantier');
   panel+='<p>L’équipe reste affectée au projet, y compris pendant une interruption volontaire.</p>';
 }
 if(why&&j.phase!=='paused')panel+='<p class="notice">'+esc(why)+'</p>';
 panel+='<h4>Priorité · '+PROJECT85.priorities[j.priority-1]+'</h4><div class="team-build85">'+[1,2,3].filter(n=>n!==j.priority).map(n=>act('priority',PROJECT85.priorities[n-1],{value:n})).join('')+'</div>';
 return box8('Projet de construction',panel);
}
let filter85='all';
function projectsPanel85(s){
 const h=s.hamlet,all=projects85(h),filters=[['all','Tous'],['planned','Planifiés'],['active','En chantier'],['paused','Interrompus']];
 const list=all.filter(j=>filter85==='all'||j.phase===filter85).sort((a,b)=>b.priority-a.priority||a.parcelId-b.parcelId);
 const setDefault=[1,2,3].filter(n=>n!==h.defaultPriority85).map(n=>gameActionButton(geo,s,{type:'project85',op:'default',value:n},PROJECT85.priorities[n-1])).join('');
 return box8('Projets et chantiers', '<p>'+all.length+' projets · '+assigned85(h)+' adultes réservés · '+TLGAME.remaining(h)+' adultes libres</p><div class="team-build85">'+filters.map(([id,label])=>'<button data-project-filter="'+id+'" aria-pressed="'+(filter85===id)+'">'+label+'</button>').join('')+'</div>'+
 (list.map(j=>{const p=TLGAME.coords(j.parcelId);return '<button class="buy8" data-site="'+j.parcelId+'"><b>'+esc(TLGAME.BUILD[j.building].name)+'</b><br>'+esc(PROJECT85.phases[j.phase])+' · '+progress85(j)+' % · '+j.workers+' adultes<small>'+p.x+', '+p.y+' · '+PROJECT85.priorities[j.priority-1]+'</small></button>'}).join('')||'<p>Aucun projet correspondant. Sélectionnez une parcelle sur la carte pour en planifier un.</p>')+
 '<h4>Priorité par défaut · '+PROJECT85.priorities[h.defaultPriority85-1]+'</h4><div class="team-build85">'+setDefault+'</div>');
}
// Render a reservation, or in-progress work, without drawing the finished asset.
// Coordinates and paint order are shared with the actual territorial renderer.
function drawProject85(g,j,x,y,cell,arms=[]){
 const z=cell/160;g.save();g.translate(x,y);g.scale(z,z);const f=progress85(j)/100;
 const road=j.building==='chemin',field=j.building==='champ'||j.building.startsWith('agri.')&&j.building!=='agri.farm';
 const noise=(i,seed)=>TL06.hash(j.parcelId,i,seed);
 function path(a,b,w,color){g.strokeStyle=color;g.lineWidth=w;g.lineCap='butt';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
 const directions=arms.length?arms:[[0,-1],[0,1]];
 if(j.phase==='planned'){
  g.lineWidth=2;g.strokeStyle='#e3c88a';g.setLineDash([6,5]);g.strokeRect(4,4,152,152);
  if(road){for(const [dx,dy] of directions)path([80,80],[80+80*dx,80+80*dy],2,'#e3c88ab5')}
  g.setLineDash([]);g.fillStyle='#eee0a512';g.fillRect(6,6,148,148);
  if(cell>55){g.fillStyle='#eee0a9';g.font='11px Georgia';g.textAlign='center';g.fillText(TLGAME.BUILD[j.building].name,80,15,144)}
 }else{
  // Weathered disturbed ground blended at its edges, not a solid tile.
  const earth=g.createRadialGradient(80,82,20,80,82,76);
  earth.addColorStop(0,'#a18c65a0');earth.addColorStop(.7,'#a18c6565');earth.addColorStop(1,'#a18c6500');
  g.fillStyle=earth;g.fillRect(3,3,154,154);
  for(let i=0;i<110;i++){let px=17+noise(i,5)*126,py=17+noise(i,6)*126;g.fillStyle=i%3?'#8b7b5940':'#ded0a54b';g.fillRect(px,py,.8+noise(i,7)*2,1.3)}
  if(road){
   // Each work arm follows the same cardinal / diagonal alignment as its
   // actual or reserved neighboring road, without a premature network edge.
   for(const [dx,dy] of directions){
    const len=80*Math.max(.2,f),end=[80+len*dx,80+len*dy];
    path([80,80],end,30,'#75664c72');path([80,80],end,25,'#9b896c');path([80,80],end,17,'#b09a77');
    for(let i=0;i<Math.floor(len/3);i++){const along=noise(i,9)*len,off=(noise(i,10)-.5)*15;g.fillStyle=i%2?'#736958':'#c2af8d';g.fillRect(80+dx*along-dy*off,80+dy*along+dx*off,1.8,1.3)}
   }
   for(let i=0;i<4;i++){g.fillStyle='#b49b78';g.fillRect(17+i*7,130,6,4)}
  }else if(field){
   for(let i=0;i<Math.max(2,Math.ceil(f*10));i++){
    const py=26+i*10;path([23,py+1],[137,py+1],4,'#a38c64');path([24,py],[137,py],1.7,'#75664d');
   }
  }else{
   // Soubassement posé au sol et charpente élevée selon la projection
   // cartographique ; ombre portée commune des éléments verticaux.
   g.fillStyle='#473e2b27';g.fillRect(37,47,94,83);
   g.fillStyle='#b09c78';g.fillRect(33,40,94,83);g.fillStyle='#a18b66';g.fillRect(38,45,84,73);
   if(f>.12){
    g.strokeStyle='#77705d';g.lineWidth=6;g.strokeRect(35,42,90,79);
    for(let i=0;i<10;i++){g.fillStyle=i%3?'#c2b9a2':'#a49d88';g.fillRect(33+i*9.4,39,8,5);g.fillRect(33+i*9.4,118,8,5)}
    for(let i=0;i<9;i++){g.fillStyle=i%3?'#beb29a':'#a49b88';g.fillRect(32,44+i*8.6,6,7);g.fillRect(122,44+i*8.6,6,7)}
   }
   if(f>.3){
    const lift=8+f*20;
    // Two rows of upright timber posts at grounded positions.
    for(const by of [48,118]){
     for(const ax of [34,58,81,104,126]){
      path([ax+1,by+2],[ax+lift*.48,by+8],3,'#554a353c');
      path([ax,by],[ax,by-lift],3.7,'#664d34');path([ax-1,by],[ax-1,by-lift],.9,'#b09166');
     }
     path([33,by-lift+1],[128,by-lift+1],3,'#745437');
     if(f>.45)for(let ax=34;ax<124;ax+=23)path([ax,by],[ax+23,by-lift+2],1.6,'#866443');
    }
    for(const ax of [34,81,126])path([ax,48-lift],[ax,118-lift],2.7,'#8e6e45');
    if(f>.7){
     for(let i=0;i<6;i++)path([35+i*17,47-lift],[35+i*17,118-lift],2,'#a18459');
    }
   }
  }
  // Resource stacks with grain, uneven silhouettes and restrained cast shadow.
  for(let i=0;i<Math.min(7,j.wood);i++){
   const px=16+i*5.2,py=132+noise(i,27)*4;
   g.fillStyle='#4b3b273b';g.fillRect(px+1,py+1,6,16);g.fillStyle=i%2?'#8b653e':'#ac875b';g.fillRect(px,py,4.6,14);
   g.strokeStyle='#635039';g.lineWidth=.55;g.strokeRect(px,py,4.6,14);path([px+1.5,py+2],[px+1.5,py+12],.55,'#c29b6d');
  }
  for(let i=0;i<Math.min(9,j.stone);i++){const px=104+i%3*9+noise(i,21)*2,py=126+Math.floor(i/3)*6;g.fillStyle='#504b3a42';g.fillRect(px+2,py+2,8,6);g.fillStyle=i%2?'#a29a87':'#bbb19d';g.beginPath();g.moveTo(px,py+2);g.lineTo(px+2,py);g.lineTo(px+7,py+.5);g.lineTo(px+8,py+4);g.lineTo(px+2,py+6);g.closePath();g.fill()}
  g.strokeStyle=j.phase==='paused'?'#ad8e75':'#d9b477';g.lineWidth=1.3;g.strokeRect(4,4,152,152);
  if(cell>38){g.fillStyle='#2d3025da';g.fillRect(46,8,68,16);g.fillStyle='#f0e2c2';g.font='12px Georgia';g.textAlign='center';g.fillText(progress85(j)+' %',80,20)}
 }
 g.restore();
}
