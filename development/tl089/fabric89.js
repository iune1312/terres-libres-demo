/* TL-08.9: one read-only interface between the cadastral landscape and
   the public realm. All quantities are renderer coordinates (160 = 25 m).
   Do not create occupancy, resources, rights, or fabricated buildings. */
const CARD89=[0,2,4,6],urbanHouse89=c=>isHome(c)&&c.family!=='rural'&&c.level>=3&&!c.productiveOnly;
const opposite89=d=>(d+4)%8;
function monumentEdge89(s,x,y,d){
 const n=neighbor(s,x,y,d);if(!n?.mon87)return false;
 const p=n.mon87,t=MON87[p.type],face=opposite89(d);
 if(t.kind==='port')return portEdge(portData88(pseudoPort88(n)),face)==='land';
 if(n.legacyRole==='gate'){const z=n.legacyRoleDir??p.dir;return face===(4+2*z)%8||face===2*z;}
 if(['wall','square','round','garden'].includes(n.legacyRole)||t.kind==='fort'&&t.role!=='gate')return false;
 if(t.family==='civil'&&t.root)return true;
 return !!t.root&&p.x===x+DIRS[d][0]&&p.y===y+DIRS[d][1]&&face===(4+2*p.dir)%8;
}
function edgeFront89(s,x,y,d){
 const c=at(s,x,y),n=neighbor(s,x,y,d),[u,v]=DIRS[d];
 if(urbanHouse89(c?.frontages?.[d]))return 'integrated';
 if(urbanHouse89(n))return front(s,x+u,y+v).dir===opposite89(d)?'house':'boundary';
 if(isYard(n)&&urbanHouse89(s.cells[n.ownerRoad]?.frontages?.[n.side]))return 'boundary';
 if(isPlace(n)&&linked(s,x,y,d))return 'square';
 if(monumentEdge89(s,x,y,d))return 'monument';
 return null;
}
function urbanStreet89(s,x,y){
 const c=at(s,x,y);if(!isRoad(c))return false;
 return CARD89.some(d=>edgeFront89(s,x,y,d));
}
function streetFabric89(s,x,y){
 const c=at(s,x,y);if(!isRoad(c))return null;
 const surface=parcelSurface(s,x,y),links=ports(s,x,y);
 const edges=CARD89.map(dir=>({dir,kind:edgeFront89(s,x,y,dir)})).filter(e=>e.kind);
 const streets=links.filter(d=>!(d%2)&&isRoad(neighbor(s,x,y,d))).map(d=>{const [u,v]=DIRS[d];return {d,urban:urbanStreet89(s,x+u,y+v)}});
 const junction=links.length>=3&&!links.some(d=>d%2);
 const developed=streets.filter(e=>e.urban).length;
 // Only a genuinely urban crossroads/square is mineralized in its entirety.
 // A paved country lane, adjacent farm, or diagonal clearance is not a square.
 const full=surface.material==='paved'&&!links.some(d=>d%2)&&(
   edges.some(e=>e.kind==='square')||
   edges.some(e=>e.dir===0)&&edges.some(e=>e.dir===4)||
   edges.some(e=>e.dir===2)&&edges.some(e=>e.dir===6)||
   junction&&edges.length+developed>=2);
 return {material:surface.material,edges,links,full,junction,developed};
}
function strip89(x,y,dir,depth,start=0,end=P){
 const X=x*P,Y=y*P;return dir===0?[X+start,Y,end-start,depth]:dir===4?[X+start,Y+P-depth,end-start,depth]:dir===6?[X,Y+start,depth,end-start]:[X+P-depth,Y+start,depth,end-start];
}
function streetGround89(g,s,x,y){
 const c=at(s,x,y),f=streetFabric89(s,x,y),X=x*P,Y=y*P;
 if(f.full){groundPatch(g,X,Y,P,P,f.material,seedAt(x,y,890));g.fillStyle='#ded1b622';g.fillRect(X,Y,P,P);return}
 // Connect the public edge to the carriageway rather than laying a path
 // through grass toward every single house. Keep quiet edges and rural verges.
 for(const e of f.edges){
  let depth=P/2,material=f.material;
  // A junction's buildings are squeezed toward the corners; the whole
  // side is still public ground, but the road painter keeps the real width.
  const r=strip89(x,y,e.dir,depth);groundPatch(g,...r,material,seedAt(x,y,891+e.dir));if(material==='paved'){g.fillStyle='#ded1b622';g.fillRect(...r)}
 }
 // Existing rural frontage foundations remain dirt; no full paving.
 if(hasFrontages(c))for(const q of roadFrontageLayout(s,x,y)){
  if(f.edges.some(e=>e.dir===q.sideRoad))continue;
  const b=footprint(q);groundPatch(g,b.l-2,b.t-2,b.r-b.l+4,b.b-b.t+4,'earth',seedAt(x,y,892));
 }
}
function homeFront89(g,s,x,y){
 const c=at(s,x,y),f=front(s,x,y),surface=parcelSurface(s,x,y);
 if(!urbanHouse89(c)||!['road','place'].includes(f.type)||surface.policy!=='auto')return;
 const [u,v]=DIRS[f.dir],n=neighbor(s,x,y,f.dir),cover=isRoad(n)?parcelSurface(s,x+u,y+v).material:ownPlaceCover(s,x+u,y+v);
 // A 1.1–2.2 m threshold matching the street; rear garden keeps its own surface.
 const qs=plotLayout(s,x,y).filter(q=>q.main);if(!qs.length)return;
 let depth=Math.max(9,...qs.map(q=>{let b=footprint(q);return f.dir===0?b.t-y*P:f.dir===4?(y+1)*P-b.b:f.dir===6?b.l-x*P:(x+1)*P-b.r}))+3;
 groundPatch(g,...strip89(x,y,f.dir,Math.min(14,depth)),cover,seedAt(x,y,894));
}
function streetThreshold89(g,s,x,y,d,surface){
 const c=at(s,x,y),n=neighbor(s,x,y,d),[u,v]=DIRS[d];if(!isHome(c)||!isRoad(n))return;
 if(urbanHouse89(c))return; // broad public apron, not an isolated spur.
 const X=(x+.5)*P,Y=(y+.5)*P;
 g.lineCap='butt';g.strokeStyle=groundFill(g,surface.access);g.lineWidth=c.family==='rural'?9:14;g.beginPath();g.moveTo(X+u*P*.43,Y+v*P*.43);g.lineTo(X+u*P,Y+v*P);g.stroke();
}
function heritageSurface89(s,x,y,c){
 const d=MON87[c.mon87.type],role=c.legacyRole;
 if(d.kind==='port')return null;
 if(role==='garden'||d.kind==='garden')return 'garden';
 if(['wall','square','round'].includes(role)||d.kind==='fort'&&d.role!=='gate')return 'wall';
 if(role==='paved'||c.mon87.type==='court.paved')return 'paved';
 // Monumental courtyards are not all town squares. Military service yards,
 // stable/working courts and rural monastic grounds keep permeable surfaces.
 if(['court','store','smithy','kitchen','barracks','stable','well'].includes(role))return role==='well'&&c.paved88?'paved':'gravel';
 if(['gate','road'].includes(role)||d.role==='gate')return c.paved88?'paved':'gravel';
 if(d.family==='civil'||d.kind==='court'&&c.paved88)return 'paved';
 if(d.kind==='plan')return c.paved88?'paved':'gravel';
 return c.paved88?'paved':'gravel';
}
function inspectFabric89(cells,w,h,origin){
 const prev=[W,H,originX04,originY04];W=w;H=h;originX04=origin.x;originY04=origin.y;
 try{const s={cells,disabled:new Set(),alleys:new Set()};return cells.map((c,i)=>{
  let [x,y]=cellXY(i);
  if(isRoad(c))return {...streetFabric89(s,x,y),buildings:roadFrontageLayout(s,x,y).map(q=>({...q,rect:footprint(q)}))};
  if(isHome(c))return {front:front(s,x,y),surface:parcelSurface(s,x,y),party:CARD89.filter(d=>compatible(s,x,y,d)),buildings:plotLayout(s,x,y).map(q=>({...q,rect:footprint(q)}))};
  if(c.mon87)return {surface:heritageSurface89(s,x,y,c)};
  return c.kind==='agri'?{surface:parcelSurface(s,x,y)}:null;
 })}finally{[W,H,originX04,originY04]=prev}
}
