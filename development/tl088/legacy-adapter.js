/* Native V10.11.6/TL-04.32 geometry, isolated from the current renderer. */
const legacy88=(()=>{
__LEGACY_SOURCE__
 const fixed=Object.fromEntries(Object.entries(FIXED_MONUMENTS).map(([id,d])=>['legacy.'+id,{name:d.name,family:+id>=15?'religieux':+id>=11?'militaire':+id>=7||+id===3?'civil':'religieux',kind:'legacy',root:true,id:+id,stone:d.stone,roof:d.roof}]));
 const plans=Object.fromEntries([...Object.entries(ABBEY_TEMPLATES).map(([id,d])=>['plan.abbey.'+id,{name:d.name,family:'religieux',kind:'plan',root:true,plan:id}]),...Object.entries(CASTLE_TEMPLATES).map(([id,d])=>['plan.castle.'+id,{name:d.name,family:'militaire',kind:'plan',root:true,plan:id}])]);
 const catalogue={'legacy.cathedral':{name:'Cathédrale gothique · historique',kind:'legacy',family:'religieux',root:true,id:0,stone:'limestone',roof:'slate'},'legacy.reims':{name:'Cathédrale gothique · Reims',kind:'legacy',family:'religieux',root:true,id:0,model:'reims',stone:'pale',roof:'slate'},'legacy.abbey':{name:'Abbaye historique',kind:'legacy',family:'religieux',root:true,id:1,stone:'limestone',roof:'tile'},...fixed,...plans};
 const spec=(type,dir)=>{const d=catalogue[type];return d.id>1?fixedSpec(d.id,dir):{type:d.id,n:2,side:false,extra:false,dir,towers:d.id===0?3:1,annex:0,chapels:0,stone:d.stone,roof:d.roof,...(d.model?{model:d.model}:{})}};
 const rot=(x,y,d)=>[[x,y],[-y,x],[-x,-y],[y,-x]][d];
 function parts(type,dir){
  const d=catalogue[type];if(d.kind==='legacy')return [{at:[0,0],type,spec:spec(type,dir)}];
  const abbey=type.startsWith('plan.abbey.'),layout=abbey?abbeyLayout(d.plan,dir):castleLayout(d.plan,dir);
  const a=layout.sites.map(s=>({at:s.at,type:'legacy.'+s.type,spec:fixedSpec(s.type,s.dir,undefined,abbey&&ABBEY_TEMPLATES[d.plan].gothic?'slate':undefined)}));
  const used=new Set(a.flatMap(p=>plan196(p.spec).map(([x,y])=>[x+p.at[0],y+p.at[1]].join(','))));
  for(const s of layout.cells){const k=s.at.join(',');if(used.has(k))throw Error('Collision des modules historiques '+type+' '+k);used.add(k);a.push({at:s.at,role:s.role,dir:s.role==='gate'&&d.plan==='palace'&&k!=='0,0'?(dir+1)%4:dir});}
  // Keep the old reserved castle courts. Formerly empty spaces have working surfaces.
  for(const xy of layout.reserved){const k=xy.join(',');if(!used.has(k)){used.add(k);a.push({at:xy,role:'court',dir});}}
  if(!abbey){const slots=d.plan==='compact'?[[1,-3,'store'],[-1,-1,'kitchen']]:d.plan==='quadrangular'?[[-1,-3,'barracks'],[1,-2,'smithy'],[-2,-1,'kitchen'],[-2,-2,'store']]:[[-3,-1,'kitchen'],[-2,-1,'store'],[1,-3,'barracks'],[1,-1,'smithy']];
    for(const [x,y,t] of slots){let k=rot(x,y,dir).join(','),p=a.find(p=>p.at.join(',')===k);if(p&&['court','garden','paved'].includes(p.role))p.role=t;}
  }
  return a;
 }
 function footprint(type,dir){return uniqueCells(parts(type,dir).flatMap(p=>p.spec?plan196(p.spec).map(([x,y])=>[x+p.at[0],y+p.at[1]]):[p.at]));}
 const isFort=p=>['wall','square','round','gate'].includes(p.role);
 function fortSpec(p,neighbors,level,stone='limestone'){
  const passage=p.dir%2?'ew':'ns',rank=level+2,links=[];
  for(const q of neighbors){let dx=q.at[0]-p.at[0],dy=q.at[1]-p.at[1];if(Math.abs(dx)+Math.abs(dy)!==1||!isFort(q))continue;
    if(p.role==='gate'&&(passage==='ns'?dy!==0:dx!==0))continue;
    if(q.role==='gate'&&(q.dir%2?dx!==0:dy!==0))continue;
    links.push({dx,dy,rank:fortLinkRank(rank,(q.level??level)+2)});
  }return {kind:p.role,rank,links,passage,type:1,n:1,side:false,extra:false,dir:0,stone,roof:'terrace'};
 }
 const fc=new Map();
 function fortRaster(s){let k=JSON.stringify(s);if(!fc.has(k)){fc.set(k,model197(s,true));if(fc.size>24)fc.delete(fc.keys().next().value)}return fc.get(k)}
 function append(g,objects,m,x,y){let X=(x+m.l)*P,Y=(y+m.t)*P;bands199(m).forEach(({img,y:offset,h},bin)=>objects.push({z:Y+bandDepth(bin),draw:()=>g.drawImage(img,X,Y+offset,m.w*P,h)}))}
 function render(g,objects,x,y,spec){append(g,objects,sprite199(spec),x,y)}
 function fort(g,objects,x,y,spec){append(g,objects,fortRaster(spec),x,y)}
 return {catalogue,parts,footprint,fortSpec,render,fort};
})();
