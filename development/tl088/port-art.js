/* TL-04.25C — original procedural shipwright lofts.
 * Y negative = bow, Y positive = stern. All dimensions in map units.
 * A station controls the entire cross-section; no sprite or planar silhouette.
 * Heritage references: general clinker construction and medieval merchant
 * ships, not a reconstruction of a specific surviving vessel. */
const PORT_BOAT_FORMS={
 fishing:{name:'Barque de pêche à clin',length:54,beam:21,free:6.5,draft:3.2,bowRise:4.7,sternRise:2.7,mast:22,deck:'open',rig:'lug',stations:[.012,.41,.72,.91,1,.96,.78,.45,.012],hull:'#8e6e47',rail:'#573d2b',planks:5},
 skiff:{name:'Bac fluvial à fond plat',length:62,beam:25,free:4.8,draft:2.0,bowRise:2.0,sternRise:1.6,mast:0,deck:'ferry',rig:'none',stations:[.52,.83,.97,1,1,1,.97,.85,.58],hull:'#a18a62',rail:'#69563d',planks:3},
 barge:{name:'Chaland de fret',length:87,beam:35,free:6.6,draft:3.2,bowRise:2.5,sternRise:1.8,mast:0,deck:'cargo',rig:'none',stations:[.42,.77,.94,1,1,1,.97,.87,.64],hull:'#73543b',rail:'#453528',planks:4},
 coaster:{name:'Caboteur ponté à clin',length:103,beam:34,free:11.5,draft:5.0,bowRise:7.6,sternRise:4.5,mast:51,deck:'half',rig:'square',stations:[.015,.34,.67,.94,1,.99,.84,.57,.10],hull:'#644934',rail:'#4c3527',planks:7},
 cog:{name:'Nef marchande à château',length:119,beam:41,free:15,draft:6.7,bowRise:9,sternRise:7.3,mast:66,deck:'castle',rig:'square',stations:[.025,.34,.72,.96,1,.98,.85,.57,.31],hull:'#57422e',rail:'#493324',planks:8},
 lateen:{name:'Barque pontée à antenne latine',length:95,beam:29,free:9.2,draft:4.2,bowRise:6.1,sternRise:5.2,mast:43,deck:'half',rig:'lateen',stations:[.012,.29,.62,.9,1,.98,.81,.48,.025],hull:'#806248',rail:'#4d3728',planks:6}
};
const navalMix=(a,b,t)=>a+(b-a)*t;
function navalWidth(f,a){
 const u=Math.max(0,Math.min(1,a))*(f.stations.length-1),i=Math.min(f.stations.length-2,Math.floor(u)),t=u-i;
 // Monotonic cubic interpolation with end tangents, no overshoot of beam.
 const v=f.stations,prev=v[Math.max(0,i-1)],cur=v[i],next=v[i+1],after=v[Math.min(v.length-1,i+2)];
 const d=next-cur,lim=(v)=>Math.sign(v)!==Math.sign(d)?0:Math.sign(v)*Math.min(Math.abs(v),Math.abs(d)*2);
 const m0=lim((next-prev)/2),m1=lim((after-cur)/2);
 return (2*t*t*t-3*t*t+1)*cur+(t*t*t-2*t*t+t)*m0+(-2*t*t*t+3*t*t)*next+(t*t*t-t*t)*m1;
}
function portBoatSection(f,j,N,side,t,L,W,water){
 let a=j/N,bow=Math.pow(1-a,4.0),stern=Math.pow(a,4.0),sheer=f.free+f.bowRise*bow+f.sternRise*stern;
 let flat=f.deck==='cargo'||f.deck==='ferry',full=navalWidth(f,a),waterT=f.draft/(f.draft+sheer),enclosed=f.deck==='half'||f.deck==='castle';
 // Full bilge at the waterline followed by straighter upper sides. A merchant
 // hull has slight tumblehome; its broad waterline is not hidden by the rail.
 const wet=flat?.92:enclosed?.90:.79,top=flat?.98:enclosed?.94:1.0,base=flat?.68:.045;
 let belly=t<=waterT?navalMix(base,wet,Math.sin(t/waterT*Math.PI*.5)**.72):navalMix(wet,top,(t-waterT)/(1-waterT))+(enclosed?.058:0)*Math.sin(Math.PI*(t-waterT)/(1-waterT));
 let stemShape=flat?.94+.06*t:.80+.20*t;
 // Round bilges, a shorter keel, higher stems. Both sides share the keel.
 return [side*full*W/2*belly,(a-.5)*L*stemShape,water-f.draft+(sheer+f.draft)*t];
}
function navalRope(f,A,B,r=.24,col='#9a8764',sag=0){
 const M=A.map((a,i)=>(a+B[i])/2-(i===2?sag:0));f.rod(A,M,r,col,'rope',6);f.rod(M,B,r,col,'rope',6);
}
function navalRig(f,form,L,W,water,deckZ,seed,mode){
 if(!form.mast||!mode)return;
 let mastY=-L*.07,top=water+form.mast,r=W*.033,wood='#775335',dark='#4c3827',cloth='#c8ba9a';
 f.rod([0,mastY,deckZ],[0,mastY,top],r,wood,'wood',12);
 f.rod([0,mastY,top-5],[0,mastY,top+1],r*.73,'#af9068','wood',10);
 f.lathe(0,mastY,[[deckZ,.9*r],[deckZ+.4,2.4*r],[deckZ+1.3,1.9*r]],dark,'wood',12);
 // Standing rigging is attached to deck/rail, not above the water.
 for(let side of [-1,1])for(let n=0;n<3;n++)navalRope(f,[0,mastY,top-5-n*.65],[side*W*.43,mastY+2+n*L*.12,water+form.free-.5],.22,'#62523a',.6);
 navalRope(f,[0,mastY,top-1],[0,-L*.43,water+form.free+form.bowRise*.50],.29,'#776247',.6);
 navalRope(f,[0,mastY,top-1],[0,L*.42,water+form.free+form.sternRise*.50],.27,'#776247',.5);
 if(form.deck==='castle'){
  // Small mast platform, stays and access ladder.
  f.lathe(0,mastY,[[top-7.5,2.3],[top-6.1,3.8],[top-3.6,3.9]],'#806343','wood',16,false);
  f.disk(0,mastY,top-6.0,3.7,3.7,'#a18a66','plank',18);
  for(let j=0;j<7;j++){
   let t=.18+j*.10,z=navalMix(deckZ,top-8,t),x=-W*.30*(1-t),y=mastY+L*.12*(1-t);
   f.rod([x-.9,y,z],[x+.9,y,z],.18,'#8e7756','rope',5);
  }
 }
 let spread=form.rig==='lug'?W*.78:form.rig==='lateen'?L*.64:W*1.04;
 // At rest the yard is braced; its direction is different from the hull.
 // On a square-rigged ship it projects in BOTH cardinal orientations.
 let A,B;
 if(form.rig==='lateen'){
  A=[-W*.13,mastY-L*.31,top-25];B=[W*.16,mastY+L*.33,top+5.0];
 }else if(form.rig==='lug'){
  A=[-spread*.45,mastY-4,top-5];B=[spread*.43,mastY+4,top-1];
 }else{
  A=[-spread*.37,mastY-spread*.30,top-5];B=[spread*.37,mastY+spread*.30,top-5];
 }
 f.rod(A,B,form.deck==='castle'?.8:.57,wood,'wood',12);
 let sailMode=mode==='sail'?'sail':mode==='loose'?'loose':'furled';
 if(sailMode==='furled'){
  // A furled sail has individual cloth bundles and binding ropes.
  for(let j=0;j<7;j++){let a=eqLerp(A,B,(j+.04)/7),b=eqLerp(A,B,(j+.96)/7),r=(form.deck==='castle'?1.65:1.05)*(1-.16*Math.abs(j-3));a[2]-=.9;b[2]-=.9;f.rod(a,b,r,shadeD(cloth,.91+.08*(j%3)),'cloth',10);}
  for(let j=1;j<7;j++){let u=eqLerp(A,B,j/7),c=[u[0],u[1],u[2]-1.0];f.rod([c[0],c[1]-.25,c[2]-1.5],[c[0],c[1]+.25,c[2]+1.5],.21,'#735e42','rope',6);}
 }else{
  let h=sailMode==='loose'?(form.deck==='castle'?16:10):Math.min(form.mast*.63,35);
  const N=10,K=7;
  function sail(i,j){
   let u=i/N,t=j/K,p=eqLerp(A,B,u),bulge=Math.sin(Math.PI*u)*Math.sin(Math.PI*t)*W*.19;
   if(form.rig==='lateen'){
    // Triangular sail: its lower corner falls from the high end of yard.
    const C=[W*.04,mastY+L*.30,water+form.free+4];return [navalMix(p[0],C[0],t)+bulge*.55,navalMix(p[1],C[1],t)+bulge*.68,navalMix(p[2],C[2],t)];
   }
   return [p[0]+bulge*.34,p[1]+bulge+Math.sin(Math.PI*u)*t*2.7,p[2]-t*(h+2.6*Math.sin(Math.PI*u))];
  }
  for(let i=0;i<N;i++)for(let j=0;j<K;j++){
   let p=[sail(i,j),sail(i+1,j),sail(i+1,j+1),sail(i,j+1)];
   // Two-sided canvas with panel seams and wind-shaped surface.
   let col=shadeD(cloth,.94+.06*Math.sin((i+1)*1.5));const n=finCross(finV(p[1],p[0]),finV(p[2],p[0]));if(n[2]<0)p.reverse();
   f.face(p,col,'cloth',[[i*3,j*4],[(i+1)*3,j*4],[(i+1)*3,(j+1)*4],[i*3,(j+1)*4]]);
  }
  for(let j=0;j<K;j++)for(let i of [0,N])f.rod(sail(i,j),sail(i,j+1),.23,'#a18c6a','rope',6);
  for(let i=0;i<N;i++)f.rod(sail(i,K),sail(i+1,K),.20,'#a08b69','rope',6);
  for(let s of [0,N])navalRope(f,sail(s,K),[s===0?-W*.35:W*.35,mastY+L*.22,water+form.free-.3],.24,'#857051',1);
 }
 navalRope(f,A,[0,mastY,top],.23,'#938062');
 navalRope(f,B,[0,mastY,top],.23,'#938062');
}
function portHull(m,x,y,L,W,water,seed,kind='fishing',unfinished=false,rigged=true){
 const form=PORT_BOAT_FORMS[kind],f=finAt(m,x,y),N=24,K=form.planks,rr=rng(seed),rail=form.rail,oak='#a58b60',dark='#503c2b',tar='#34362f',deckWood='#a48c65';
 const section=(j,s,t)=>portBoatSection(form,j,N,s,t,L,W,water);
 const tAt=(j,z)=>{let b=section(j,1,0)[2],a=section(j,1,1)[2];return Math.max(0,Math.min(1,(z-b)/(a-b)))};
 const inner=(j,s,t)=>{let p=section(j,s,t);p[0]-=s*Math.min(.67,Math.abs(p[0])*.25);p[2]-=.22;return p;};
 const plank=(q,col,uv,light=1)=>{let n=m.faces.length;f.face(q,col,'wood',uv,light);if(m.faces.length>n)m.faces.at(-1).seed=seed+39;};
 // A low broken water contact line under the hull, not a detached shadow.
 if(!unfinished)for(let s of [-1,1])for(let j=0;j<N;j++){
  const A=section(j,s,tAt(j,water)),B=section(j+1,s,tAt(j+1,water));
  const C=[B[0]+s*(.65+(j%3)*.10),B[1],water+.025],D=[A[0]+s*(.65+(j%3)*.10),A[1],water+.025];A[2]=B[2]=water+.025;
  f.face(s>0?[A,D,C,B]:[B,C,D,A],j%4===0?'#749290':'#527474','water',null,.94);
 }
 // Outer shell: each strake follows the curved station and has a lap seam.
 for(let s of [-1,1])for(let k=0;k<K;k++)for(let j=0;j<N;j++){
  let a=k/K,b=(k+1)/K;
  if(unfinished&&k>=2&&!(j<4||j>N-5))continue;
  let A=section(j,s,a),B=section(j+1,s,a),C=section(j+1,s,b),D=section(j,s,b);
  let base=k===0?tar:shadeD(form.hull,.94+k/K*.14+(rr()-.5)*.11),verts=s===1?[A,B,C,D]:[B,A,D,C];
  let uv=verts.map(p=>[p[1],p[2]]);
  plank(verts,base,uv);
  if(!unfinished){
   let seamA=section(j,s,b),seamB=section(j+1,s,b);
   // Clinker laps are actual proud edges. Flat-bottomed craft have fewer.
   f.beam(seamA,seamB,.29,k===K-1?rail:shadeD(base,.71),'wood',.36);
   let a0=inner(j,s,a),b0=inner(j+1,s,a),c0=inner(j+1,s,b),d0=inner(j,s,b);
   if(k>0)plank(s===1?[b0,a0,d0,c0]:[a0,b0,c0,d0],shadeD(form.hull,1.28),[b0,a0,d0,c0].map(p=>[p[1],p[2]]),.73);
  }
 }
 // Joined ends with actual stem and transom thickness.
 for(let j of [0,N]){
  for(let k=0;k<K;k++){
   if(unfinished&&k>2)continue;
   let a=k/K,b=(k+1)/K,A=section(j,-1,a),B=section(j,1,a),C=section(j,1,b),D=section(j,-1,b);
   f.face(j===N?[B,A,D,C]:[A,B,C,D],shadeD(form.hull,.96),'wood');
  }
  let bottom=section(j,1,0),top=section(j,1,1);
  f.beam([0,bottom[1],bottom[2]],[0,top[1],top[2]+.3],1.28,rail,'wood',1.45);
 }
 const enclosed=form.deck==='half'||form.deck==='castle',floor=water+(unfinished?-form.draft+.6:enclosed?form.free-3.0:form.deck==='open'?.95:1.2);
 function deckAt(j,s){let a=j/N,z=floor+(enclosed?Math.pow(1-a,5)*form.bowRise*.60+Math.pow(a,5)*form.sternRise*.50:0),p=inner(j,s,tAt(j,z));return [p[0]*.97,p[1],z];}
 // Cambered longitudinal deck, or bottom boards of an open craft.
 for(let j=0;j<N;j++){
  let A=deckAt(j,-1),B=deckAt(j+1,-1),C=deckAt(j+1,1),D=deckAt(j,1),U=[0,A[1],A[2]+(enclosed?.7:.15)],V=[0,B[1],B[2]+(enclosed?.7:.15)];
  if(!unfinished){
   for(let p of [[A,U,V,B],[U,D,C,V]]){
    let before=m.faces.length;f.face(p,shadeD(deckWood,.95+(j%4)*.021),'plank',p.map(q=>[q[1],q[0]]),.98);if(m.faces.length>before)m.faces.at(-1).seed=seed+81;
   }
  }else f.beam([0,A[1],A[2]],[0,B[1],B[2]],1.3,rail,'wood',1.3);
 }
 // Curved timber ribs, only exposed where the deck does not conceal them.
 if(!enclosed||unfinished)for(let j=2;j<N;j+=3)for(let s of [-1,1]){
  let last=inner(j,s,.17);for(let t of [.34,.52,.73,.99]){let next=inner(j,s,t);f.beam(last,next,.78,oak,'wood',.69);last=next;}
 }
 if(unfinished)return;
 // Substantial gunwale with beveled surface; raised sheer is not a flat rim.
 for(let s of [-1,1])for(let j=0;j<N;j++){
  let A=section(j,s,1),B=section(j+1,s,1),C=inner(j+1,s,1),D=inner(j,s,1);D[2]=A[2];C[2]=B[2];
  f.face(s===1?[A,B,C,D]:[B,A,D,C],oak,'end');f.beam(A,B,.83,rail,'wood',.86);
  if(j%3===0){let a=A.map((v,k)=>(v+D[k])/2);f.disk(a[0],a[1],a[2]+.06,.22,.22,'#544b3c','iron',6);}
  if(enclosed){
   let a=section(j,s,.70),b=section(j+1,s,.70);
   f.beam(a,b,.65,shadeD(rail,.92),'wood',.83);
  }
 }
 for(let s of [-1,1])for(let j of [4,20]){
  let a=inner(j,s,1);f.box(a[0]-s*.75,a[1],a[2]-.30,1.1,2.4,.75,dark,'wood');
 }
 // Main interior is bespoke per vessel family, not a repeated empty deck.
 if(form.deck==='open'||form.deck==='ferry'){
  for(let j of (form.deck==='ferry'?[5,12,19]:[6,12,18])){let a=inner(j,-1,.89),b=inner(j,1,.89),z=Math.min(a[2],b[2]);f.box(0,a[1],z-.4,b[0]-a[0],2.65,.85,oak,'plank');}
  // Stowed oars, bailer, fishing net and basket.
  for(let s of [-1,1]){let A=[s*W*.28,-L*.31,floor+2.8],B=[s*W*.22,L*.30,floor+3.1];f.rod(A,B,.32,oak,'wood',8);f.beam(A,[A[0],A[1]-3.4,A[2]],1.8,oak,'wood',.47);}
  if(form.deck==='open'){f.vessel(-W*.18,L*.25,floor+.15,2.8,2.2,'#9b7952','rope','#655c48',.6,16);f.lathe(W*.18,-L*.28,[[floor+.1,2.2],[floor+.8,3.1],[floor+1.7,2.15]],'#817d5c','rope',14);}
  else{f.box(0,-L*.14,floor+.3,W*.44,L*.19,1.5,'#b09976','plank');f.rod([W*.27,L*.25,floor+1],[W*.26,-L*.36,floor+1.3],.43,oak,'wood',8);}
 }
 if(form.deck==='cargo'){
  // A central cargo bed with individual barrels, squared boxes and canvas loads.
  for(let s of [-1,1]){
   for(let k=0;k<2;k++){let a=s*W*.17,b=-L*.23+k*6.8;f.lathe(a,b,[[floor,2.2],[floor+1,2.67],[floor+4.4,2.82],[floor+5.4,2.4]],'#99754d','plank',14);for(let h of [1.0,4.1])f.lathe(a,b,[[floor+h,2.83],[floor+h+.42,2.83]],'#62594b','iron',14,false);}
   f.box(s*W*.17,L*.10,floor,W*.29,8.0,3.6,'#a68a60','plank');
   f.beam([s*W*.17-W*.12,L*.10-3.2,floor+3.7],[s*W*.17+W*.12,L*.10+3.2,floor+3.7],.52,dark);
  }
  // Mooring post and broad working platform at the stern.
  f.box(0,L*.33,floor,W*.64,6,2.0,oak,'plank');f.rod([0,L*.39,floor],[0,L*.39,floor+4],.9,rail,'wood',10);
 }
 if(enclosed){
  // Raised hatch coaming, removable boards, windlass and foredeck platform.
  let dW=W*.52,hY=-L*.18;
  f.box(0,hY,floor+.5,dW,L*.19,1.75,rail,'wood');for(let j=0;j<5;j++)f.box(0,hY-L*.077+j*L*.038,floor+2.25,dW-.9,L*.037,.65,oak,'plank');
  // The bow platform fits the curved shell, rather than a rectangle
  // protruding through the narrowing hull. Use the actual section widths.
  function raisedDeck(j0,j1,z,h){
   for(let j=j0;j<j1;j++){
    const A=section(j,-1,.87),B=section(j+1,-1,.87),C=section(j+1,1,.87),D=section(j,1,.87);
    let loop=[A,B,C,D].map(a=>[a[0]*.78,a[1],z]),up=loop.map(a=>[a[0],a[1],a[2]+h]);
    f.face(up.slice().reverse(),deckWood,'plank',up.slice().reverse().map(p=>[p[1],p[0]]));
    for(let i=0;i<4;i++){let k=(i+1)%4;f.face([loop[i],loop[k],up[k],up[i]],shadeD(form.hull,1.18),'wood');}
   }
  }
  raisedDeck(2,5,floor+1.1,.8);
  for(let s of [-1,1])f.box(s*W*.15,-L*.28,floor+.7,2.5,3.1,3.2,rail,'wood');
  f.rod([-W*.19,-L*.28,floor+3.3],[W*.19,-L*.28,floor+3.3],1.05,woodenSpindleColor(form),'wood',10);
  // Iron anchor secured to the foredeck alongside windlass.
  let ax=W*.19,ay=-L*.20,az=floor+2.8;
  f.rod([ax,ay-3,az],[ax,ay+3,az],.31,'#555850','iron',8);
  f.rod([ax-1.7,ay-2.1,az],[ax+1.7,ay-2.1,az],.32,'#69665b','iron',8);
  for(let a of [-1,1]){f.rod([ax,ay+3,az],[ax+a*1.7,ay+1.6,az],.29,'#555850','iron',8);f.face([[ax+a*1.7,ay+1.6,az+.06],[ax+a*1.15,ay+.65,az+.06],[ax+a*2.35,ay+1.0,az+.06]],'#595b54','iron');}
  // Coiled rope and deck access.
  f.lathe(W*.26,L*.03,[[floor+.65,2.4],[floor+1.2,2.6],[floor+2.0,1.8]],'#a49370','rope',18);
  // Narrow companionway with grating and individually framed hatch.
  const hy=L*.13,hw=W*.29,hl=L*.125;
  f.box(0,hy,floor+.50,hw,hl,.46,'#48382e','wood');
  for(let a of [-1,1]){
   f.box(a*hw*.47,hy,floor+.9,.85,hl,2.0,rail,'wood');
   f.box(0,hy+a*hl*.47,floor+.9,hw,.78,2.0,rail,'wood');
  }
  for(let j=0;j<4;j++)f.beam([-hw*.40,hy-hl*.36+j*hl*.24,floor+1.55],[hw*.40,hy-hl*.36+j*hl*.24,floor+1.55],.53,oak,'wood',.45);
  for(let j=0;j<3;j++)f.beam([-hw*.31+j*hw*.31,hy-hl*.43,floor+1.63],[-hw*.31+j*hw*.31,hy+hl*.43,floor+1.63],.55,oak,'wood',.48);
  // A pair of bollards and belaying pins near the deck rails.
  for(let a of [-1,1]){
   f.box(a*W*.27,L*.02,floor+.4,2.1,3.8,.65,rail,'wood');
   for(let b of [-1,1])f.rod([a*W*.27,L*.02+b*1.1,floor+.8],[a*W*.27,L*.02+b*1.1,floor+3.1],.43,oak,'wood',8);
  }
  if(form.deck==='castle'){
   // Framed aftcastle on legs with recessed front, lofted deck and rail.
   let castleW=W*.61,castleL=L*.21,cy=L*.29,z=floor+1,h=9.4;
   for(let a of [-1,1])for(let b of [-1,1])f.box(a*castleW*.42,cy+b*castleL*.40,z,1.8,1.8,h,rail,'wood');
   for(let a of [-1,1]){
    f.box(a*castleW*.47,cy,z+.5,1.1,castleL,h-1.0,shadeD(form.hull,1.27),'plank');
    f.beam([a*castleW*.47,cy-castleL*.46,z+.5],[a*castleW*.47,cy+castleL*.46,z+h-.5],.85,rail);
   }
   f.box(0,cy+castleL*.47,z+.5,castleW,1.1,h-1.0,shadeD(form.hull,1.25),'plank');
   f.box(0,cy,z+h,castleW+.45,castleL+.45,.88,deckWood,'plank');
   // Substantial parapets make the raised platform readable from above;
   // short open front and low slatted sides rather than a solid flat block.
   for(let a of [-1,1]){
    f.box(a*castleW*.47,cy,z+h+1,1.05,castleL-.8,2.70,shadeD(form.hull,1.23),'wood');
    f.beam([a*castleW*.47,cy-castleL*.49,z+h+3.75],[a*castleW*.47,cy+castleL*.49,z+h+3.75],.78,rail,'wood',.65);
    for(let b of [-.35,0,.35])f.box(a*castleW*.47,cy+b*castleL,z+h+.9,1.5,1.2,3.2,rail,'wood');
   }
   f.box(0,cy+castleL*.47,z+h+1,castleW-.7,1.05,2.7,shadeD(form.hull,1.23),'wood');
   // Deck locker and steering position on the elevated stern platform.
   f.box(castleW*.19,cy+castleL*.1,z+h+.89,3.1,4.0,1.55,'#8b704b','plank');
   f.beam([castleW*.19-1.4,cy+castleL*.1-1.9,z+h+2.5],[castleW*.19+1.4,cy+castleL*.1+1.9,z+h+2.5],.34,rail);
   for(let a of [-1,1]){
    for(let b of [-1,-.33,.33,1])f.rod([a*castleW*.49,cy+b*castleL*.46,z+h+1],[a*castleW*.49,cy+b*castleL*.46,z+h+4.4],.43,rail,'wood',8);
    f.beam([a*castleW*.49,cy-castleL*.46,z+h+4.3],[a*castleW*.49,cy+castleL*.46,z+h+4.3],.68,oak);
   }
   f.beam([-castleW*.49,cy+castleL*.46,z+h+4.3],[castleW*.49,cy+castleL*.46,z+h+4.3],.68,oak);
   // Front rail has a gap for the stair; knees and rail posts show depth.
   f.beam([-castleW*.49,cy-castleL*.46,z+h+4.3],[-castleW*.29,cy-castleL*.46,z+h+4.3],.68,oak);
   f.beam([-.02*castleW,cy-castleL*.46,z+h+4.3],[castleW*.49,cy-castleL*.46,z+h+4.3],.68,oak);
   for(let a of [-1,1]){
    f.beam([a*castleW*.42,cy-castleL*.42,z+1],[a*castleW*.42,cy-castleL*.11,z+6],.65,rail);
    for(let b of [-.22,.22])f.rod([a*castleW*.49,cy+b*castleL,z+h+1],[a*castleW*.49,cy+b*castleL,z+h+4.4],.38,rail,'wood',8);
   }
   // Stair access is inside the deck, not floating above the hull.
   for(let k=0;k<8;k++)f.box(-castleW*.20,cy-castleL*.50-9.6+k*1.23,z+k*h/8,3.4,1.26,h/8,oak,'wood');
   // Small raised forecastle rather than a second tall rectangular block.
   raisedDeck(2,5,floor+1.9,1.9);
  }
 }
 // Rudder follows actual sternpost, with its exposed tiller.
 const stern=section(N,1,1),sternY=stern[1],sternZ=stern[2];
 if(form.deck==='open'||form.deck==='ferry'){
  f.rod([W*.28,L*.28,floor+3],[W*.31,L*.44,water-1],.46,oak,'wood',8);
 }else{
  f.face([[0,sternY-.9,water-3],[0,sternY+2.7,water-2],[0,sternY+2.0,sternZ-1],[0,sternY-.65,sternZ]],shadeD(form.hull,1.10),'wood');
  f.beam([0,sternY,water-2],[0,sternY,sternZ+.5],1.1,rail);
  f.beam([0,sternY,sternZ-.1],[0,sternY-5.5,sternZ],.65,oak);
 }
 navalRig(f,form,L,W,water,floor+.6,seed,rigged===true?(kind==='cog'?'loose':'furled'):rigged);
}
function woodenSpindleColor(form){return shadeD(form.hull,1.36);}

