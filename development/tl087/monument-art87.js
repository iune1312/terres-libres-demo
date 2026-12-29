const CATHEDRAL_STONE=Object.freeze({
 limestone:['#a68b70','#d1ba98','#dbc3a3','#ccb391','#e3ccab','#cfba9e'],
 pale:['#aaa39a','#d7d3c9','#e5e0d4','#c8c3b9','#e9e5d9','#d3cfc5'],
 sandstone:['#98765d','#c69b76','#d3aa86','#bb936f','#dfb693','#c9a07d'],
 granite:['#77756d','#a7a49b','#bcb7ad','#97968e','#c5c0b7','#afaba2'],
 brick:['#80604f','#b77d63','#c48b6e','#ab7059','#e2c7a6','#b98066']
});
const CATHEDRAL_ROOF=Object.freeze({
 slate:[['#333640','#505361','#565967','#5e6069'],['#42434a','#656976','#747581','#706e74','#7c7c82']],
 tile:[['#623b32','#985d48','#a66a50','#8d5544'],['#805244','#b77b5e','#c58a6b','#a96b54']],
 copper:[['#45665c','#658577','#719183','#59796d'],['#5c8071','#8caa93','#96b39d','#7c9e8a']]
});
const CIVIC_PALETTE={
 atlantique:{wall:'#b5ac99',trim:'#d1c5aa',base:'#8f897c',roof:'#646b73',cover:'slate',wood:'#685341',brick:'#9b7866'},
 midi:{wall:'#c0a184',trim:'#d4b99a',base:'#a3907a',roof:'#a46d52',cover:'tile',wood:'#765741',brick:'#b17f60'},
 champagne:{wall:'#b9ad99',trim:'#d0c3ab',base:'#8c8173',roof:'#847268',cover:'tile',wood:'#675344',brick:'#9e7764'},
 hanse:{wall:'#a87763',trim:'#c5a68d',base:'#927e6b',roof:'#735a51',cover:'tile',wood:'#694e3e',brick:'#a4735f'}
};
function cvFace(m,x,y,z,w,h,col,mat='stone'){m.face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y,z+h],[x-w/2,y,z+h]],col,mat);}
function cvArch(m,x,y,z,w,h,p,kind='window'){
 const r=w/2,sh=h-r,trim=kind==='door'?2.1:1.35,dark=kind==='door'?'#51483a':'#41494a';
 // Stone jambs and voussoirs, with dark recessed openings and mullions.
 cvFace(m,x,y+.10,z,w,sh,dark,'plain');
 for(let i=0;i<10;i++){let a=i*Math.PI/10,b=(i+1)*Math.PI/10,point=(r,t)=>[x+Math.cos(t)*r,y+.12,z+sh+Math.sin(t)*r];m.face([[x,y+.12,z+sh],point(r,a),point(r,b)],dark,'plain');m.face([point(r,a),point(r+trim,a),point(r+trim,b),point(r,b)],i%2?p.trim:p.wall,'stone');}
 for(let k of [-1,1])m.box(x+k*(r+trim/2),y+.45,z,trim,1.3,sh,p.trim,'stone');
 if(kind==='door'){m.box(x,y+.27,z+1,w-1,.4,sh-1,'#65503d','plank');m.beam([x,y+.56,z+1],[x,y+.56,z+sh],.7,'#3f372e','wood');m.box(x+2,y+.68,z+sh*.49,1.3,.8,1.3,'#9b8b68','iron');}
 else{m.box(x,y+.31,z+.6,.75,.6,sh-.1,p.trim,'stone');m.box(x,y+.42,z+.05,w+2.7,1.1,1.1,p.trim,'stone');if(w>=9)m.box(x,y+.34,z+sh*.5,w,.6,.65,p.trim,'stone');}
}
function cvSideWindow(m,x,y,z,w,h,p,side){
 let a=x+side*.12;m.face([[a,y-w/2,z],[a,y+w/2,z],[a,y+w/2,z+h],[a,y-w/2,z+h]],'#41494a','plain');
 for(let d of [-w/2-.6,w/2+.6])m.box(x+side*.2,y+d,z,1.1,1.3,h,p.trim,'stone');
 m.box(x+side*.15,y,z+h,1.2,w+2.2,1.3,p.trim,'stone');m.box(x+side*.25,y,z,1.4,w+2.8,1.1,p.trim,'stone');if(w>7)m.box(x+side*.2,y,z,1.1,.85,h,p.trim,'stone');
}
function cvRoof(m,x,y,w,d,h,peak,p,frontGable=false){
 let a=x-w/2,b=x+w/2,c=y-d/2,e=y+d/2,co=p.roof,mat=p.cover;
 if(frontGable){
  let slope=Math.hypot(w/2,peak-h);m.face([[a,c,h],[x,c,peak],[x,e,peak],[a,e,h]],co,mat,[[0,0],[0,slope],[d,slope],[d,0]]);m.face([[x,c,peak],[b,c,h],[b,e,h],[x,e,peak]],co,mat,[[0,slope],[0,0],[d,0],[d,slope]]);
  for(let yy of [c,e]){m.face([[a,yy,h],[b,yy,h],[x,yy,peak]],p.wall,'stone');m.beam([a,yy,h],[x,yy,peak],1.6,p.trim,'stone');m.beam([x,yy,peak],[b,yy,h],1.6,p.trim,'stone');}
  m.beam([x,c,peak+.25],[x,e,peak+.25],1.1,co,mat);
 }else{
  m.face([[a,c,h],[b,c,h],[b,y,peak],[a,y,peak]],co,mat);m.face([[a,y,peak],[b,y,peak],[b,e,h],[a,e,h]],co,mat);
  for(let xx of [a,b])m.face([[xx,c,h],[xx,e,h],[xx,y,peak]],p.wall,'stone');
  m.beam([a,y,peak+.25],[b,y,peak+.25],1.2,co,mat);
 }
}
function cvChimney(m,x,y,z,p){m.box(x,y,z,5.5,6,12,p.brick,'brick');m.box(x,y,z+11,7,7.5,1.6,p.trim,'stone');m.box(x,y,z+12.6,4.1,4.5,.4,'#423a35','plain');}
function cvMirror(m,y){const tr=q=>[q[0],2*y-q[1],q[2]];return {face:(q,col,mat)=>m.face(q.map(tr).reverse(),col,mat),box:(x,b,...r)=>m.box(x,2*y-b,...r),beam:(A,B,...r)=>m.beam(tr(A),tr(B),...r)};}
function cvDormer(m,x,y,h,p,sign){
 const width=12,depth=12,base=h-5,top=h+8;
 m.box(x,y,base,width,depth,top-base,p.wall,'stone');
 cvRoof(m,x,y,width+1,depth+1,top,top+7,p,true);
 let z=base+5,face=y+sign*depth/2;
 cvArch(mirrorIf(m,face,sign),x,face,z,5,8,p);
}
function mirrorIf(m,y,sign){return sign===1?m:cvMirror(m,y);}
function cvBlock(m,a,b,w,d,h,p,opts={}){
 let x=a+w/2,y=b+d/2,f=b+d,top=h,wall=opts.wood?'#bfb19b':p.wall;
 m.box(x,y,0,w,d,h,wall,opts.wood?'plaster':p===CIVIC_PALETTE.hanse?'brick':'stone');
 m.box(x,y,0,w+.3,d+.3,3,p.base,'stone');
 m.box(x,y,h-2,w+.6,d+.6,2.1,p.trim,'stone');
 let rows=h>=65?[11,31,51]:h>=43?[9,27]:[9],n=Math.max(2,Math.floor(w/24)),step=w/n;
 for(let j=0;j<rows.length;j++){
  for(let i=0;i<n;i++){
   let xx=a+(i+.5)*step,z=rows[j];if(j===0&&opts.entry&&i===Math.floor(n/2))cvArch(m,xx,f,z-6,13,22,p,'door');else cvArch(m,xx,f,z,Math.min(11,step*.43),j===0?13:15,p);
   if(!opts.joinBack)cvArch(cvMirror(m,b),xx,b,z,Math.min(9,step*.40),j===0?11:13,p);
  }
  if(j>0)m.box(x,f+.25,rows[j]-2,w,.8,1.15,p.trim,'stone');
 }
 for(let side of [-1,1])if(!(side<0?opts.joinLeft:opts.joinRight))for(let yy=b+13;yy<b+d-8;yy+=19)for(let z of rows)cvSideWindow(m,x+side*w/2,yy,z,7.5,12,p,side);
 if(opts.wood){for(let xx=a+3;xx<a+w;xx+=step)m.box(xx,f+.35,h*.45,1.7,1.2,h*.50,p.wood,'wood');for(let z of [h*.45,h*.92])m.box(x,f+.35,z,w,1.4,1.8,p.wood,'wood');}
 for(let xx of [a+1.7,a+w-1.7].filter((_,i)=>!(i===0?opts.joinLeft:opts.joinRight)))for(let z=4;z<h-3;z+=7)m.box(xx,f+.30,z,3.8,1.0,3.3,p.trim,'stone');
 const rise=opts.rise||Math.min(28,d*.30);
 cvRoof(m,x,y,w+.6,d+.7,h,h+rise,p,!!opts.gable);
 if(opts.gable){cvArch(m,x,f+.44,h+2,7,Math.min(12,rise-3),p);if(!opts.joinBack)cvArch(cvMirror(m,b),x,b-.44,h+2,7,Math.min(12,rise-3),p);}
 else if(h>=35&&w>=48&&d>=45){let n=Math.max(1,Math.floor(w/46));for(let j=0;j<n;j++){let xx=a+(j+.5)*w/n;if(opts.chimney&&Math.abs(xx-(a+w*.18))<9)continue;for(let sign of [-1,1]){let yy=y+sign*d*.25;cvDormer(m,xx,yy,h+rise*.5,p,sign);}}}
 if(opts.chimney&&w>30)cvChimney(m,a+w*.18,b+d*.50,h+rise-5,p);
}
function cvLowWall(m,x,y,w,d,p,h=8){m.box(x,y,0,w,d,h,p.wall,'stone');m.box(x,y,h,w+.8,d+.8,1.2,p.trim,'stone');}
function cvTower(m,x,y,w,d,h,p,grand){
 m.box(x,y,0,w,d,h,p.wall,'stone');m.box(x,y,0,w+3,d+3,4,p.base,'stone');
 for(let z of [25,h-36,h-5])m.box(x,y,z,w+1.8,d+1.8,2,p.trim,'stone');
 for(let z of [12,35,57])if(z<h-27){cvArch(m,x,y+d/2,z,7,14,p);for(let a of [-1,1])cvSideWindow(m,x+a*w/2,y,z,6,12,p,a);}
 cvArch(m,x,y+d/2,h-30,15,20,p);cvSideWindow(m,x+w/2,y,h-30,13,19,p,1);cvSideWindow(m,x-w/2,y,h-30,13,19,p,-1);
 // Clock dial: face, ticks and hands are geometry, not an emblem.
 let cy=y+d/2+.48,cz=h-43,R=7;for(let i=0;i<24;i++){let a=i*Math.PI/12,b=(i+1)*Math.PI/12;m.face([[x,cy,cz],[x+R*Math.cos(a),cy,cz+R*Math.sin(a)],[x+R*Math.cos(b),cy,cz+R*Math.sin(b)]],'#bcb49d','plain');}
 for(let i=0;i<12;i++){let a=i*Math.PI/6;m.beam([x+Math.cos(a)*5.2,cy+.15,cz+Math.sin(a)*5.2],[x+Math.cos(a)*6.2,cy+.15,cz+Math.sin(a)*6.2],.55,'#625947','iron');}
 m.beam([x,cy+.3,cz],[x+1,cy+.3,cz+4],.65,'#51493d','iron');m.beam([x,cy+.3,cz],[x-3,cy+.3,cz-1],.6,'#51493d','iron');
 m.box(x,y,h,w+4,d+4,3,p.trim,'stone');
 if(grand){let a=w/2+2,b=d/2+2,Z=h+3,T=h+39;for(let [A,B] of [[[-a,-b],[a,-b]],[[a,-b],[a,b]],[[a,b],[-a,b]],[[-a,b],[-a,-b]]])m.face([[x+A[0],y+A[1],Z],[x+B[0],y+B[1],Z],[x,y,T]],p.roof,p.cover);m.rod([x,y,T-1],[x,y,T+8],.9,'#806d48','iron',8);m.lathe(x,y,[[T+2,2],[T+5,2],[T+7,.6]],'#a08b5b','iron',10);}
 else{for(let a of [-w/2+4,0,w/2-4])for(let b of [-d/2+2,d/2-2])m.box(x+a,y+b,h+3,6,4,6,p.wall,'stone');for(let a of [-w/2+2,w/2-2])m.box(x+a,y,h+3,4,6,6,p.wall,'stone');cvRoof(m,x,y,w-9,d-9,h+3,h+14,p);}
}
function pubRoof(m,x,y,w,d,h,peak,col,mat,closed=false){
 let a=x-w/2,b=x+w/2,c=y-d/2,e=y+d/2;
 m.face([[a,c,h],[b,c,h],[b,y,peak],[a,y,peak]],col,mat);
 m.face([[a,y,peak],[b,y,peak],[b,e,h],[a,e,h]],col,mat);
 for(let xx of [a,b]){m.beam([xx,c,h],[xx,y,peak],1.2,'#766044','wood');m.beam([xx,y,peak],[xx,e,h],1.2,'#766044','wood');
 if(closed)m.face([[xx,c,h],[xx,e,h],[xx,y,peak]],'#b3a087','plaster');}
 m.beam([a,y,peak+.35],[b,y,peak+.35],1.25,col,mat);
}
function pubBench(m,x,y,z=0){for(let dx of [-8,8])m.box(x+dx,y,z,2.4,5,4,'#88765a','wood');m.box(x,y,z+4,22,6,1.3,'#9b815b','plank');}
function pubPillar(m,a,b,h,stone){if(stone){m.box(a,b,0,5.5,5.5,2.1,'#a99d88','stone');m.box(a,b,2.1,3.8,3.8,h-4.1,'#b3a58b','stone');m.box(a,b,h-2,5.4,5.4,2,'#a79a80','stone');}
 else{m.box(a,b,0,4.6,4.6,2,'#a49984','stone');m.box(a,b,2,3.1,3.1,h-2,'#886d4b','wood');}}
