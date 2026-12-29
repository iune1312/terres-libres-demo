/* One contract and one owner per historical monument; the whole cadastral
   footprint is derived, never trusted from a save or duplicated into assets. */
const OLD88=A8.legacy88, BIG88=OLD88.catalogue;
const EXTRA88={
 'fort.gate':{name:'Porte fortifiée',kind:'fort',family:'militaire',root:true,role:'gate'},
 'fort.wall':{name:'Courtine maçonnée',kind:'fort',family:'militaire',role:'wall'},
 'fort.square':{name:'Tour carrée',kind:'fort',family:'militaire',role:'square'},
 'fort.round':{name:'Tour ronde',kind:'fort',family:'militaire',role:'round'},
 'fort.barracks':{name:'Caserne et corps de garde',kind:'service',family:'militaire'},
 'fort.store':{name:'Magasins de garnison',kind:'service',family:'militaire'},
 'fort.smithy':{name:'Forge castrale',kind:'service',family:'militaire'},
 'fort.kitchen':{name:'Cuisines castrales',kind:'service',family:'militaire'},
 'fort.yard':{name:'Basse-cour de service',kind:'yard',family:'militaire'},
 'court.paved':{name:'Parvis / cour pavée',kind:'court',family:'civil'},
 'court.garden':{name:'Jardin clos',kind:'garden',family:'civil'},
 'court.well':{name:'Cour avec puits',kind:'court',family:'civil'},
 'court.stable':{name:'Écurie de service',kind:'civic',family:'militaire'}
};
const footprintCache88=new Map();
function offsets88(type,dir=0){
 if(!BIG88[type])return [[0,0]];
 let key=type+'/'+dir;if(!footprintCache88.has(key))footprintCache88.set(key,OLD88.footprint(type,dir));return footprintCache88.get(key)
}
function cells88(p){
 const type=p.type??p.building,k=p.parcelId;
 if(!BIG88[type])return [k];
 const n=TL06.N,x=k%n,y=Math.floor(k/n),a=offsets88(type,p.mon87?.dir??0);
 return a.map(([u,v])=>TL06.inside(x+u,y+v)?TL06.idx(x+u,y+v):-1)
}
function footprintMap88(origin,plots,validate=true){
 const m=new Map([[origin,{type:'camp',parcelId:origin}]]);
 for(const p of plots)for(const k of cells88(p)){
  if(validate)check8(k>=0&&!m.has(k),'Emprise hors carte ou parcelle déjà occupée');
  m.set(k,p)
 }return m
}
const atPlot88=(h,k)=>h.plots.find(p=>cells88(p).includes(k));
const area88=p=>cells88(p).length;
function heritageBuild88(type,d){
 if(BIG88[type]){
  const n=offsets88(type,0).length;
  return {name:d.name,desc:'Édifice historique · '+n+' parcelle(s) · emprise entière réservée',wood:Math.max(4,n*5),stone:Math.max(10,n*12),labour:Math.max(3,n*3)}
 }
 if(d.kind==='fort')return {name:d.name,desc:'Maçonnerie défensive · raccords aux courtines',wood:d.role==='gate'?12:3,stone:d.role==='gate'?24:16,labour:4};
 return null
}
function checkHeritage88(g,s,p,map){
 const h=s.hamlet,ks=cells88(p);
 check8(ks.includes(p.parcelId),'Ancre monumentale invalide');
 check8(ks.length<=URBAN04.limit,'Emprise excessive');
 for(const k of ks){
  check8(k>=0&&k!==s.parcelId&&g.inspect(k)&&!g.inspect(k).water,'Emprise en eau ou hors carte.');
  check8(!h.e?.neighbors?.some(n=>n.k===k),'Une communauté extérieure occupe cette emprise.');
  check8(!map.has(k),'Emprise déjà occupée ou réservée.');
  check8(!reserved04(g,k,map),'Emprise sur dégagement de voie diagonale.')
 }
 const trial=new Map(map);for(const k of ks)trial.set(k,p);
 check8(trial.size<=URBAN04.limit+1&&connected04(g,s.parcelId,trial),'Emprise déconnectée ou limite cadastrale atteinte.');
 return trial
}
function access88(p,plots){
 const m=new Map(plots.flatMap(q=>cells88(q).map(k=>[k,q]))),owned=new Set(cells88(p));
 // Historical fixed footprints and compounds may connect on any outside edge.
 return [...owned].some(k=>neighbors04(k).some(n=>!owned.has(n)&&['chemin','place'].includes(m.get(n)?.type)))
}
function bigCandidate88(g,s,k,type,group,dir){
 check8(group===k,'Un édifice historique possède sa propre identité.');
 let m=monMeta87(g,s.hamlet,{type},{group,dir,level:1}),p={type,parcelId:k,mon87:m},h=s.hamlet;
 checkHeritage88(g,s,p,footprintMap88(s.parcelId,projectedPlots85(h).filter(q=>q.parcelId!==k)));
 check8(access88(p,h.plots),'Un accès réel à une rue ou place est nécessaire.');
 return m
}
function historicalShop88(s,k){
 let h=s.hamlet;if(!neighbors04(k).some(n=>['chemin','place'].includes(atPlot88(h,n)?.type)))return '';
 // Cards use precise simulation checks; categories avoid repeating the main catalogue.
 return '<details><summary>Édifices historiques et plans</summary>'+['religieux','civil','militaire'].map(f=>'<h4>'+({religieux:'Religieux',civil:'Civils',militaire:'Militaires'})[f]+'</h4>'+entries(BIG88).filter(([t,d])=>d.family===f).map(([t,d])=>gameActionButton(geo,s,{type:'project85',op:'plan',building:t,k},'Planifier · '+d.name,offsets88(t).length+' parcelle(s)')).join('')).join('')+'</details>'
}