/* Procedural original port geometry. Local positive y is seaward. The same
 * projected parcel frame rotates every component, including boats and ropes. */
function portTransform(g,x,y,dir,fn){g.save();try{g.translate((x+.5)*P,(y+.5)*P);g.rotate(((dir-4+8)%8)*Math.PI/4);g.translate(-80,-80);fn();}finally{g.restore();}}
const PORT_WATER_Z=-18,PORT_DECK_Z=1.0;
const PORT_STAIR={x0:21,x1:43,y0:134,y1:160};
function portCutouts(c){
 if(c.type==='port.quay'&&c.variant==='wood')return [[0,128,160,160]];
 if(c.type==='port.quay'&&c.variant==='stairs')return [[PORT_STAIR.x0,PORT_STAIR.y0,PORT_STAIR.x1,PORT_STAIR.y1]];
 if(c.type==='port.landing')return [c.variant==='timber'?[58,124,102,160]:[58,108,102,160]];
 if(c.type==='port.shipyard')return [[61,118,99,160]];
 return [];
}
function portLocalLand(g,s,x,y,c){
 const seed=seedAt(x,y,425),wood=c.variant==='wood'||c.variant==='timber',stone=groundFill(g,'paved'),earth=groundFill(g,'earth'),gravel=groundFill(g,'gravel');
 function patch(a,b,w,h,fill){g.fillStyle=fill;g.fillRect(a,b,w,h);}
 function access(roadDir,a,b){
  const [u,v]=DIRS[roadDir],q=neighbor(s,x,y,roadDir);
  const other=portModuleAt(s,x+u,y+v),isStreet=isRoad(q);
  if(!isStreet&&(!other||!portLink(c,other,roadDir)||portIsWater(other)))return;
  if(other&&portFacing(c).some(d=>portFacing(other).includes(d)&&(d-roadDir+8)%4===2)&&['port.quay','port.corner'].includes(c.type)&&['port.quay','port.corner'].includes(other.type))return;
  let local=(roadDir-c.dir+4+8)%8,[lu,lv]=DIRS[local],reach=isStreet?160-roadWidth(q)/2:80,end=[80+lu*reach,80+lv*reach];
  g.strokeStyle=earth;g.lineWidth=15;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(a,b);g.lineTo(...end);g.stroke();
 }
 if(c.type==='port.quay'||c.type==='port.corner'){
  // Constant full-width seam at every compatible tile edge, independent of stage.
  patch(0,98,160,62,wood?gravel:stone);
  if(c.type==='port.corner')patch(c.variant==='left'?0:98,0,62,160,stone);
  for(let d of [0,2,4,6])if(portEdge(c,d)==='land')access(d,80,124);
 }else if(c.type==='port.landing'){
  indGroundPatch(g,80,122,38,39,'earth',seed,.85);patch(58,100,44,60,gravel);
  access((c.dir+4)%8,80,113);
 }else if(c.type==='port.warehouse'){
  indGroundPatch(g,80,78,59,46,'gravel',seed,.9);patch(67,110,26,50,gravel);access((c.dir+4)%8,80,40);access(c.dir,80,112);
 }else if(c.type==='port.shipyard'){
  indGroundPatch(g,80,95,59,64,'earth',seed,.92);patch(64,58,32,102,gravel);access((c.dir+4)%8,80,36);
 }
 for(let [a,b,d,e] of portCutouts(c)){patch(a,b,d-a,e-b,portWaterPattern(g));}
}
let portWaterTile=null;
function portWaterPattern(g){
 if(!portWaterTile){
  let cv=document.createElement('canvas');cv.width=cv.height=256;let ctx=cv.getContext('2d'),im=ctx.createImageData(256,256);
  function n(x,y,k,seed){let a=x*k/256,b=y*k/256,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;u=u*u*(3-2*u);v=v*v*(3-2*v);let h=(a,b)=>finHash((a+k)%k,(b+k)%k,seed);return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v;}
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){let k=(y*256+x)*4,t=(n(x,y,8,425)-.5)*12+(n(x,y,32,55)-.5)*7+(finHash(x,y,83)-.5)*4+Math.sin(x*Math.PI/32+Math.sin(y*Math.PI/32))*1.2;im.data[k]=80+t;im.data[k+1]=116+t;im.data[k+2]=118+t;im.data[k+3]=255;}
  ctx.putImageData(im,0,0);portWaterTile=cv;
 }return g.createPattern(portWaterTile,'repeat');
}
function portBollard(m,x,y,z=2){
 m.box(x,y,z,5,5,1.3,'#9b8e73','stone');m.lathe(x,y,[[z+1,1.8],[z+5.7,1.8],[z+6.6,2.1]],'#7e6849','wood',12);
 m.rod([x-3,y,z+5.2],[x+3,y,z+5.2],.5,'#6c7066','iron',8);
}
function portCargo(m,x,y,kind,seed,z=2){
 let f=finAt(m,x,y);
 if(kind==='barrels'){
  for(let i=0;i<3;i++){let a=(i-1)*7;f.lathe(a,0,[[z,2.6],[z+1,3.1],[z+4.4,3.5],[z+7,2.7]],'#a88c60','plank',18);for(let h of [1.4,5.6])f.lathe(a,0,[[z+h,3.42],[z+h+.55,3.42]],'#676c63','iron',18,false);}
 }else if(kind==='sacks'){for(let i=0;i<3;i++)f.lathe((i-1)*7,0,[[z,2.8],[z+1.5,3.5],[z+5,3.4],[z+6,1.6]],'#ad9c7d','cloth',16);}
 else{for(let i=0;i<3;i++){let a=(i-1)*8;f.box(a,0,z,7,8,5.7,'#a0825b','plank');f.beam([a-3.1,-4,z+5.8],[a+3.1,4,z+5.8],.85,'#756146');}}
}
function portDeck(m,x,y,w,d){
 // The deck is a suspended assembly, not planks painted at the water surface.
 const top=PORT_DECK_Z;
 m.box(x,y,top-3.0,w,d,2.65,'#766043','wood');
 const n=Math.ceil(d/4.0),step=d/n;
 for(let k=0;k<n;k++){let yy=y-d/2+(k+.5)*step;
  m.box(x,yy,top-.35,w,step-.12,.35,k%7===0?'#ab936f':k%4===0?'#886f4b':'#9a8059','plank');
  for(let side of [-1,1])if(k%2===0)m.disk(x+side*(w/2-2.0),yy,top+.015,.32,.32,'#625f55','iron',8);
 }
 for(let side of [-1,1])m.beam([x+side*(w/2-1),y-d/2,-1.7],[x+side*(w/2-1),y+d/2,-1.7],1.7,'#705a3e','wood',2.4);
}
function portPiles(m,x,y,w,seed,brace=true){
 const z=PORT_WATER_Z,rr=rng(seed);
 for(let side of [-1,1]){
  const a=x+side*(w/2-3.1),col=side===1?'#735e42':'#8c7350';
  m.rod([a,y,z-1.6],[a,y,2.1],1.5+rr()*.38,col,'wood',12);
  m.rod([a,y,z-.3],[a,y,z+1.6],1.8,'#565d49','wood',10);
  if(brace)m.beam([a,y,z+2],[x+side*2,y,-2.5],1.2,'#766045','wood',1.45);
 }
 m.beam([x-w/2+.5,y,-2.8],[x+w/2-.5,y,-2.8],1.8,'#725b3f','wood',2.7);
}
function portWall(m,a,b,seed,style='ashlar',y=160){
 // Battered seawall: real waterline, three-dimensional courses and coping.
 const z=[PORT_WATER_Z,-12.1,-6.2,-.4],rr=rng(seed);
 function at(x,k){return [x,y-(k/3)*2.1,z[k]];}
 for(let k=0;k<3;k++){
  const n=Math.max(1,Math.round((b-a)/(style==='rubble'?9:13)));
  const xs=[a];for(let j=1;j<n;j++)xs.push(a+(b-a)*j/n+(rr()-.5)*Math.min(3,(b-a)/n*.42));xs.push(b);
  for(let j=0;j<n;j++){
   let l=xs[j],r=xs[j+1],inset=Math.min(.13,(r-l)*.04),t=(rr()-.5)*.24;
   let col=shadeD(k===0?'#565f56':k===1?'#837d6c':'#a59a80',1+t);
   m.face([at(r,k),at(l,k),at(l,k+1),at(r,k+1)],'#5d5c51','stone',null,.94);
   m.face([at(r-inset,k),at(l+inset,k),at(l+inset,k+1),at(r-inset,k+1)].map(q=>[q[0],q[1]+.16,q[2]+(q[2]===z[k]?.07:-.07)]),col,'stone',null,.94);
  }
 }
 m.box((a+b)/2,y-2.4,-.4,b-a,4.8,1.3,'#b7aa91','stone');
 // Small irregular coping-block joints and weather-dark wet foot.
 for(let x=a+7;x<b-3;x+=7+rr()*5)m.beam([x,y-4.6,.93],[x,y-.3,.93],.16,'#7e7564','stone');
}
function portStairs(m,a,b,y0,y1,seed){
 // Recessed into the quay, not drawn as a strip over the water.
 const N=7,step=(y1-y0)/N;
 for(let i=0;i<N;i++){let top=i/(N-1)*(PORT_WATER_Z+.8); m.box((a+b)/2,y0+(i+.5)*step,PORT_WATER_Z,b-a,step,top-PORT_WATER_Z,shadeD('#aa9c83',1-i*.03),'stone');}
 for(let side of [a,b]){
  // Closed side cheeks: the stair opening has its own wall to the waterline.
  m.face([[side,y0,0],[side,y1,0],[side,y1,PORT_WATER_Z],[side,y0,PORT_WATER_Z]],'#918572','stone');
  m.box(side,y0+(y1-y0)/2,0,1.5,y1-y0,1.0,'#b4a58c','stone');
 }
}
function portRamp(m,a,b,y0,y1,seed,rails=false){
 const N=8;
 for(let j=0;j<N;j++){
  const p=j/N,q=(j+1)/N,Y0=y0+(y1-y0)*p,Y1=y0+(y1-y0)*q,z0=PORT_WATER_Z*p,z1=PORT_WATER_Z*q;
  m.face([[a,Y0,z0],[b,Y0,z0],[b,Y1,z1],[a,Y1,z1]],shadeD('#aa9c83',1-.14*p),'stone');
 }
 for(let side of [a,b])m.face([[side,y0,0],[side,y1,0],[side,y1,PORT_WATER_Z]],'#918572','stone');
 if(rails)for(let x of [a+7,b-7])m.beam([x,y0,.75],[x,y1,PORT_WATER_Z+.75],2.3,'#8b7350','wood',1.5);
}
function portCrane(m,x,y){
 const f=finAt(m,x,y),wood='#8e744c',dark='#65563e',met='#62665e';
 f.box(0,0,0,16,15,2.5,'#9b927c','stone');
 for(let a of [-6,6]){f.beam([a,-5,2.5],[a,-5,18],2.2,wood);f.beam([a,6,2.5],[a,-5,17],1.6,wood);}
 f.beam([-7,-5,18],[7,-5,18],2.1,wood);
 // open treadwheel, axle and braced lifting jib.
 const R=7.6,z=10,yy=-2;
 for(let a of [-3.6,3.6]){
  for(let k=0;k<18;k++){let A=k*Math.PI/9,B=(k+1)*Math.PI/9;f.beam([Math.cos(A)*R,yy+a,z+Math.sin(A)*R],[Math.cos(B)*R,yy+a,z+Math.sin(B)*R],1.3,wood);if(k%3===0)f.beam([0,yy+a,z],[Math.cos(A)*R,yy+a,z+Math.sin(A)*R],.9,wood);}
 }
 for(let k=0;k<18;k++){let a=k*Math.PI/9;f.beam([Math.cos(a)*R,yy-3.8,z+Math.sin(a)*R],[Math.cos(a)*R,yy+3.8,z+Math.sin(a)*R],.8,dark);}
 f.rod([0,-9,z],[0,6,z],1.25,wood,'wood',12);
 f.beam([0,-5,18],[0,20,24],2.5,wood);f.beam([0,-5,11],[0,14,21],1.6,wood);
 f.rod([0,20,24],[0,20,5.4],.34,'#8a7759','rope',9);f.rod([0,20,5.4],[1.9,20,4.7],.52,met,'iron',8);
}
function portJettyBoat(c,seed,region='atlantique'){
 if(c.level<2)return null;let end=c.variant==='head',braced=c.variant==='braced';
 let kind=end?(c.level===3?'barge':'fishing'):(c.level===3?(braced?'cog':region==='midi'?'lateen':'coaster'):(Math.floor(seed/4)%3===0?'barge':'fishing'));
 let form=PORT_BOAT_FORMS[kind],L=end?Math.min(form.length,90):form.length,W=Math.min(form.beam,braced?38:40);
 // Keep a narrow, physical gap off the deck edge for fenders and mooring.
 return {kind,L,W,x:(braced?53:61)-W/2-3.8,y:end?58:80,dir:c.dir};
}
function portMesh(c,region,seed){
 let m=finBuilder(seed),t=c.type,v=c.variant,L=c.level,wood='#927750',stone='#ada28b',met='#686c64',f=(a,b)=>finAt(m,a,b);
 if(t==='port.quay'||t==='port.corner'){
  const plank=t==='port.quay'&&v==='wood',stairs=t==='port.quay'&&v==='stairs',style=L===1?'rubble':'ashlar';
  if(plank){
   // Land ends at y=128; the pier decking overhangs its retaining abutment.
   portWall(m,0,160,seed,'rubble',128);
   portDeck(m,80,144,160,32);
   for(let x=8;x<160;x+=16){m.rod([x,155,PORT_WATER_Z-1.6],[x,155,2.4],1.6,wood,'wood',12);m.beam([x,155,PORT_WATER_Z+2],[x,137,-2.3],1.2,'#765d40');}
   for(let x=6;x<160;x+=20)m.beam([x,129,-2.1],[x,159,-2.1],1.7,'#705a3e','wood',2.4);
  }else if(stairs){
   portWall(m,0,PORT_STAIR.x0,seed,style);portWall(m,PORT_STAIR.x1,160,seed+7,style);portStairs(m,PORT_STAIR.x0,PORT_STAIR.x1,PORT_STAIR.y0,160,seed);
  }else portWall(m,0,160,seed,style);
  for(let x of [14,146])portBollard(m,x,147,plank?PORT_DECK_Z:0);
  // Iron mooring rings sit in the masonry, not floating over it.
  if(!plank)for(let x of [58,102]){m.box(x,159,-3.3,2.4,.7,2.6,'#696a60','iron');for(let k=0;k<12;k++){let a=k*Math.PI/6,b=(k+1)*Math.PI/6;m.rod([x+Math.cos(a)*1.05,159.65,-2+Math.sin(a)*1.05],[x+Math.cos(b)*1.05,159.65,-2+Math.sin(b)*1.05],.19,'#555b53','iron',6);}}
  if(t==='port.corner'){
   // The return is a rotated wall in the very same world-depth pass.
   const d=v==='left'?-1:1,wall=finBuilder(seed+91);portWall(wall,0,160,seed+91,style);
   for(let f0 of wall.faces){let q=f0.q.map(([a,b,z])=>d===1?[b,160-a,z]:[160-b,a,z]);m.face(q,f0.col,f0.mat,f0.uv,f0.light);}
   portBollard(m,v==='left'?13:147,17,0);
   if(L>=2)portCargo(m,80,120,'barrels',seed,0);
  }else if(L>=2){
   let r=rng(seed+32),a=30+r()*14,b=111+r()*9;
   // Stairs keep a clear approach; load groups intentionally differ in size.
   if(!stairs)portCargo(m,a,111+r()*5,r()<.5?'barrels':'sacks',seed,0);
   portCargo(m,b,108+r()*3,r()<.5?'crate':'barrels',seed+5,0);
   if(L===3&&!stairs)portCargo(m,43,130,'crate',seed+61,0);
  }
  if(t==='port.quay'&&L===3)portCrane(m,108,132);
 }else if(t==='port.landing'){
  if(v==='timber'){
   portDeck(m,80,142,44,36);for(let y of [131,153])portPiles(m,80,y,44,seed+y,true);
  }else portRamp(m,58,102,108,160,seed,false);
  for(let x of [54,106])portBollard(m,x,145,0);
  if(L===2)portCargo(m,119,111,'sacks',seed,0);
 }else if(t==='port.jetty'){
  const end=v==='head',braced=v==='braced',len=end?119:160;
  portDeck(m,80,len/2,38,len);
  if(end)portDeck(m,80,139.5,112,41);
  if(braced){
   for(let y of [37,80,123])for(let x of [51,109])m.rod([x,y,PORT_WATER_Z-1],[x,y,4.8],1.6,'#846b4a','wood',12);
   // Same 38-unit neck at BOTH joins. Broader service bays in the middle.
   portDeck(m,57,80,8,106);portDeck(m,103,80,8,106);
  }
  for(let y of [7,33,59,85,111,137,153].filter(a=>!end||a<119))portPiles(m,80,y,braced&&y>=33&&y<=137?54:38,seed+y,L>=2||braced);
  if(end){for(let x of [34,58,102,126]){m.rod([x,151,PORT_WATER_Z-2],[x,151,2.2],1.65,wood,'wood',12);m.beam([x,151,PORT_WATER_Z+2],[x,128,-2.3],1.2,'#6e593e');}for(let x of [28,48,112,132])portBollard(m,x,151,PORT_DECK_Z);}
  for(let y of (end?[31,80]:[41,119]))for(let x of [66,94])portBollard(m,x,y,PORT_DECK_Z);
  const boat=portJettyBoat(c,seed,region);
  if(boat){const form=PORT_BOAT_FORMS[boat.kind];portHull(m,boat.x,boat.y,boat.L,boat.W,PORT_WATER_Z,seed,boat.kind,false,true);
   const postY=end?[31,80]:[41,119];
   for(let j=0;j<2;j++){let p=portBoatSection(form,j===0?5:19,24,1,1,boat.L,boat.W,PORT_WATER_Z),a=[boat.x+p[0],boat.y+p[1],p[2]-.1],b=[66,postY[j],PORT_DECK_Z+5.0];navalRope(m,a,b,.30,'#b19b73',1.0); 
    // Hanging wooden fenders between the hull and the pier.
    m.rod([a[0]+.8,a[1]+1,a[2]-1.1],[a[0]+.8,a[1]+1,PORT_WATER_Z+1],.82,'#68523b','wood',8);
   }
  }
  if(end&&L>=2)portCargo(m,110,133,'crate',seed,PORT_DECK_Z);
  if(!end&&L>=3)portCargo(m,80,57,'sacks',seed,PORT_DECK_Z);
 }else if(t==='port.warehouse'){
  finHouse(f(80,69),seed,region,L===1?73:91,v==='dry'?39:48,false,'shed','');
  // Tangible loading door, short loading stage and hoist at the front.
  m.box(80,99,0,34,10,2.1,stone,'stone');m.box(80,94.1,1.5,13,.8,11,'#746448','plank');for(let x of [74,86])m.beam([x,94.8,2],[x,94.8,12.5],.9,wood);m.beam([74,94.8,12.5],[86,94.8,12.5],1.2,wood);
  if(L>=2){portCargo(m,43,122,v==='mixed'?'barrels':'sacks',seed,0);portCargo(m,112,122,'crate',seed,0);m.beam([87,94,12],[87,105,19],1.9,wood);m.rod([87,105,19],[87,105,6],.3,'#8b7959','rope',7);}
  if(L===3){finHouse(f(123,30),seed+31,region,27,24,false,'shed','');portCargo(m,42,29,v==='mixed'?'barrels':'crate',seed,0);}
 }else if(t==='port.shipyard'){
  // Launch surface actually slopes toward the waterline; the keel remains
  // on a dry cradle, with lower rails following the slope to the river.
  for(let x of [69,91]){m.box(x,93,0,3.4,50,.9,wood,'wood');for(let y of [75,88,102,115])m.box(x,y,0,11,3.2,1.2,wood,'wood');}
  portRamp(m,61,99,118,160,seed,true);
  for(let y of [68,83,103])m.box(80,y,0,15,4,2.1,stone,'stone');
  const coaster=v==='coaster';portHull(m,80,81,coaster?91:72,coaster?36:31,4.2,seed,coaster?'coaster':'barge',true,false);
  finWood3(f(28,66),seed,38);finWorkbench3(f(129,56),seed,33,'tools');
  if(L>=2)finHouse(f(80,20),seed,region,83,23,true,'shed','');
  if(L>=3){for(let j=0;j<4;j++)m.box(129,88+j*4,1,37,2.9,1.15,'#b59a72','plank');portCargo(m,29,116,'crate',seed,0);}
 }
 return m;
}
