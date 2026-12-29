/* TL-08.10 — Organic minor streets. Logical links, land, ownership and
   road width do not move. Only geometric center lines bend within the cell.
   End points are shared by both parcels, even when the viewport changes. */
function organicAxis810(s,x,y){
 const c=at(s,x,y);if(!isRoad(c)||c.trace810!=='organic'||c.width==='wide')return null;
 const pp=ports(s,x,y);
 if(pp.length!==2||pp[0]%2||pp[1]!==((pp[0]+4)%8))return null;
 // A public or gate entrance uses the fixed junction geometry.
 if([0,2,4,6].some(d=>neighbor(s,x,y,d)?.mon87||isPlace(neighbor(s,x,y,d))))return null;
 return pp.includes(2)?'ew':'ns';
}
const ease810=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function organicPath810(s,x,y){
 const axis=organicAxis810(s,x,y);if(!axis)return null;
 const ew=axis==='ew',c=at(s,x,y),d0=ew?6:0,d1=ew?2:4,[u,v]=DIRS[d0],[a,b]=DIRS[d1],
  first=organicAxis810(s,x+u,y+v)===axis,last=organicAxis810(s,x+a,y+b)===axis,
  along=ew?originX04+x:originY04+y,cross=ew?originY04+y:originX04+x,
  phase=(Math.imul(cross+13,2654435761)>>>0)%6283/1000,
  width0=edgeWidth(s,x,y,d0),width1=edgeWidth(s,x,y,d1),mid=(armWidth(c,d0)+armWidth(c,d1))/2,
  amp=13,pts=[];
 for(let i=0;i<=24;i++){
  const t=i/24,blend=(first?1:ease810(t*2))*(last?1:ease810((1-t)*2)),
   offset=amp*Math.sin((along+t)*Math.PI/3+phase)*blend,
   w=t<.5?width0+(mid-width0)*t*2:mid+(width1-mid)*(t-.5)*2;
  pts.push(ew?[(x+t)*P,(y+.5)*P+offset,w]:[(x+.5)*P+offset,(y+t)*P,w]);
 }
 return pts;
}
function organicSignature810(s,x,y){
 const a=organicAxis810(s,x,y);if(!a)return null;
 return [a,originX04+x,originY04+y,a==='ew'?organicAxis810(s,x-1,y):organicAxis810(s,x,y-1),a==='ew'?organicAxis810(s,x+1,y):organicAxis810(s,x,y+1)];
}
function inspectPassage810(cells,w,h,origin,x,y){
 const previous=[W,H,originX04,originY04];W=w;H=h;originX04=origin.x;originY04=origin.y;
 try{
  const s={cells,disabled:new Set(),alleys:new Set()},u=x-origin.x,v=y-origin.y;
  if(!valid(u,v))return null;
  const z=yardContext(s,idx(u,v));if(!z)return null;
  const e=planYardEntry(s,z);return e?{width:e.w*25/P,dir:e.dir,roadPoint:e.roadPoint,lane:e.lane,apron:e.apron,passage:e.passage,solids:e.solids,envelope:e.envelope}:null;
 }finally{[W,H,originX04,originY04]=previous}
}
