function legacyGround88(g,s,x,y,c){
 const d=MON87[c.mon87.type],role=c.legacyRole;
 if(d.kind==='port') {const q=portData88(pseudoPort88(c));if(q.type!=='port.jetty')portTransform(g,x,y,q.dir,()=>portLocalLand(g,s,x,y,q));return}
 if(d.kind==='fort'&&d.role!=='gate'||['wall','square','round'].includes(role)){
   for(let z of [0,2,4,6]){let n=neighbor(s,x,y,z),[u,v]=DIRS[z];if(n?.monId===c.monId&&!['wall','square','round'].includes(n.legacyRole)&&MON87[n.mon87?.type]?.kind!=='fort'||n?.monId===c.monId&&['garden','court','paved','well','road','stable','store','smithy','kitchen','barracks'].includes(n.legacyRole))groundPatch(g,x*P+(u>0?80:0),y*P+(v>0?80:0),u?80:P,v?80:P,'gravel',seedAt(x,y,431))}
   return
 }
 if(role==='garden'||d.kind==='garden'){fillBox(g,x*P,y*P,P,P,groundFill(g,'paved'));groundPatch(g,x*P+12,y*P+12,P-24,P-24,'mixed',seedAt(x,y,431));return}
 const urban=d.family==='civil'||d.kind==='plan'||d.kind==='fort'||c.paved88||['court','paved','gate','road','well'].includes(role);
 groundPatch(g,x*P,y*P,P,P,urban?'paved':'gravel',seedAt(x,y,430))
}
function legacyObjects88(g,s,c,region,objects){
 const p=c.mon87,d=MON87[p.type];
 if(d.kind==='port'){monMeshObjects(g,s,p,region,objects);return}
 if(d.kind==='legacy'||d.kind==='plan'){
  for(const a of legacy88.parts(p.type,p.dir)){
   const x=p.x+a.at[0],y=p.y+a.at[1];
   if(a.spec){legacy88.render(g,objects,x,y,a.spec);continue}
   if(['wall','square','round','gate'].includes(a.role)){let ns=legacy88.parts(p.type,p.dir);legacy88.fort(g,objects,x,y,legacy88.fortSpec(a,ns,3));continue}
   if(['store','smithy','kitchen','barracks','stable','court'].includes(a.role)){
    let type=a.role==='stable'?'court.stable':a.role==='court'?'fort.yard':'fort.'+a.role,part={type,x,y,dir:a.dir,level:1,stone:'limestone',roof:'tile'};
    monMeshObjects(g,s,part,region,objects);continue
   }
   if(a.role==='well')objects.push({z:y*P+90,draw:()=>eqFountain(g,x*P+80,y*P+80,seedAt(x,y,430))});
   if(a.role==='garden')objects.push({z:y*P+100,draw:()=>{for(const [u,v,i] of [[40,47,0],[120,109,1]])drawTree(g,x*P+u,y*P+v,35,i,seedAt(x,y,i))}});
  }return
 }
 if(d.kind==='fort'){
  let a={at:[p.x,p.y],role:d.role,dir:p.dir,level:p.level},ns=[];
  for(const z of [0,2,4,6]){let [u,v]=DIRS[z],q=monPartAt(s,p.x+u,p.y+v),e=MON87[q?.type];if(e?.kind==='fort'&&q.group===p.group)ns.push({at:[q.x,q.y],role:e.role,dir:q.dir,level:q.level})}
  legacy88.fort(g,objects,p.x,p.y,legacy88.fortSpec(a,ns,p.level));return
 }
 if(d.kind==='garden'){objects.push({z:p.y*P+100,draw:()=>{for(const [u,v,i] of [[40,47,0],[120,109,1]])drawTree(g,p.x*P+u,p.y*P+v,35,i,seedAt(p.x,p.y,i))}});return}
 if(p.type==='court.well'){objects.push({z:p.y*P+90,draw:()=>eqFountain(g,p.x*P+80,p.y*P+80,seedAt(p.x,p.y,430))});return}
 if(p.type==='court.paved')return;
 monumentObjects87(g,s,p.x,p.y,c,region,objects)
}

function pseudoPort88(c){return c?.mon87?{type:c.mon87.type,mon87:c.mon87}:null}
const portModuleAt=(s,x,y)=>portData88(pseudoPort88(at(s,x,y)));