/* TL-04.31 — original, dimensionally compatible 25 m architectural assemblies. */
function monAppearance(p,region){
 const q=CIVIC_PALETTE[region]||CIVIC_PALETTE.atlantique;
 if(!monChurch(p)&&monModel(p).kind!=='service')return q;
 let S=CATHEDRAL_STONE[p.stone],R=CATHEDRAL_ROOF[p.roof];return {...q,wall:S[1],trim:S[3],base:S[0],brick:S[0],roof:R[0][2],cover:p.roof==='copper'?'iron':p.roof,wood:'#67523d'};
}
function monTurnMesh(m,d){
 const T=([x,y,z])=>d===1?[160-y,x,z]:d===2?[160-x,160-y,z]:d===3?[y,160-x,z]:[x,y,z];
 const B=(x,y)=>T([x,y,0]);
 return {face:(q,...a)=>m.face(q.map(T),...a),box:(x,y,z,w,h,...a)=>m.box(...B(x,y).slice(0,2),z,d%2?h:w,d%2?w:h,...a),
 beam:(a,b,...s)=>m.beam(T(a),T(b),...s),rod:(a,b,...s)=>m.rod(T(a),T(b),...s),lathe:(x,y,...a)=>m.lathe(...B(x,y).slice(0,2),...a),disk:(x,y,...a)=>m.disk(...B(x,y).slice(0,2),...a),vessel:(x,y,...a)=>m.vessel(...B(x,y).slice(0,2),...a)};
}
// Longitudinal profile: 21m total width, central nave 9.7m, aisles 5.2m,
// 15m masonry, 20m ridge. Ends exactly at the cadastral edge.
function churchCap(m,y,p,front=true,rose=false){
 let a=front?m:cvMirror(m,y),z=96;
 a.face([[49,y,z],[111,y,z],[80,y,130]],p.wall,'stone');
 if(rose){
  let Y=y+.32,c=77,r=15;for(let i=0;i<32;i++){let t=i*Math.PI/16,u=(i+1)*Math.PI/16,pt=(R,v)=>[80+R*Math.cos(v),Y,c+R*Math.sin(v)];a.face([[80,Y,c],pt(r,t),pt(r,u)],'#444b50','glass');a.face([pt(r,t),pt(r+2,t),pt(r+2,u),pt(r,u)],p.trim,'stone');if(i%4===0)a.beam([80,Y+.2,c],pt(r,t),1.25,p.trim,'stone');}
 }
 cvArch(a,80,y,7,24,44,p,'door');
}
function churchShell(m,x,a,b,w,h,col,closeN,closeS){
 let l=x-w/2,r=x+w/2;
 m.face([[l,a,0],[l,b,0],[l,b,h],[l,a,h]],col,'stone');
 m.face([[r,b,0],[r,a,0],[r,a,h],[r,b,h]],col,'stone');
 if(closeN)m.face([[r,a,0],[l,a,0],[l,a,h],[r,a,h]],col,'stone');
 if(closeS)m.face([[l,b,0],[r,b,0],[r,b,h],[l,b,h]],col,'stone');
 m.face([[l,a,h],[r,a,h],[r,b,h],[l,b,h]],col,'stone');
}
function churchBody(m,a,b,p,opts={}){
 let h=96,r=130,c=80,w=62,aw=33, low=50,span=b-a,y=(a+b)/2;
 // Exact mating planes; joined ends omit their decorative gable and end portal.
 churchShell(m,c,a,b,w,h,p.wall,opts.capN,opts.capS);
 for(let sign of [-1,1]){
  const X=c+sign*(w/2+aw/2),edge=c+sign*(w/2+aw),join=c+sign*w/2;
  churchShell(m,X,a,b,aw,low,p.wall,opts.capN,opts.capS);
  m.face([[join,a,64],[edge,a,low],[edge,b,low],[join,b,64]],p.roof,p.cover);
  m.box(edge-sign*.4,y,low-1.6,2.4,span,2,p.trim,'stone');
  m.box(join,y,h-1.8,2.1,span,2.6,p.trim,'stone');
  let steps=Math.max(1,Math.floor(span/34)),step=span/steps;
  for(let i=0;i<steps;i++){
   let yy=a+(i+.5)*step;
   // Clerestory and aisle windows; deep tracery recesses and sill blocks.
   cvSideWindow(m,join,yy,74,9,17,p,sign);cvSideWindow(m,edge,yy,20,10,19,p,sign);
   if(opts.buttress!==false){
    let bx=edge+sign*5;
    m.box(bx,yy,0,8,7,36,p.base,'stone');
    m.box(bx,yy,36,6,6,17,p.wall,'stone');
    m.box(bx,yy,53,8,8,2,p.trim,'stone');
    m.beam([bx,yy,51],[join+sign*2,yy,83],4,p.trim,'stone',5);
    m.beam([bx,yy,54],[join+sign*2,yy,86],2,p.wall,'stone');
    m.box(bx,yy,55,5,5,7,p.wall,'stone');
    m.face([[bx-3,yy-3,62],[bx+3,yy-3,62],[bx,yy,73]],p.trim,'stone');
    m.face([[bx+3,yy-3,62],[bx+3,yy+3,62],[bx,yy,73]],p.trim,'stone');
    m.face([[bx+3,yy+3,62],[bx-3,yy+3,62],[bx,yy,73]],p.trim,'stone');
    m.face([[bx-3,yy+3,62],[bx-3,yy-3,62],[bx,yy,73]],p.trim,'stone');
   }
  }
 }
 m.face([[49,a,h],[80,a,r],[80,b,r],[49,b,h]],p.roof,p.cover,[[a,0],[a,46],[b,46],[b,0]]);
 m.face([[80,a,r],[111,a,h],[111,b,h],[80,b,r]],p.roof,p.cover,[[a,46],[a,0],[b,0],[b,46]]);
 m.beam([80,a,r+.1],[80,b,r+.1],1.2,p.roof,p.cover);
 if(opts.capN)churchCap(m,a,p,false,false);
 if(opts.capS)churchCap(m,b,p,true,!!opts.rose);
}
function churchTower(m,x,y,p){
 m.box(x,y,0,38,44,163,p.wall,'stone');m.box(x,y,0,40,46,5,p.base,'stone');
 for(let z of [42,83,124,159])m.box(x,y,z,40,46,2.7,p.trim,'stone');
 for(let z of [18,55,94,133]){cvArch(m,x,y+22,z,11,22,p);for(let n of [-1,1])cvSideWindow(m,x+n*19,y,z,10,20,p,n);}
 m.box(x,y,163,42,48,4,p.trim,'stone');
 for(let a of [-17,17])for(let b of [-20,20]){
  m.box(x+a,y+b,167,5,5,9,p.wall,'stone');m.rod([x+a,y+b,176],[x+a,y+b,188],1.1,p.trim,'stone',6);
 }
 cvRoof(m,x,y,31,38,167,194,p,true);
}
function churchMesh(s,p,region){
 let m=finBuilder(seedAt(p.x,p.y,431)),q=monAppearance(p,region),
 joined=d=>monJoint(s,p,(d+p.dir*2)%8);
 switch(p.type){
  case 'church.west':
   churchBody(m,0,151,q,{capN:!joined(0),capS:true,rose:true});
   churchTower(m,29,125,q);churchTower(m,131,125,q);break;
  case 'church.nave':churchBody(m,0,160,q,{capN:!joined(0),capS:!joined(4)});break;
  case 'church.crossing':
   churchBody(m,0,160,q,{capN:!joined(0),capS:!joined(4),buttress:false});
   churchBody(monTurnMesh(m,1),0,160,q,{capN:!joined(2),capS:!joined(6),buttress:false});
   // The intersecting four gabled roofs form an actual cruciform crossing.
   m.box(80,80,95,24,24,43,q.wall,'stone');m.box(80,80,137,28,28,3,q.trim,'stone');
   cvRoof(m,80,80,29,29,140,165,q);break;
  case 'church.transept':
   churchBody(m,6,160,q,{capN:true,capS:!joined(4)});
   cvArch(cvMirror(m,6),80,6,30,18,37,q);break;
  case 'church.choir':{
   churchBody(m,65,160,q,{capS:!joined(4)});
   let cx=80,cy=65;
   const ring=(r,z)=>Array.from({length:9},(_,i)=>{let a=Math.PI+i*Math.PI/8;return [cx+r*Math.cos(a),cy+r*Math.sin(a),z]});
   for(let [R,H,base] of [[64,50,0],[31,96,0]]){
    let A=ring(R,base),B=ring(R,H),C=ring(R===64?31:0,R===64?64:130);
    for(let i=0;i<8;i++){m.face([A[i],A[i+1],B[i+1],B[i]],q.wall,'stone');m.face([B[i],B[i+1],C[i+1],C[i]],q.roof,q.cover);
     let [x,y]=B[i];m.box(x,y,0,4.2,4.2,H+1,q.trim,'stone');
     let c=(i+.5)*Math.PI/8+Math.PI,a=cx+(R+.2)*Math.cos(c),b=cy+(R+.2)*Math.sin(c),t=[-Math.sin(c),Math.cos(c)];
     if(R===31)m.face([[a-t[0]*3,b-t[1]*3,73],[a+t[0]*3,b+t[1]*3,73],[a+t[0]*3,b+t[1]*3,88],[a-t[0]*3,b-t[1]*3,88]],'#42484a','glass');
    }
   }break;}
 }
 // The slate courses share a world-space texture phase across roof joints.
 let F=eqFrame(p.x*P+80,p.y*P+80,(4+2*p.dir)%8);
 for(let f of m.faces)if(f.mat===q.cover&&f.col===q.roof){
  f.seed=43191;
  f.uv=f.q.map(a=>{let [x,y,z]=F.world([a[0]-80,a[1]-80,a[2]]);return [Math.abs(f.n[0])>Math.abs(f.n[1])?y:x,Math.abs(f.n[0])>Math.abs(f.n[1])?x:y];});
 }
 return m;
}
function monServiceMesh(s,p,region){
 let m=finBuilder(seedAt(p.x,p.y,431)),q=monAppearance(p,region),level=p.level,high=24+(level-1)*11;
 // Buildings occupy working edges, leaving a continuous yard in front.
 let block=(a,b,w,d,h,o={})=>cvBlock(m,a,b,w,d,h,q,o);
 const timber='#71553a',iron='#57544d';
 if(p.type==='fort.barracks'){block(5,9,150,76,high+11,{entry:true,rise:26,chimney:true});block(5,85,42,66,high-1,{entry:true,wood:true,rise:17});}
 else if(p.type==='fort.store'){block(5,9,150,84,high+2,{rise:25,entry:true,wood:true});for(let i=0;i<4;i++){let x=22+i*23;m.box(x,111,0,17,14,10,timber,'plank');m.beam([x-7,104,11],[x+7,118,11],1.6,timber,'wood');}}
 else if(p.type==='fort.smithy'){block(8,9,100,67,high,{entry:true,rise:23,chimney:true});m.box(123,36,0,25,26,10,q.wall,'stone');m.box(123,36,10,19,19,3,'#463c31','coal');m.box(122,40,13,9,8,3,'#54433c','iron');m.box(120,36,13,3,4,2,'#b07a4d','iron');m.box(123,12,0,12,12,37,q.brick,'brick');for(let x of [25,75]){m.box(x,104,0,20,10,4,timber,'wood');m.box(x,104,4,14,5,4,iron,'iron');m.beam([x-6,104,8],[x+9,104,8],2.4,iron,'iron');}}
 else if(p.type==='fort.kitchen'){block(6,7,97,79,high+3,{rise:26,entry:true,chimney:true});block(104,7,50,79,high-2,{entry:true,rise:17});for(let x of [25,52,79]){m.vessel(x,111,0,6,10,timber,'plank','#705b45',.68,16);m.box(x,111,3,12.6,12.6,1,iron,'iron');}}
 else if(p.type==='church.sacristy'){block(4,5,106,108,high+8,{entry:true,gable:true,rise:29});cvLowWall(m,135,80,4,138,q,8);}
 return m;
}
function monYardMesh(p,region){
 let m=finBuilder(seedAt(p.x,p.y,431)),q=CIVIC_PALETTE[region]||CIVIC_PALETTE.atlantique,T='#806347',I='#55534a';
 // Trough, stacked firewood, a worktable and sheltered supplies at perimeter.
 for(let x of [17,33,49])for(let z of [2,6,10])m.rod([x,12,z],[x,36,z],2.4,T,'wood',9);
 for(let x of [18,52])m.box(x,18,0,4,38,4,T,'wood');
 m.box(127,23,0,17,36,9,T,'plank');m.box(127,23,9,18,37,1,I,'iron');m.box(127,23,10,14,33,.3,'#6d8383','water');
 for(let x of [22,52])m.box(x,125,0,3,4,8,T,'wood');m.box(37,125,8,40,15,2,T,'plank');
 for(let x of [27,38,49])m.beam([x,121,10],[x+4,130,10],.8,I,'iron');
 return m;
}
function monCivicMesh(s,p,region){
 let m=finBuilder(seedAt(p.x,p.y,430)),q=CIVIC_PALETTE[region]||CIVIC_PALETTE.atlantique,front=P-2,dir=(4+2*p.dir)%8,d=monModel(p);
 // One reserved grid cell; modules meet adjoining fronts without artificial green gaps.
 const rear=neighbor(s,p.x,p.y,(dir+4)%8),rearPart=rear?.kind==='monument87'?monPartAt(s,p.x+DIRS[(dir+4)%8][0],p.y+DIRS[(dir+4)%8][1]):null;
 const group=monAt(s,p.x,p.y),solid=q=>q&&monModel(q).kind==='civic'&&!['civic.gallery','civic.tower'].includes(q.type);
 const contact=d=>{let [u,v]=DIRS[d],q=monPartAt(s,p.x+u,p.y+v);return monAt(s,p.x+u,p.y+v)===group&&solid(q)&&q.dir===p.dir;};
 let joinLeft=contact((dir+2)%8),joinRight=contact((dir+6)%8),joinBack=rearPart&&rear.monId===at(s,p.x,p.y).monId&&monModel(rearPart).kind==='civic',depth=joinBack?158:103,back=front-depth,h=36+(p.level-1)*15;
 const xl=joinLeft?0:1,xr=joinRight?160:159;
 const options={joinLeft,joinRight,joinBack};
 if(p.type==='civic.tower'){cvBlock(m,1,front-80,48,80,31,q,{rise:17});cvBlock(m,111,front-80,48,80,31,q,{rise:17});cvTower(m,80,front-45,62,86,80+(p.level-1)*30,q,p.level>=2);}
 else if(p.type==='civic.gallery'){
  for(let x=5;x<=155;x+=25){pubPillar(m,x,front-7,29,true);pubPillar(m,x,front-45,29,true);}
  for(let y of [front-7,front-45])m.beam([1,y,29],[159,y,29],3,q.trim,'stone');
  pubRoof(m,80,front-26,158,43,29,42,q.roof,q.cover,true);
 }
 else if(p.type==='court.stable'){cvBlock(m,1,front-75,158,75,25,q,{entry:true,wood:true,rise:19,chimney:false});}
 else{
  // More pronounced identity per function: court's paired arches, council gable,
  // archive roof and half-timbered guild front, not code colors.
  let opts={...options,entry:true,rise:25+(p.level-1)*4,chimney:true,gable:p.type==='civic.hall'||p.type==='civic.council',wood:p.type==='civic.guild'};
  if(p.type==='civic.hall'&&p.level===3){cvBlock(m,xl,back,41-xl,depth,h-16,q,{rise:19,chimney:true,joinRight:true,joinLeft,joinBack});cvBlock(m,41,back,78,depth,h,q,{entry:true,gable:true,rise:39,joinLeft:true,joinRight:true,joinBack});cvBlock(m,119,back,xr-119,depth,h-16,q,{rise:19,chimney:true,joinLeft:true,joinRight,joinBack});}
  else cvBlock(m,xl,back,xr-xl,depth,p.type==='civic.archive'?h-8:h,q,opts);
 }
 return m;
}
// Small bounded cache of native depth bands. Each band is clipped to its
// pixel ownership; high roofs may project onto neighbouring cadastral cells.
const MON_MESH_CACHE=new Map();
function monMeshBands(g,s,p,region,mesh){
 let dir=(4+2*p.dir)%8,F=eqFrame(80,80,dir),[u,v]=DIRS[dir],proj=a=>{let q=[a[0]-80,a[1]-80,a[2]];return [...F.p(q),F.depth(q)];};
 let dst=mesh.faces.flatMap(f=>f.q.map(proj)),l=Math.floor(Math.min(...dst.map(a=>a[0])))-2,t=Math.floor(Math.min(...dst.map(a=>a[1])))-2,r=Math.ceil(Math.max(...dst.map(a=>a[0])))+2,b=Math.ceil(Math.max(...dst.map(a=>a[1])))+2;
 let {cv,zbuf,scale}=finRasterArea(g,mesh,proj,n=>[v*n[0]+u*n[1],-u*n[0]+v*n[1],n[2]],l,t,r-l,b-t,true);
 const width=cv.width,height=cv.height,src=cv.getContext('2d').getImageData(0,0,width,height),owner=new Int16Array(width*height),bands=new Map(),lift=CAMERA127.heightLift;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){let k=y*width+x;if(!src.data[k*4+3])continue;let dy=t+(y+.5)/scale,Y=(dy+lift*zbuf[k])/(1+lift*lift),band=Math.floor(Y/20),q=bands.get(band);owner[k]=band;if(q){q.a=Math.min(q.a,y);q.b=Math.max(q.b,y);}else bands.set(band,{a:y,b:y});}
 let items=[],bytes=0;for(let [z,q] of bands){let h=q.b-q.a+1,img=off(width,h),ctx=img.getContext('2d'),im=ctx.createImageData(width,h);for(let yy=q.a;yy<=q.b;yy++)for(let x=0;x<width;x++){let k=yy*width+x;if(owner[k]===z&&src.data[4*k+3]){let i=((yy-q.a)*width+x)*4;im.data.set(src.data.subarray(4*k,4*k+4),i);}}ctx.putImageData(im,0,0);items.push({img,z:(z+.5)*20,x:l,y:t+q.a/scale,w:width/scale,h:h/scale});bytes+=width*h*4;}
 return {items,bytes};
}
function monMeshObjects(g,s,p,region,objects){
 let d=monModel(p),adj=[0,2,4,6].map(z=>{let [u,v]=DIRS[z],q=monPartAt(s,p.x+u,p.y+v);return q&&monAt(s,p.x+u,p.y+v)===monAt(s,p.x,p.y)?[q.type,q.dir,q.level,q.stone,q.roof]:null;}),key=JSON.stringify([p.type,p.dir,p.level,p.stone,p.roof,p.x+originX04,p.y+originY04,region,adj]);
 let raster=MON_MESH_CACHE.get(key);
 if(raster){MON_MESH_CACHE.delete(key);MON_MESH_CACHE.set(key,raster);}
 else{let mesh=d.kind==='church'?churchMesh(s,p,region):d.kind==='service'?monServiceMesh(s,p,region):d.kind==='yard'?monYardMesh(p,region):monCivicMesh(s,p,region);raster=monMeshBands(g,s,p,region,mesh);let bytes=[...MON_MESH_CACHE.values()].reduce((n,q)=>n+q.bytes,0);while(MON_MESH_CACHE.size&&(bytes+raster.bytes>24*1024*1024||MON_MESH_CACHE.size>=36)){let k=MON_MESH_CACHE.keys().next().value;bytes-=MON_MESH_CACHE.get(k).bytes;MON_MESH_CACHE.delete(k);}if(raster.bytes<24*1024*1024)MON_MESH_CACHE.set(key,raster);}
 for(let a of raster.items)objects.push({z:p.y*P+a.z,draw:()=>g.drawImage(a.img,p.x*P+a.x,p.y*P+a.y,a.w,a.h)});
}

