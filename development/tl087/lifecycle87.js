/* TL-08.7: alterations share the exact same crew, stock, escrow and progress
   register as construction. Buildings remain on the cadastral map until commit. */
const MON87=Object.freeze({
 'church.west':{name:'Église · façade et tours',kind:'church',family:'religieux',ports:[0],root:true},
 'church.nave':{name:'Église · travée de nef',kind:'church',family:'religieux',ports:[0,4]},
 'church.crossing':{name:'Église · croisée du transept',kind:'church',family:'religieux',ports:[0,2,4,6]},
 'church.choir':{name:'Église · chœur et chevet',kind:'church',family:'religieux',ports:[4]},
 'church.transept':{name:'Église · bras du transept',kind:'church',family:'religieux',ports:[4]},
 'church.sacristy':{name:'Sacristie et trésor',kind:'service',family:'religieux'},
 'civic.hall':{name:'Maison commune / hôtel de ville',kind:'civic',family:'civil',root:true},
 'civic.justice':{name:'Salle de justice',kind:'civic',family:'civil'},
 'civic.guild':{name:'Maison de corporation',kind:'civic',family:'civil'},
 'civic.archive':{name:'Archives et registres',kind:'civic',family:'civil'},
 'civic.council':{name:'Salle du conseil',kind:'civic',family:'civil'},
 'civic.tower':{name:'Beffroi communal',kind:'civic',family:'civil'},
 'civic.wing':{name:'Aile administrative',kind:'civic',family:'civil'},
 'civic.gallery':{name:'Galerie publique',kind:'civic',family:'civil'},
 'civic.courtyard':{name:'Cour institutionnelle',kind:'court',family:'civil'}
});
const monBuild87=Object.fromEntries(entries(MON87).map(([id,d])=>[id,{name:d.name,desc:'Module '+d.family+' · ensemble architectural',wood:d.kind==='court'?2:d.root?12:6,stone:d.kind==='court'?4:d.root?22:14,labour:d.kind==='court'?2:d.root?5:3}]));
const monDirs87=[[0,-1],[1,0],[0,1],[-1,0]];
function dirBetween87(a,b){const x=TLGAME.coords(a),y=TLGAME.coords(b);return monDirs87.findIndex(([u,v])=>x.x+u===y.x&&x.y+v===y.y)}
const ports87=(type,m)=>(MON87[type]?.ports||[]).map(d=>(d/2+m.dir)%4);
function monPair87(a,b){
 const d=dirBetween87(a.parcelId,b.parcelId);if(d<0)return false;
 return !MON87[a.type].ports||!MON87[b.type].ports||ports87(a.type,a.mon87).includes(d)&&ports87(b.type,b.mon87).includes((d+2)%4)
}
function monMeta87(g,h,p,m){
 check8(m&&Object.hasOwn(MON87,p.type),'Module inconnu');
 return {group:int8(m.group,0,g.total-1,'Ensemble invalide'),dir:int8(m.dir,0,3,'Orientation invalide'),level:int8(m.level??1,1,MON87[p.type].kind==='civic'||MON87[p.type].kind==='service'?3:1,'Stade monumental invalide')};
}
function validateMon87(s){
 const plots=s.hamlet.plots.filter(p=>MON87[p.type]),byGroup=new Map();
 for(const p of plots){check8(p.mon87,'Module sans ensemble');const root=plots.find(q=>q.parcelId===p.mon87.group);check8(root&&MON87[root.type].root&&root.mon87.group===root.parcelId&&MON87[root.type].family===MON87[p.type].family,'Ensemble monumental incohérent');check8(!MON87[p.type].root||p===root,'Deux noyaux monumentaux');if(!byGroup.has(root.parcelId))byGroup.set(root.parcelId,[]);byGroup.get(root.parcelId).push(p)}
 for(const [id,parts] of byGroup){
  const root=parts.find(p=>p.parcelId===id),seen=new Set([id]),q=[root];
  check8(neighbors04(id).some(k=>dirBetween87(id,k)===(root.mon87.dir+2)%4&&s.hamlet.plots.some(p=>p.parcelId===k&&['chemin','place'].includes(p.type))),'Façade monumentale sans rue ou place');
  for(let i=0;i<q.length;i++)for(const p of parts)if(!seen.has(p.parcelId)&&monPair87(q[i],p)){seen.add(p.parcelId);q.push(p)}
  check8(seen.size===parts.length,'Un module isolerait une partie du monument');
  for(const p of parts)for(const r of parts)if(p!==r&&dirBetween87(p.parcelId,r.parcelId)>=0&&MON87[p.type].ports&&MON87[r.type].ports)check8(monPair87(p,r),'Raccord de nef incompatible');
  const church=parts.filter(p=>MON87[p.type].ports);
  if(church.length){const used=new Set([id]),todo=[root];for(let i=0;i<todo.length;i++)for(const p of church)if(!used.has(p.parcelId)&&monPair87(todo[i],p)){used.add(p.parcelId);todo.push(p)}check8(church.every(p=>used.has(p.parcelId)),'Les travées doivent se raccorder directement à la nef')}
 }
}
function candidateMon87(g,s,k,type,group,dir){
 const h=s.hamlet;
 check8(Object.hasOwn(MON87,type),'Module inconnu');
 check8(MON87[type].root?group===k:group!==k,'Un module doit rejoindre un ensemble existant');
 let m=monMeta87(g,h,{type},{group,dir,level:1});
 validateMon87({...s,hamlet:{...h,plots:[...h.plots,{type,parcelId:k,mon87:m}]}});
 return m
}
const wearable87=p=>!['champ','land.wood','bois','agri.field','agri.pasture','agri.garden','agri.orchard','agri.vine'].includes(p.type);
const condition87=p=>p.life87?.condition??1000;
const conditionText87=p=>Math.round(condition87(p)/10)+' %';
const activeWork87=(h,k)=>projects85(h).some(j=>j.parcelId===k&&j.work87&&j.phase!=='planned');
const usable87=p=>!p.life87?.abandoned&&condition87(p)>200;
function normalizeLife87(h,p,raw){
 const v=raw??{condition:1000,policy:'normal',abandoned:false,protected:false,wood:TLGAME.BUILD[p.type].wood,stone:TLGAME.BUILD[p.type].stone};
 check8(v&&['normal','intensive','none'].includes(v.policy),'Politique d’entretien invalide');check8(!v.abandoned||!['chemin','place'].includes(p.type),'Une voie publique ne peut être abandonnée');
 return {condition:int8(v.condition,0,1000,'État de conservation invalide'),policy:v.policy,abandoned:bool8(v.abandoned,'Abandon invalide'),protected:bool8(v.protected,'Protection invalide'),wood:int8(v.wood,0,100000,'Capital bois invalide'),stone:int8(v.stone,0,100000,'Capital pierre invalide')};
}
function currentLife87(h,p){return p.life87??normalizeLife87(h,p)}
const usableBeds87=h=>8+sum8(h.plots.filter(p=>p.type==='maison'&&!p.life87?.abandoned).map(p=>Math.max(0,Math.floor((4*lev04(p)-(activeTrade84(p)?4:0))*Math.min(1,condition87(p)/750)))));
const wearFactor87=p=>wearable87(p)?Math.min(1,Math.max(0,condition87(p)/800)):1;
const wearOutput87=(p,o)=>Object.fromEntries(entries(o).map(([r,n])=>[r,Math.max(0,Math.floor(n*wearFactor87(p)))]).filter(([r,n])=>n));
function workLabel87(j){
 const w=j.work87;if(!w)return TLGAME.BUILD[j.building].name;
 const names={upgrade:'Agrandissement',family:'Transformation architecturale',frontage:'Façade riveraine',trade:w.value===null?'Fermeture du commerce':'Spécialisation commerciale',width:'Élargissement de la voie',surface:'Revêtement',module:'Modification de module',variant:'Reconversion productive',turn:'Réorientation',drain:'Irrigation',restore:'Restauration',demolish:'Démolition',monLevel:'Enrichissement monumental',monTurn:'Réorientation monumentale'};
 return (names[w.op]||'Travaux')+' · '+TLGAME.BUILD[j.building].name;
}
const agricultureNoLevel87=p=>p.type==='champ'||p.type.startsWith('agri.')&&!['agri.barn'].includes(p.type);
function transform87(s,p,w){
 let q=structuredClone(p);const h=s.hamlet;
 switch(w.kind){
 case 'urban': transform04(s,q,{op:w.op,value:w.value});break;
 case 'rural':
  check8(rural8[kind8(p)]&&!activeTrade84(p),'Installation inconnue');
  if(w.op==='upgrade'){check8(!agricultureNoLevel87(p),'Les sites agricoles progressent par aménagements, pas par niveaux');check8(p.level<Math.min(3,A8.ruralMaxLevel(kind8(p))),'Stade maximal');q.level++}
  else if(w.op==='variant'){check8(!p.herd&&!p.sown&&p.type!=='prod.mine'&&Object.hasOwn(rural8[kind8(p)].variants,w.value)&&w.value!==p.v,'Variante incompatible ou cycle en cours');q.v=w.value;q.age=0}
  else if(w.op==='turn')q.dir=(p.dir+2)%8;
  else if(w.op==='drain'){check8(job8(p)===0&&!p.irrigated,'Irrigation indisponible');q.irrigated=true}
  else throw Error('Travaux ruraux inconnus');break;
 case 'monument':
  check8(MON87[p.type],'Module inconnu');
  if(w.op==='monLevel'){check8(['civic','service'].includes(MON87[p.type].kind)&&p.mon87.level<3,'Stade monumental maximal');q.mon87.level++}
  else if(w.op==='monTurn')q.mon87.dir=(q.mon87.dir+1)%4;
  else throw Error('Travaux monumentaux inconnus');break;
 case 'life':
  if(w.op==='demolish'){check8(!p.herd&&!p.sown,'Terminez le cycle et retirez le cheptel');return null}
  if(w.op==='restore'){check8(wearable87(p)&&(condition87(p)<1000||p.life87?.abandoned),'Aucune restauration nécessaire');q.life87={...currentLife87(h,p),condition:1000,abandoned:false};break}
  throw Error('Travaux inconnus');
 default:throw Error('Nature de chantier inconnue')
 }
 return q
}
function validateChange87(g,s,p,next){
 const h=s.hamlet,plots=h.plots.flatMap(q=>q===p?(next?[next]:[]):[q]),trial={...s,hamlet:{...h,plots}};
 const map=occupied04(trial);
 check8(connected04(g,s.parcelId,map),'Ces travaux isoleraient une parcelle bâtie');
 check8(connected04(g,s.parcelId,projectMap85(trial)),'Ces travaux isoleraient une réservation');
 validateFrontages04(trial);validateMon87(trial);
 for(const r of plots)if(activeTrade84(r)){
   check8(tradeAccess84(r,map),'Commerce sans accès à une rue ou place.');
   const host=r.street04??r.parcelId,{x,y}=TLGAME.coords(host),here=TLGAME.coords(r.parcelId),side=r.street04===undefined?null:here.y<y?0:here.x>x?2:here.y>y?4:6;
   const d=district04(trial,{sx:x,sy:y,ex:x+1,ey:y+1});
   check8(A8.validateTrade84(d.cells,d.w,d.h,{x:d.left,y:d.top},x,y,side,r.activity04),'Local trop petit ou voie non desservie.');
 }
 for(const r of plots)if(r.type==='maison'&&module04(r).includes('arcade'))check8(arcade04(r,map),'Arcades sans façade riveraine.');
 check8(TLGAME.beds(trial.hamlet)>=TLGAME.population(h)+(h.pending?4:0),'Relogement nécessaire avant ces travaux');
 check8(TLGAME.storage(trial.hamlet)>=h.stock.food,'Transférez les vivres avant ces travaux');
 check8(cap8(trial.hamlet)>=sum8(Object.values(h.e.stock))||cap8(trial.hamlet)>=cap8(h),'Transférez les marchandises avant ces travaux');
 const reachable=TLGAME.reachable(g,s.parcelId,plots);
 check8(h.e.survey.every(k=>reachable.has(k)),'Prospection rendue inaccessible');
 return trial;
}
function workCost87(s,p,w){
 let c;
 if(w.kind==='urban')c=cost04(p,w.op,w.value);
 else if(w.kind==='rural')c=w.op==='upgrade'?{wood:5,stone:3,labour:2}:w.op==='drain'?{wood:2,stone:0,labour:1}:w.op==='turn'?{wood:1,stone:0,labour:1}:{wood:2,stone:1,labour:1};
 else if(w.kind==='monument')c=w.op==='monLevel'?{wood:5,stone:10,labour:3}:{wood:2,stone:3,labour:2};
 else if(w.op==='demolish')c={wood:0,stone:0,labour:Math.max(1,Math.ceil((currentLife87(s.hamlet,p).wood+currentLife87(s.hamlet,p).stone)/15))};
 else if(w.op==='restore'){const l=currentLife87(s.hamlet,p);c={wood:Math.ceil(l.wood*w.damage/2000),stone:Math.ceil(l.stone*w.damage/2000),labour:Math.max(1,Math.ceil(w.damage/300))}}
 else throw Error('Devis inconnu');
 const materials={wood:c.wood,stone:c.stone};if(w.kind==='monument'&&w.op==='monLevel')materials.liant=4;
 return {...c,days:c.labour*8,materials}
}
function workDescriptor87(s,p,w){
 check8(w&&['urban','rural','monument','life'].includes(w.kind)&&typeof w.op==='string','Travaux inconnus');
 const permitted={urban:['upgrade','frontage','trade','family','width','surface','module'],rural:['upgrade','variant','turn','drain'],monument:['monLevel','monTurn'],life:['restore','demolish']};check8(permitted[w.kind].includes(w.op),'Opération de travaux inconnue');
 const v={kind:w.kind,op:w.op,value:w.value??null};
 if(v.kind==='life'&&v.op==='restore')v.damage=int8(w.damage??Math.max(100,1000-condition87(p)),100,1000,'Devis de restauration invalide');
 return v
}
function workTarget87(g,s,j){
 const p=s.hamlet.plots.find(p=>p.parcelId===j.parcelId);check8(p&&p.type===j.building,'Ouvrage à modifier introuvable');
 check8((p.build86?.owner||0)===j.owner,'Le propriétaire a changé');
 check8(!p.life87?.protected||j.work87.op==='restore','Ouvrage protégé : seule la restauration est autorisée');
 const next=transform87(s,p,j.work87);validateChange87(g,s,p,next);return {p,next}
}
function projectQuote87(s,j,tech=j.tech??'basic'){
 if(j.work87){
  check8(tech==='basic','La technique du bâtiment existant est conservée');
  const p=s.hamlet.plots.find(p=>p.parcelId===j.parcelId);check8(p,'Ouvrage absent');
  return workCost87(s,p,j.work87);
 }
 const q=quote86(s,j.building,tech);
 if(MON87[j.building]&&MON87[j.building].kind!=='court')q.materials.liant=4;
 return q
}
function planWork87(g,s,k,kind,op,value,note){
 const h=s.hamlet,p=h.plots.find(p=>p.parcelId===k);
 check8(p&&!projectAt85(h,k),'Ouvrage introuvable ou autre chantier déjà réservé');
 const w=workDescriptor87(s,p,{kind,op,value}),owner=p.build86?.owner||0,j={parcelId:k,building:p.type,phase:'planned',tech:'basic',owner,work87:w,crew86:[],escrow:0,initialEscrow:0,paid:0,qualityWork:0,legacy:false,done:0,workers:0,priority:h.defaultPriority85};
 workTarget87(g,s,j);const q=projectQuote87(s,j);Object.assign(j,{wood:q.wood,stone:q.stone,days:q.days});h.projects85.push(j);note(h,'Projet réservé : '+workLabel87(j)+'.');
}
function newMonPlan87(g,s,a,note){
 const h=s.hamlet,k=a.k??a.parcelId,type=a.building,m=MON87[type],group=a.group??k;
 canPlan85(g,s,k,type);
 let spec,why='';for(const dir of a.dir===undefined?[0,1,2,3]:[a.dir])try{spec=candidateMon87(g,s,k,type,group,dir);break}catch(e){why=e.message}
 check8(spec,why||'Implantation monumentale incompatible');
 const {materials,...c}=contract86(s,type);const j={parcelId:k,building:type,phase:'planned',...c,mon87:spec,done:0,workers:0,priority:h.defaultPriority85};h.projects85.push(j);note(h,'Projet monumental réservé : '+m.name+'.');
}
function lifecycleAction87(g,s,a,note){
 const h=s.hamlet,p=h.plots.find(p=>p.parcelId===a.k);
 if(a.op==='plan')return planWork87(g,s,a.k,a.kind,a.work,a.value,note);
 check8(p&&!projectAt85(h,a.k),'Ouvrage introuvable ou chantier réservé');
 const l=p.life87=currentLife87(h,p);
 if(a.op==='policy'){check8(['normal','intensive','none'].includes(a.value),'Politique inconnue');l.policy=a.value}
 else if(a.op==='protect')l.protected=!l.protected;
 else if(a.op==='abandon'){
  check8(!l.protected&&!l.abandoned&&!['chemin','place'].includes(p.type)&&!p.herd&&!p.sown,'Abandon incompatible');
  const q={...p,life87:{...l,abandoned:true}};validateChange87(g,s,p,q);l.abandoned=true;
 }else if(a.op==='reopen'){check8(l.abandoned&&condition87(p)>200,'Restauration nécessaire');l.abandoned=false}
 else throw Error('Ordre patrimonial inconnu');
 note(h,'Patrimoine : '+TLGAME.BUILD[p.type].name+'.');
}
function complete87(g,s,j){
 const h=s.hamlet;
 if(j.work87){
  const {p,next}=workTarget87(g,s,j),l=currentLife87(h,p),q=projectQuote87(s,j);
  if(!next){
   // Reclaim half the remaining sound material at most; no cash minting.
   const ratio=.5*condition87(p)/1000;
   for(const r of ['wood','stone']){let n=Math.min(100000-get8(h,r),Math.floor(l[r]*ratio));if(n>0){if(j.owner){const value=n*price8[r];if(h.e.money>=value){changeCash86(h,0,-value);changeCash86(h,j.owner,value)}else n=0}if(n)put8(h,r,n)}}
   h.plots=h.plots.filter(x=>x!==p);return null;
  }
  next.build86=p.build86?{...p.build86,paid:Math.min(1000000,p.build86.paid+j.paid)}:{owner:0,tech:'basic',quality:55,resistance:65,paid:j.paid};
  if(j.work87.op!=='restore'){const oldMass=Math.max(1,l.wood+l.stone),added=q.wood+q.stone;next.build86.quality=Math.round((next.build86.quality*oldMass+Math.round(j.qualityWork/j.days)*added)/(oldMass+added))}
  next.life87={...currentLife87(h,next),wood:Math.min(100000,l.wood+(j.work87.op==='restore'?0:q.wood)),stone:Math.min(100000,l.stone+(j.work87.op==='restore'?0:q.stone))};
  h.plots[h.plots.indexOf(p)]=next;return next;
 }
 const p=site8({parcelId:j.parcelId,type:j.building,lastWorked:-1});
 if(j.mon87)p.mon87=structuredClone(j.mon87);
 assetMeta86(h,p,{owner:j.owner,tech:j.tech,quality:Math.round(j.qualityWork/j.days),paid:j.paid});
 p.life87=normalizeLife87(h,p,{condition:1000,policy:'normal',abandoned:false,protected:false,wood:j.wood,stone:j.stone});h.plots.push(p);return p
}
function upkeep87(s){
 const h=s.hamlet,cl=weather8(s,h.month);
 for(const p of h.plots){
  if(!wearable87(p))continue;
  const l=p.life87=currentLife87(h,p),b=p.build86,used=p.lastWorked===h.month-1&&h.month>0;
  let wear=Math.max(1,Math.round((3+(cl==='Pluvieux'?2:0)+(used?2:0)+(l.abandoned?2:0))*100/(b?.resistance||65)*(1+(65-(b?.quality||55))/100)));
  l.condition=Math.max(0,l.condition-wear);
  if(l.abandoned||l.policy==='none'||h.month%3!==0||l.condition>(l.policy==='intensive'?950:900)||projectAt85(h,p.parcelId))continue;
  const owner=b?.owner||0,r=p.type==='chemin'||p.type==='place'||(b?.tech==='masonry')||MON87[p.type]?'stone':'wood',n=1,materialPrice=owner?price8[r]:0,id=availableIds86(h)[0];
  if(!id||get8(h,r)<n||cash86(h,owner)<1+materialPrice)continue;
  if(materialPrice){changeCash86(h,owner,-materialPrice);changeCash86(h,0,materialPrice)}
  changeCash86(h,owner,-1);changeCash86(h,familyId86(id),1);put8(h,r,-n);h.labourUsed++;h.training86.push(id);l.condition=Math.min(1000,l.condition+60);
  log8(h,'Entretien : '+TLGAME.BUILD[p.type].name+' · 1 '+item8(r)+' et 1 d.');
 }
}
function patrimony87(s,p){
 const h=s.hamlet,l=currentLife87(h,p),act=(op,label,more={})=>gameActionButton(geo,s,{type:'life87',op,k:p.parcelId,...more},label);
 let body='<p><b>'+conditionText87(p)+'</b> · '+(l.abandoned?'Abandonné':usable87(p)?'En service':'Très dégradé')+' · '+ownerName86(p.build86?.owner||0)+'</p><div class="build-progress85"><span style="width:'+l.condition/10+'%"></span></div>';
 if(p.type==='maison')body+='<p>Capacité utile : '+(l.abandoned?0:Math.floor((4*lev04(p)-(activeTrade84(p)?4:0))*Math.min(1,l.condition/750)))+' / '+(4*lev04(p)-(activeTrade84(p)?4:0))+' places.</p>';
 if(projectAt85(h,p.parcelId))return box8('État et patrimoine',body);
 if(wearable87(p))body+='<h4>Entretien automatique</h4><p>Le propriétaire finance le matériau et 1 denier ; un adulte libre est nécessaire.</p>'+[['none','Aucun'],['normal','Normal'],['intensive','Renforcé']].filter(([id])=>id!==l.policy).map(([value,label])=>act('policy',label,{value})).join('')+'<p>Politique actuelle : '+({none:'Aucun',normal:'Normal',intensive:'Renforcé'})[l.policy]+'</p>'+act('plan','Planifier la restauration',{kind:'life',work:'restore'});
 body+=act('protect',l.protected?'Lever la protection patrimoniale':'Protéger le bâtiment')+(l.abandoned?act('reopen','Réoccuper'):act('abandon','Abandonner sans démolir'))+act('plan','Planifier la démolition',{kind:'life',work:'demolish'});
 if(MON87[p.type])body+='<h4>Ensemble monumental · '+MON87[p.type].family+'</h4><p>Module '+p.mon87.level+' · orientation '+['Sud','Ouest','Nord','Est'][p.mon87.dir]+'</p>'+act('plan','Enrichir le module',{kind:'monument',work:'monLevel'})+act('plan','Pivoter le module',{kind:'monument',work:'monTurn'})+'<p>Sélectionnez une parcelle voisine pour ajouter un module compatible.</p>';
 return box8('État et patrimoine',body)
}
function monumentShop87(s,k){
 const h=s.hamlet,gs=[...new Set(h.plots.filter(p=>p.mon87&&neighbors04(k).includes(p.parcelId)).map(p=>p.mon87.group))];
 let body=entries(MON87).filter(([t,d])=>d.root).map(([t,d])=>gameActionButton(geo,s,{type:'project85',op:'plan',building:t,k},'Planifier · '+d.name)).join('');
 for(const group of gs){const root=h.plots.find(p=>p.parcelId===group);body+='<h4>'+esc(MON87[root.type].name)+'</h4>'+entries(MON87).filter(([t,d])=>!d.root&&d.family===MON87[root.type].family).map(([t,d])=>gameActionButton(geo,s,{type:'project85',op:'plan',building:t,k,group},'Ajouter · '+d.name)).join('')}
 return '<details><summary>Monuments modulaires</summary>'+body+'</details>'
}
function drawWork87(g,j,x,y,cell){
 g.save();g.translate(x,y);g.scale(cell/160,cell/160);g.strokeStyle=j.phase==='paused'?'#ad8e75':'#e3c88a';g.lineWidth=2;g.setLineDash(j.phase==='planned'?[6,5]:[]);g.strokeRect(4,4,152,152);g.setLineDash([]);
 if(j.phase!=='planned'){for(let i of [9,145])for(let n=0;n<4;n++){let py=41+n*25;g.fillStyle='#755b3c';g.fillRect(i,py,4,26);g.strokeStyle='#b29566';g.lineWidth=1.5;g.beginPath();g.moveTo(i,py);g.lineTo(i+9,py+25);g.stroke()}g.fillStyle='#2d3025da';g.fillRect(44,8,72,16);g.fillStyle='#f0e2c2';g.font='12px Georgia';g.textAlign='center';g.fillText(progress85(j)+' %',80,20)}
 g.restore()
}
