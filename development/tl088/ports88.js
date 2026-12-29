const PORT88=Object.fromEntries(entries(A8.portDefs).flatMap(([type,d])=>entries(d.variants).map(([v,name])=>[type+'.'+v,{name,kind:'port',family:'portuaire',root:true,type,variant:v,terrain:d.terrain,max:d.stages.length,cost:d.cost}])));
const portType88=p=>PORT88[p?.type??p?.building];
const waterPort88=p=>portType88(p)?.terrain==='water';
function portData88(p){let d=portType88(p);return d&&{type:d.type,variant:d.variant,dir:(4+2*p.mon87.dir)%8,level:p.mon87.level}}
const next88=(k,d)=>{let {x,y}=TLGAME.coords(k),[u,v]=monDirs87[d/2];return TL06.inside(x+u,y+v)?TL06.idx(x+u,y+v):-1};
function validatePorts88(g,s){
 const all=s.hamlet.plots.filter(portType88),m=occupied04(s),seen=new Set(),queue=[];
 for(const p of all){
  const c=portData88(p),d=PORT88[p.type],k=p.parcelId;
  check8(!!g.inspect(k)?.water===waterPort88(p),'Terrain portuaire incompatible');
  for(const z of A8.portFacing(c)){const n=next88(k,z);check8(n>=0&&g.inspect(n)?.water,'Cette orientation ne longe pas l’eau.');if(c.type==='port.shipyard')check8(!m.has(n),'Cale de lancement occupée')}
  if(d.type==='port.jetty'){
   const n=next88(k,(c.dir+4)%8),q=portData88(m.get(n));
   check8(q&&A8.portLink(q,c,c.dir),'Jetée sans raccord à un quai ou une estacade.');
   // No bathymetry in the main map: only maritime water, not narrow river channels.
   check8(g.inspect(k).terrain==='Mer','Jetée maritime uniquement : chenal fluvial réservé.');
   check8(neighbors04(k).some(n=>g.inspect(n)?.water&&!m.has(n)),'Conservez un passage d’eau libre.')
  }
  if(d.type==='port.warehouse'){const q=portData88(m.get(next88(k,c.dir)));check8(q&&['port.quay','port.corner','port.landing'].includes(q.type)&&A8.portLink(c,q,c.dir),'Entrepôt sans quai côté terre.')}
  if([0,2,4,6].some(z=>A8.portEdge(c,z)==='land'&&['chemin','place'].includes(m.get(next88(k,z))?.type))){seen.add(k);queue.push(p)}
 }
 for(let i=0;i<queue.length;i++){let p=queue[i],c=portData88(p);for(let z of [0,2,4,6]){let n=next88(p.parcelId,z),q=m.get(n),d=portData88(q);if(!d||seen.has(n)||!A8.portLink(c,d,z))continue;seen.add(n);queue.push(q)}}
 check8(all.every(p=>seen.has(p.parcelId)),'Ouvrage portuaire sans desserte terrestre.');
}
function candidatePort88(g,s,k,type,group,dir){
 check8(group===k,'Ouvrage portuaire indépendant.');
 const m=monMeta87(g,s.hamlet,{type},{group,dir,level:1});
 validatePorts88(g,{...s,hamlet:{...s.hamlet,plots:[...s.hamlet.plots,{type,parcelId:k,mon87:m}]}});
 return m
}
function portShop88(s,k){
 const water=!!geo.inspect(k)?.water,near=neighbors04(k).some(n=>geo.inspect(n)?.water||portType88(atPlot88(s.hamlet,n)));
 if(!near&&!water)return '';
 const b=entries(PORT88).filter(([t,d])=>(d.terrain==='water')===water).map(([t,d])=>gameActionButton(geo,s,{type:'project85',op:'plan',building:t,k},'Planifier · '+d.name)).join('');
 return '<details open><summary>Ouvrages portuaires</summary>'+b+'</details>'
}