/* Adapt original TL04.32 single-cell meshes to the solo district's cell records. */
const monModel=p=>MON87[p?.type];
const monPartAt=(s,x,y)=>at(s,x,y)?.mon87||null;
const monAt=(s,x,y)=>at(s,x,y)?.monId??null;
const monChurch=p=>monModel(p)?.kind==='church';
function monPorts(p){return monChurch(p)?monModel(p).ports.map(d=>(d+2*p.dir)%8):[];}
function monJoint(s,p,d){if(!monPorts(p).includes(d))return false;let [u,v]=DIRS[d],q=monPartAt(s,p.x+u,p.y+v);return monChurch(q)&&monAt(s,p.x,p.y)===monAt(s,q.x,q.y)&&monPorts(q).includes((d+4)%8);}
function monumentGround87(g,s,x,y,c){let urban=[0,2,4,6].some(d=>{let n=neighbor(s,x,y,d);return isPlace(n)||isRoad(n)&&n.level>=3||isHome(n)&&n.family!=='rural'||n?.monId===c.monId&&MON87[n.mon87?.type]?.family==='civil'});groundPatch(g,x*P,y*P,P,P,urban||MON87[c.mon87.type].family==='civil'?'paved':'gravel',seedAt(x,y,430))}
function monumentObjects87(g,s,x,y,c,region,objects){let p=c.mon87;if(MON87[p.type].kind!=='court')monMeshObjects(g,s,p,region,objects);else objects.push({z:y*P+P-3,draw:()=>{let m=finBuilder(seedAt(x,y,430));pubBench(m,30,135);pubBench(m,130,135);let F=eqFrame(x*P+80,y*P+80,4),to=a=>{let q=[a[0]-80,a[1]-80,a[2]];return [...F.p(q),F.depth(q)]};finRasterArea(g,m,to,n=>n,x*P,y*P,P,P)}})}
