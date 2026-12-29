/* Imported from the user's Terres Libres V10.14-UX-3 (V10.11.6 heritage).
   Original geometry, texture functions, fixed IDs and parametric footprints kept.
   Adapter isolates them from the obsolete map, simulation and interface. */
function rotateGround(x,y,dir=0){return [[x,y],[-y,x],[-x,-y],[y,-x]][((dir%4)+4)%4];}
function projectPoint(x,y,z,dir=0){const [u,v]=rotateGround(x,y,dir);return [u,v-z*CAMERA127.heightLift,z];}
function uniqueCells(cells){return [...new Map(cells.map(q=>[q.join(','),q])).values()];}
function groundDepth(y,z){return y+z*CAMERA127.heightLift;}
function bandIndex(y){return Math.floor(y/40);}
function bandDepth(i){return (i+.5)*40;}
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
function cathedralOptions(s={}) {return {stone:Object.hasOwn(CATHEDRAL_STONE,s.stone)?s.stone:'limestone',roof:Object.hasOwn(CATHEDRAL_ROOF,s.roof)?s.roof:(s.type===1?'tile':'slate')};}
function validCathedralOptions(s) {return (s.stone===undefined||Object.hasOwn(CATHEDRAL_STONE,s.stone))&&(s.roof===undefined||Object.hasOwn(CATHEDRAL_ROOF,s.roof));}
function cathedralBayLayout(start,end,blocked=[]) {
 const cuts=[start,end,...blocked.flatMap(([a,b])=>[Math.max(start,a),Math.min(end,b)]).filter(x=>x>start&&x<end)].sort((a,b)=>a-b);
 const bays=[];
 for(let k=1;k<cuts.length;k++){const a=cuts[k-1],b=cuts[k];if(b-a<.01)continue;
 const blank=blocked.some(([l,r])=>(a+b)/2>l&&(a+b)/2<r),n=blank?1:Math.max(1,Math.round((b-a)/52));
 for(let j=0;j<n;j++)bays.push({a:a+(b-a)*j/n,b:a+(b-a)*(j+1)/n,blank});}
 return bays;
}
function cathedralRoofShade(p,dir=0){
 const [a,b,c]=p;const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];
 if(nz<0){nx=-nx;ny=-ny;}
 const [x,y]=[[nx,ny],[-ny,nx],[-nx,-ny],[ny,-nx]][dir&3];return -x-y*.65>=0?1:0;
}
function buildCathedral(s,{face,material,box}) {
 const C=80,cross=-160*(s.n+1),north=cross-(s.extra?320:160),ap=north+84,front=-32,portal=34;
 const side=!!s.side,half=49,outer=122,wall=145,ridge=212,aisle=68,upper=103;
 const stone=(w,h,style='catBlank')=>material(w,h,style);
 const roof=(points,w,h,kind='catRoof')=>face(points,material(w,h,kind+cathedralRoofShade(points,s.dir||0)));
 // The wall winding is consistent with the legacy box renderer: only south-facing vertical faces are visible.
 function vertical(a,b,z0,z1,style='catBlank') {
  const dir=s.dir||0,px=p=>[p[0],-p[1],-p[0],p[1]][dir&3];
  if(px(a)>=px(b)||z1<=z0)return;
  face([[...a,z0],[...b,z0],[...b,z1],[...a,z1]],stone(Math.hypot(b[0]-a[0],b[1]-a[1]),z1-z0,style));
 }
 function triangle(a,b,peak,z,style='catGable') {
  const dir=s.dir||0,px=p=>[p[0],-p[1],-p[0],p[1]][dir&3];if(px(a)>=px(b))return;
  face([[...a,z],[...b,z],peak],stone(Math.hypot(b[0]-a[0],b[1]-a[1]),peak[2]-z,style));
 }
 function gableSouth(y,z=wall,peak=ridge){vertical([C-half,y],[C+half,y],0,z,'catFront');triangle([C-half,y],[C+half,y],[C,y,peak],z);}
 function longRoof(x,y0,y1,h,r,peak){for(const i of [-1,1]){
  const e=x+i*r;roof([[e,y1,h],[e,y0,h],[x,y0,peak],[x,y1,peak]],y1-y0,Math.hypot(r,peak-h));}}
 function crossRoof(){for(const i of [-1,1]){const e=cross+i*half;roof([[C-224,e,wall],[C+224,e,wall],[C+224,cross,ridge],[C-224,cross,ridge]],448,Math.hypot(half,ridge-wall));}}
 function pier(x,y,w,d,h){box(x-w/2,y-d/2,w,d,h,'catBlank',0,'catStone');box(x-w*.4,y-d*.4,w*.8,d*.8,7,'catBlank',h,'catStone');}
 function pyramid(x,y,r,z,h,n=4,kind='catRoof'){for(let i=0;i<n;i++){let p=j=>[x+r*Math.cos((j+.5)*2*Math.PI/n),y+r*Math.sin((j+.5)*2*Math.PI/n),z];roof([p(i),p(i+1),[x,y,z+h]],2*r*Math.sin(Math.PI/n),Math.hypot(r,h),kind);}}
 function buttress(x,y,i){pier(x,y,13,12,93);pyramid(x,y,8,100,17);for(const z of [0,20]){
  const a=C+i*half,b=x-i*5;
  // Connect to the masonry between windows, not the glazing.
  const at=t=>[a+(b-a)*t,106+z-36*t+8*Math.sin(t*Math.PI)];
  for(let j=0;j<5;j++){const [x0,h0]=at(j/5),[x1,h1]=at((j+1)/5);for(const d of [-2.4,2.4])face([[x0,y+d,h0],[x1,y+d,h1],[x1,y+d,h1+7],[x0,y+d,h0+7]],stone(Math.hypot(x1-x0,h1-h0),7));
   face([[x0,y-2.4,h0+7],[x1,y-2.4,h1+7],[x1,y+2.4,h1+7],[x0,y+2.4,h0+7]],'catStone');}
 }}
 function roofedChapel(x,y){const r=22,n=10,p=j=>[x+r*Math.cos(-j*2*Math.PI/n),y+r*Math.sin(-j*2*Math.PI/n)];for(let j=0;j<n;j++){vertical(p(j),p(j+1),0,49,'catChapel');}pyramid(x,y,r,49,26,10);}
 // Continuous semicircular chevet. No overlapping cones or rectangular end walls.
 const arc=(r,j,n=12)=>[C+r*Math.cos(-Math.PI*j/n),ap+r*Math.sin(-Math.PI*j/n)];
 for(let j=0;j<12;j++){
  const a=arc(half,j),b=arc(half,j+1),c=arc(outer,j),d=arc(outer,j+1);
  vertical(a,b,0,upper);vertical(a,b,upper,wall,'catClerestory');vertical(c,d,0,aisle,'catChapel');
  roof([[...c,aisle],[...d,aisle],[...b,upper],[...a,upper]],Math.hypot(d[0]-c[0],d[1]-c[1]),Math.hypot(outer-half,upper-aisle));
  roof([[...a,wall],[...b,wall],[C,ap,ridge]],Math.hypot(b[0]-a[0],b[1]-a[1]),Math.hypot(half,ridge-wall));
 }
 for(let i=1;i<=7;i++){const ang=-Math.PI*i/8;roofedChapel(C+132*Math.cos(ang),ap+132*Math.sin(ang));}
 longRoof(C,ap,portal,wall,half,ridge);gableSouth(portal);
 // Crossings omit the internal walls; the two equal-height roofs meet at their valleys.
 const intervals=side?[[ap,cross-half],[cross+half,front]]:[[ap,front]];
 for(const i of [-1,1]){
  const x=C+i*half,e=C+i*outer;
  const chapelRanges=[];for(let j=0;j<s.n;j++)if((s.chapels||0)&(1<<(2*j+(i===1?1:0)))){const y=-160*(j+1);chapelRanges.push([y-30,y+30]);}
  for(const [a,b] of intervals){if(b<=a)continue;
   const bay=cathedralBayLayout(a,b,chapelRanges);
   for(let j=0;j<bay.length;j++){
    const {a:u,b:v,blank}=bay[j],order=(x,u,v)=>i===1?[[x,v],[x,u]]:[[x,u],[x,v]];
    vertical(...order(x,u,v),0,upper);vertical(...order(x,u,v),upper,wall,v>-65?'catBlank':'catClerestory');
    vertical(...order(e,u,v),0,aisle,blank?'catBlank':'catAisle');
    if(j&& !blank&&!bay[j-1].blank&&v-u>16)buttress(e+i*5,u,i);
   }
   roof([[e,b,aisle],[e,a,aisle],[x,a,upper],[x,b,upper]],b-a,Math.hypot(outer-half,upper-aisle));
   // Only the external end of the aisle needs an end cap. The crossing masks its inner end.
   if(b===front){const L=Math.min(e,x),R=Math.max(e,x);vertical([L,b],[R,b],0,aisle,'catAisle');face([[L,b,aisle],[R,b,aisle],[x,b,upper]],stone(R-L,upper-aisle));}
  }
  // The main wall behind the westwork is plain; no windows behind towers.
  const p=i===1?[[x,portal],[x,front]]:[[x,front],[x,portal]];vertical(...p,0,wall);
  for(const [a,b] of chapelRanges){const y=(a+b)/2,c=C+i*142;
   box(c-28,y-27,56,54,49,'catChapel',0,'catStone');
   longRoof(c,y-27,y+27,49,28,72);
   triangle([c-28,y+27],[c+28,y+27],[c,y+27,72],49,'catBlank');
   triangle([c+28,y-27],[c-28,y-27],[c,y-27,72],49,'catBlank');
  }
 }
 if(side){crossRoof();for(const i of [-1,1]){
  const a=C+i*half,b=C+i*224,L=Math.min(a,b),R=Math.max(a,b);
  for(const {a:u,b:v} of cathedralBayLayout(L,R)){
   vertical([u,cross+half],[v,cross+half],0,wall,'catTransept');vertical([v,cross-half],[u,cross-half],0,wall,'catTransept');}
  const p=i===1?[[b,cross+half],[b,cross-half]]:[[b,cross-half],[b,cross+half]];
  vertical(...p,0,wall,'catFront');triangle(...p,[b,cross,ridge],wall);
  for(const y of [cross-half+5,cross+half-5])pier(b-i*5,y,9,10,128);
 }}
 // Small continuous ridge caps end before the crossing drum; no coplanar roof overlay.
 const ridgeMat=material(6,6,'catRidge');
 for(const [a,b] of [[ap,cross-17],[cross+17,portal]])if(b>a)box(C-1.6,a,3.2,b-a,2.5,'catBlank',ridge-.4,ridgeMat);
 if(side)for(const [a,b] of [[C-224,C-17],[C+17,C+224]])box(a,cross-1.6,b-a,3.2,2.5,'catBlank',ridge-.4,ridgeMat);
 // Crossing flèche; separate drum, roof and finial.
 box(C-15,cross-15,30,30,32,'catChapel',ridge-4,'catStone');pyramid(C,cross,23,ridge+28,side?128:86,8,'catSpire');
 const tip=ridge+28+(side?128:86);box(C-1,cross-1,2,2,12,'catBlank',tip-1,'catStone');box(C-6,cross-1,12,2,2,'catBlank',tip+5,'catStone');
 // Twin western towers. Corner piers sit outside the window bays and only pinnacles rise above the parapet.
 for(let j=0;j<2;j++){
  const x=C+(j?76:-76),y=-3,w=70,h=j?292:304;
  if(!((s.towers??3)&(1<<j))){box(x-30,-42,60,76,102,'catFront',0,'catStone');longRoof(x,-42,34,102,30,136);triangle([x-30,34],[x+30,34],[x,34,136],102);triangle([x+30,-42],[x-30,-42],[x,-42,136],102);continue;}
  box(x-w/2,y-w/2,w,w,h,['catTower','catTowerSide','catTowerSide','catTowerSide'],0,stone(w,w,'catDeck'));
  for(const a of [-1,1])for(const b of [-1,1]){const u=x+a*(w/2-3),v=y+b*(w/2-3);box(u-4,v-4,8,8,h+9,'catBlank',0,'catStone');pyramid(u,v,6,h+9,15);}
  for(const [z,d] of [[h-5,4],[h+2,3]]){box(x-w/2-d,y-w/2-d,w+2*d,w+2*d,3,'catBlank',z,stone(w,w,'catDeck'));}
  for(const i of [-1,1]){box(x-w/2,y+i*(w/2-2)-2,w,4,12,'catBlank',h+3,'catStone');box(x+i*(w/2-2)-2,y-w/2,4,w,12,'catBlank',h+3,'catStone');}
  for(const i of [-1,0,1])for(const j of [-1,1]){box(x+i*18-3,y+j*(w/2-2)-2,6,4,4,'catBlank',h+15,'catStone');box(x+j*(w/2-2)-2,y+i*18-3,4,6,4,'catBlank',h+15,'catStone');}
 }
}

// Canvas material adapter. Coordinates are local texture units, not map cells.
function drawCathedralMaterial(g,W,H,style,palette,roofKind,roofPalette){
 const ink='#51473d',trim=palette[4],m=W/2;
 const rect=(x,y,w,h,c)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(x,y,w,h)}};
 const line=(x,y,u,v,c=ink,b=.8)=>{g.strokeStyle=c;g.lineWidth=b;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
 let seed=(((W*73856093)^(H*19349663))>>>0)||17;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 function masonry(colors,step=5){rect(0,0,W,H,colors[0]);for(let y=0;y<H;y+=step){for(let x=-rand()*step*2;x<W;){const n=step*(1.15+rand()*1.7);rect(x,y,n-.48,step-.42,colors[1+Math.floor(rand()*(colors.length-1))]);x+=n}}}
 function band(y,h=2.6){if(y<0||y+h>H)return;rect(0,y,W,h,trim);line(0,y+h,W,y+h,palette[0],.9)}
 function path(x,b,w,h){const r=w/2,t=b-h;g.beginPath();g.moveTo(x-r,b);g.lineTo(x-r,t+r*.86);g.quadraticCurveTo(x-r,t+r*.31,x,t);g.quadraticCurveTo(x+r,t+r*.31,x+r,t+r*.86);g.lineTo(x+r,b);g.closePath()}
 function arch(x,b,w,h,door=false){
  w=Math.min(w,2*Math.min(x-2,W-x-2));h=Math.min(h,b-2);if(w<5||h<5)return;
  path(x,b,w,h);g.fillStyle=palette[0];g.fill();g.strokeStyle=ink;g.lineWidth=.85;g.stroke();
  path(x,b-.9,w*.84,h-1.6);g.fillStyle=trim;g.fill();
  path(x,b-1.5,w*.66,h-3.1);g.fillStyle=door?'#654633':'#313b40';g.fill();
  g.save();g.clip();const t=b-h;
  if(door){for(let f of [-.25,0,.25])line(x+w*f,b-h,x+w*f,b,'#3f2a22',.85);line(x-w/2,b-h*.29,x+w/2,b-h*.29,'#9b7955',1.2)}
  else{rect(x-w*.25,t+3,w*.16,h,'#53636a');rect(x+w*.07,t+3,w*.13,h,'#50606b');line(x,b,x,t+w*.28,trim,1.05);line(x-w*.31,b-h*.32,x+w*.31,b-h*.32,'#a69b83',.72);line(x-w*.31,b-h*.57,x+w*.31,b-h*.57,'#a69b83',.72);
   const cy=t+w*.38,r=w*.12;g.beginPath();g.arc(x,cy,r,0,Math.PI*2);g.strokeStyle=trim;g.lineWidth=.9;g.stroke();line(x-w*.25,cy,x,cy+r,trim,.7);line(x+w*.25,cy,x,cy+r,trim,.7)}
  g.restore();rect(x-w*.53,b,w*1.06,1.5,trim);line(x-w*.53,b+1.5,x+w*.53,b+1.5,palette[0]);
 }
 function rose(x,y,r){r=Math.min(r,x-3,W-x-3,y-3,H-y-3);if(r<4)return;
  const disk=(u,v,r,c)=>{g.beginPath();g.arc(u,v,r,0,Math.PI*2);g.fillStyle=c;g.fill();g.strokeStyle=ink;g.lineWidth=.7;g.stroke()};
  disk(x,y,r+1.5,palette[0]);disk(x,y,r,trim);disk(x,y,r*.84,'#39444a');
  for(let i=0;i<12;i++){let a=i*Math.PI/6,u=Math.cos(a),v=Math.sin(a);line(x,y,x+u*r*.83,y+v*r*.83,trim,.85);disk(x+u*r*.57,y+v*r*.57,r*.115,i%2?'#62777c':'#754e4b');}disk(x,y,r*.19,trim);
 }
 if(style==='catRidge'){rect(0,0,W,H,roofPalette[1][2]);return;}
 if(style==='catDeck'){rect(0,0,W,H,palette[0]);for(let y=0;y<H;y+=7)for(let x=-(Math.floor(y/7)%2)*4;x<W;x+=8){rect(x+.3,y+.3,7.4,6.4,palette[1+Math.floor(rand()*2)]);}rect(0,0,W,H,'#332d2640');return;}
 if(style.startsWith('catSpire')){const colors=roofPalette[style.endsWith('1')?1:0];rect(0,0,W,H,colors[0]);for(let x=0;x<W;x+=6){line(x,0,x,H,colors[1],1.2);line(x+1.2,0,x+1.2,H,colors[0],.9)}for(let y=0;y<H;y+=9)line(0,y,W,y,colors[1],.6);return;}
 if(style.startsWith('catRoof')){
  const colors=roofPalette[style.endsWith('1')?1:0];
  if(roofKind==='copper'){rect(0,0,W,H,colors[1]);for(let x=0;x<W;x+=13){rect(x+1,0,11,H,colors[1+Math.floor(rand()*(colors.length-1))]);line(x,0,x,H,colors[0],1.2);line(x+1.3,0,x+1.3,H,colors[2],.7);for(let y=(x%26?9:0);y<H;y+=30)line(x,y,x+13,y,colors[0],.65);}}
  else if(roofKind==='tile'){rect(0,0,W,H,colors[0]);for(let y=0;y<H;y+=5){for(let x=-(Math.floor(y/5)%2)*2.5;x<W;x+=5){rect(x+.3,y+.3,4.4,4.4,colors[1+Math.floor(rand()*(colors.length-1))]);line(x+1.2,y+.5,x+1.2,y+4.4,colors[2],.6);line(x,y+4.7,x+5,y+4.7,colors[0],.55)}}}
  else masonry(colors,3.8);
  line(0,1,W,1,colors[2],1.2);line(0,H-.7,W,H-.7,colors[0],1.2);return;
 }
 if(palette===CATHEDRAL_STONE.brick){rect(0,0,W,H,'#a78d72');for(let y=0;y<H;y+=2.8){const row=Math.round(y/2.8);for(let x=-(row%2)*4.5;x<W;x+=9){rect(x+.32,y+.24,8.35,2.24,palette[[1,2,3,5][Math.floor(rand()*4)]]);}if(style.startsWith('catRoman')&&row%13===12)rect(0,y,W,2.4,trim);}}else masonry(palette,4.6);
 if(style==='catBlank')return;
 // V10.12.4 — monastic surfaces; all stone trim shares the selected palette.
 if(style.startsWith('catMonastic')){
  if(style==='catMonasticLawn'||style==='catMonasticBed'||style==='catMonasticHerbs'||style==='catMonasticGravel'||style==='catMonasticWater'){
   const colors={catMonasticLawn:['#84906a','#8e996d','#7e8b63','#a0a478'],catMonasticBed:['#72654c','#877356','#978060','#66583f'],catMonasticHerbs:['#586b43','#798650','#9b9f62','#687e49'],catMonasticGravel:['#b8ab8e','#cdc0a3','#a99e82','#d6c9aa'],catMonasticWater:['#708e88','#849e96','#9ab0a5','#607e7a']}[style];
   rect(0,0,W,H,colors[0]);for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2)if(rand()>.36)rect(x,y,1.8,1.8,colors[1+Math.floor(rand()*3)]);return;
  }
  const n=Math.max(1,Math.round(W/(style==='catMonasticGuest'?30:42))),step=W/n;
  for(let i=0;i<n;i++){let x=step*(i+.5);
   if(style==='catMonasticClerestory'){arch(x,H*.35,step*.46,H*.27);band(H*.39,1.7);}
   else if(style==='catMonasticRefectory'){arch(x,H*.74,step*.54,H*.60);band(H*.15,1.5);}
   else if(style==='catMonasticDormitory'){arch(x,H*.41,step*.48,H*.31);arch(x,H*.86,step*.35,H*.24);band(H*.52,2);}
   else if(style==='catMonasticChapter'){arch(x-step*.18,H*.86,step*.32,H*.70);arch(x+step*.18,H*.86,step*.32,H*.70);}
   else if(style==='catMonasticLibrary'){arch(x,H*.42,step*.5,H*.33);rect(x-step*.19,H*.63,step*.38,H*.24,trim);rect(x-step*.15,H*.65,step*.30,H*.20,'#404a48');line(x,H*.65,x,H*.85,trim,1);band(H*.50,2);}
   else if(style==='catMonasticGuest'){arch(x,H*.42,step*.54,H*.32);rect(x-step*.21,H*.66,step*.42,H*.22,trim);rect(x-step*.16,H*.68,step*.32,H*.18,'#3f4947');line(x,H*.68,x,H*.86,trim,1);band(H*.49,2);}
  }band(0,1.8);return;
 }
 if(style==='catGalleryInterior'){rect(0,0,W,H,'#665f54');for(let y=0;y<H;y+=5)for(let x=-(Math.floor(y/5)%2)*4;x<W;x+=8){rect(x+.3,y+.3,7.4,4.4,['#797367','#888073','#726c61'][Math.floor(rand()*3)]);}return;}
 // Door leaf on the actual portal geometry; no arch or window baked into this material.
 if(style==='catDoorLeaf'){rect(0,0,W,H,'#654633');for(let x=0;x<W;x+=Math.max(3,W/5)){rect(x+.4,0,Math.max(2,W/5-.65),H,'#79543a');line(x,0,x,H,'#382a22',.85);}for(const y of [H*.48,H*.82]){rect(0,y,W,1.6,'#40352c');for(const x of [W*.2,W*.8])rect(x,y+.35,1,1,'#a39069');}line(m,0,m,H,'#30241b',1.25);return;}
 if(style==='catParishRear'){arch(m,H*.67,W*.43,H*.48);return;}
 if(style==='catParishTowerWindow'){arch(m,H*.76,W*.36,H*.61);return;}
 if(style.startsWith('catRoman')){
  // Round-headed openings, distinct from the existing Gothic material family.
  const round=(x,b,w,h,door=false)=>{w=Math.min(w,2*Math.min(x-2,W-x-2));h=Math.min(h,b-2);if(w<4||h<w/2+1)return;const p=(a,bb,ww,hh)=>{const r=ww/2,cy=bb-hh+r;g.beginPath();g.moveTo(a-r,bb);g.lineTo(a-r,cy);g.arc(a,cy,r,Math.PI,0);g.lineTo(a+r,bb);g.closePath();};p(x,b,w,h);g.fillStyle=trim;g.fill();g.strokeStyle=palette[0];g.lineWidth=.8;g.stroke();p(x,b-1,w*.68,h-2);g.fillStyle=door?'#674735':'#3e4240';g.fill();if(!door&&w>10)line(x,b-2,x,b-h+4,trim,.9);if(door)line(x,b-2,x,b-h+5,'#352a22',1);};
  const bays=(step,fn)=>{const n=Math.max(1,Math.round(W/step));for(let i=0;i<n;i++)fn(W*(i+.5)/n,W/n);};
  // Lombard frieze: small shallow blind arches beneath the cornice, not extra windows.
  const lombard=(y=2)=>{if(H<12||W<8)return;const n=Math.max(1,Math.round(W/9)),d=W/n;for(let i=0;i<n;i++){const x=d*(i+.5),r=Math.min(d*.42,4);g.beginPath();g.moveTo(x-r,y+6);g.lineTo(x-r,y+3+r);g.arc(x,y+3+r,r,Math.PI,0);g.lineTo(x+r,y+6);g.strokeStyle=palette[0];g.lineWidth=2.3;g.stroke();g.strokeStyle=trim;g.lineWidth=1.35;g.stroke();}band(y,1.3);};
  if(style==='catRomanTrim'){rect(0,0,W,H,trim);line(0,H-1,W,H-1,palette[0],.9);return;}
  if(style==='catRomanPier'){rect(0,0,W,H,trim);for(let y=4;y<H;y+=7)line(0,y,W,y,palette[0],.65);line(0,0,0,H,palette[0],1);return;}
  if(style==='catRomanFront'){round(m,H-3,Math.min(W*.48,34),H*.48,true);round(m,H*.41,Math.min(W*.22,18),H*.27);for(const x of [W*.12,W*.88])round(x,H*.68,Math.min(11,W*.14),H*.27);band(H*.49,2.4);lombard();}
  else if(style==='catRomanApse'){bays(24,(x,d)=>round(x,H*.48,Math.min(d*.55,14),H*.34));lombard(0);band(H*.53,2);}
  else if(style==='catRomanGable')round(m,H*.85,Math.min(13,W*.22),H*.56);
  else if(style==='catRomanClerestory'){bays(42,(x,d)=>round(x,H-3,Math.min(d*.48,15),H-9));lombard(0);}
  else if(style==='catRomanBelfry'){bays(17,(x,d)=>{round(x,H-3,d*.75,H*.62);rect(x-d/2+1,3,1.4,H-6,trim);});lombard(0);band(H-2,2);}
  else {bays(42,(x,d)=>{round(x,H*.77,Math.min(d*.48,20),Math.min(H*.56,style==='catRomanHigh'?36:25));if(style==='catRomanHigh'){rect(x-d/2+1,2,2,H-4,trim);round(x,H*.28,Math.min(13,d*.3),H*.19);}});lombard(0);band(H-3,2);}
  return;
 }
 if(style==='catMilitaryDoor'){rect(0,0,W,H,'#604633');line(W*.45,0,W*.45,H,'#352b23',.7);return;}
 if(style==='catMilitaryStone'){band(0,2);return;}
 if(style==='catMilitaryCorbel'){line(0,0,W,0,trim,1);line(0,H-.5,W,H-.5,palette[0],1.2);return;}
 if(style.startsWith('catMilitaryKeep')){const a=style.endsWith('Front')?[.36,.77]:style.endsWith('Side')?[.26,.72]:[.22,.5,.78];for(const u of a)for(const f of [.28,.52,.78]){const x=W*u,b=H*f;rect(x-2,b-12,4,12,trim);rect(x-1,b-11,2,10,'#343734');}band(0,3);return;}
 if(style==='catMilitarySlit'){const n=Math.max(1,Math.round(W/24));if(W>=5)for(let i=0;i<n;i++){const x=W*(i+.5)/n;for(const f of [.37,.73]){const b=H*f,h=Math.min(11,H*.19);rect(x-1.6,b-h,3.2,h,trim);rect(x-.85,b-h+.6,1.7,h-1,'#383835');}}return;}

 if(style.startsWith('catCivil')){
  const bays=(step,fn)=>{const n=Math.max(1,Math.round(W/step));for(let i=0;i<n;i++)fn(W*(i+.5)/n,W/n);};
  const slit=(x,b,w,h)=>{rect(x-w/2,b-h,w,h,'#353938');rect(x-w/2-1,b,w+2,1.3,trim);};
  const mullion=(x,b,w,h)=>{w=Math.min(w,2*Math.min(x-2,W-x-2));if(w<5||h<5)return;rect(x-w/2,b-h,w,h,trim);rect(x-w*.39,b-h+1.4,w*.78,h-3,'#354148');rect(x-.65,b-h+1,1.3,h-2,trim);rect(x-w*.4,b-h*.53,w*.8,1.3,trim);rect(x-w*.57,b,w*1.14,1.7,trim);};
  if(style==='catCivilPaving'){masonry(['#9a9585','#c6bdab','#bcb4a0','#b6ad98','#d0c8b7'],5);return;}
  if(style==='catCivilReveal'){rect(0,0,W,H,'#797064');return;}
  if(style==='catCivilCornice'){rect(0,0,W,H,palette[2]);line(0,.5,W,.5,trim,1);line(0,H-.5,W,H-.5,palette[0],1);return;}
  if(style==='catCivilFort'||style==='catCivilTower'||style==='catCivilSienaTower'){
   bays(32,(x,d)=>{for(const f of [.27,.53,.80])slit(x,H*f,Math.min(3,d*.14),Math.min(13,H*.14));if(style==='catCivilTower'&&H>70)arch(x,H*.18,Math.min(d*.45,12),Math.min(16,H*.13));});band(0,3);return;}
  if(style==='catCivilAvignonLogis'){
   bays(38,(x,d)=>{arch(x,H*.39,Math.min(18,d*.58),H*.25);arch(x,H*.79,d*.62,H*.32);for(const dx of [-d*.12,d*.12])line(x+dx,H*.76,x+dx,H*.55,trim,1);});band(H*.44,2);band(H*.83,2);return;
  }
  if(style==='catCivilDormer'||style==='catCivilChapelFront'){
   const w=Math.min(W*.75,24),h=H*.75,b=H*.88;arch(m,b,w,h);
   line(m,b-1,m,b-h*.72,trim,1.2);
   for(const dx of [-w*.22,w*.22]){line(m+dx,b-h*.40,m+dx,b-h*.14,trim,.9);line(m+dx,b-h*.40,m,b-h*.65,trim,.9);}
   line(m-w*.40,b-h*.22,m+w*.40,b-h*.22,trim,1);band(H*.92,1.5);return;
  }
  if(style==='catCivilChapel'){bays(43,(x,d)=>arch(x,H*.72,d*.60,H*.59));band(H*.79,3);return;}
  if(style==='catCivilFlorence'||style==='catCivilSiena'){
   const sienna=style==='catCivilSiena';if(sienna){const top=H*.72;for(let y=top;y<H;y+=4.5)for(let x=-(Math.floor(y/4.5)%2)*4;x<W;x+=9){rect(x+.3,y,8.5,4.1,['#baa990','#d1c0a3','#c4b397'][Math.floor(rand()*3)]);}}bays(34,(x,d)=>{for(const f of [.32,.58]){arch(x,H*f,d*.72,H*.24);if(sienna){for(const dx of [-d*.12,d*.12])line(x+dx,H*f-3,x+dx,H*f-H*.16,trim,.9);}}if(sienna){const i=Math.round(x/d-.5);if(i%3===0)arch(x,H*.89,d*.54,H*.22);else if(i%3===1){slit(x-d*.14,H*.90,d*.11,H*.15);slit(x+d*.14,H*.90,d*.11,H*.15);}else arch(x,H*.92,d*.69,H*.19);}else slit(x,H*.85,Math.min(8,d*.2),H*.14);});band(H*.38,2);band(H*.64,2);band(0,3);return;}
  if(style==='catCivilBourges'||style==='catCivilOriel'){
   bays(style==='catCivilOriel'?20:29,(x,d)=>{const i=Math.round(x/d-.5);
    if(style==='catCivilOriel'){arch(x,H*.94,d*.85,H*.86);line(x,1,x,H*.91,trim,.9);return;}
    if(i%3===0){arch(x,H*.45,d*.70,H*.38);for(const dx of [-d*.12,d*.12])line(x+dx,H*.42,x+dx,H*.23,trim,1);}
    else if(i%3===1)mullion(x,H*.43,d*.62,H*.32);else {arch(x-d*.16,H*.43,d*.26,H*.30);arch(x+d*.16,H*.43,d*.26,H*.30);}
    mullion(x,H*.87,d*(i%2?.46:.60),H*.27);
   });band(H*.50,2);band(0,2);return;
  }
  if(style==='catCivilLogis'){bays(29,(x,d)=>{mullion(x,H*.43,d*.66,H*.32);mullion(x,H*.84,d*.56,H*.27);});band(H*.50,2);band(0,2);return;}
  if(style==='catCivilStair'){for(const f of [.32,.62,.86])slit(W/2,H*f,Math.min(5,W*.42),Math.min(12,H*.15));band(0,2);return;}
  if(style==='catCivilIvory'){masonry(['#9b9480','#e2dac6','#c9c0ae','#d3cbbb'],4);return;}
  if(style==='catCivilSienaCrown'){masonry(['#a19783','#ded4bf','#c5bca8','#d3cab8'],4);if(W>9&&H>12)arch(m,H-3,W*.65,H*.75);return;}
  if(style==='catCivilBelfry'){arch(m,H-4,W*.65,H*.75);band(0,2);return;}
  if(style==='catCivilGable'){mullion(m,H*.88,W*.42,H*.56);return;}
  return;
 }
 if(style.startsWith('catHall')){
  const bays=(step,fn)=>{const n=Math.max(1,Math.round(W/step));for(let i=0;i<n;i++)fn(W*(i+.5)/n,W/n);};
  if(style==='catHallCornice'){rect(0,0,W,H,trim);line(0,H-1,W,H-1,palette[0],1);return;}
  if(style==='catHallFacade'||style==='catHallSide'){band(H*.54,3);band(0,3);let i=0;bays(31,(x,d)=>{if(i%2===0){arch(x,H*.44,d*.68,H*.34);}else{const w=d*.66,h=H*.34,b=H*.44;path(x,b,w,h);g.fillStyle=palette[0];g.fill();path(x,b-1,w*.81,h-2);g.fillStyle=trim;g.fill();path(x,b-2,w*.57,h-4);g.fillStyle=palette[1];g.fill();const cy=b-h*.67;g.beginPath();g.arc(x,cy,Math.min(w*.10,2.4),0,Math.PI*2);g.fillStyle=trim;g.fill();rect(x-w*.1,cy+3,w*.2,h*.46,trim);rect(x-w*.19,b-4,w*.38,2,trim);}arch(x,H-4,d*(i%3===0?.73:.58),H*.36,true);i++;});}

  else if(style==='catHallPortal'){arch(m,H-4,W*.45,H*.35,true);for(const x of [W*.26,W*.74])arch(x,H*.45,W*.22,H*.31);band(H*.56,3);}
  else if(style==='catHallClock'){const r=Math.min(W*.26,H*.36);g.beginPath();g.arc(m,H*.48,r,0,Math.PI*2);g.fillStyle='#504c3d';g.fill();g.strokeStyle=trim;g.lineWidth=2;g.stroke();for(let j=0;j<12;j++){const a=j*Math.PI/6;line(m+Math.cos(a)*r*.77,H*.48+Math.sin(a)*r*.77,m+Math.cos(a)*r*.9,H*.48+Math.sin(a)*r*.9,trim,.8);}line(m,H*.48,m,H*.48-r*.62,trim,1.4);line(m,H*.48,m+r*.41,H*.48+r*.17,trim,1.4);}
  else if(style==='catHallBelfry'){bays(26,(x,d)=>arch(x,H-5,d*.71,H*.76));band(0,3);band(H-3,2);}
  else arch(m,H-4,W*.65,H*.68);
  return;
 }
 if(style.startsWith('catLaon')){
  const bays=(step,fn)=>{const n=Math.max(1,Math.round(W/step));for(let i=0;i<n;i++)fn(W*(i+.5)/n,W/n);};
  if(style==='catLaonFront'){rose(m,H*.38,Math.min(W*.15,H*.18));for(const x of [W*.2,W*.8])arch(x,H*.49,Math.min(W*.13,18),H*.27);band(H*.55,3);bays(17,(x,d)=>arch(x,H*.62,d*.62,H*.105));}
  else if(style==='catLaonPortal'){arch(m,H-2,W*.83,H*.94,true);}
  else if(style==='catLaonEnd'){if(W>40&&H>60){rose(m,H*.27,Math.min(W*.24,H*.18));for(const x of [W*.24,W*.5,W*.76])arch(x,H*.85,W*.18,H*.39);}else arch(m,H-4,W*.65,H*.72);}
  else if(style==='catLaonGable'){rose(m,H*.64,Math.min(W*.12,H*.19));}
  else if(style==='catLaonClerestory'){bays(48,(x,d)=>{arch(x,H*.27,d*.54,H*.22);});band(H*.30,2);band(0,2);}
  else if(style==='catLaonNave'){bays(48,(x,d)=>{arch(x,H*.37,d*.56,H*.30);arch(x-d*.16,H*.73,d*.27,H*.23);arch(x+d*.16,H*.73,d*.27,H*.23);});band(H*.43,3);band(H*.77,2);}
  else if(style==='catLaonAisle'){bays(48,(x,d)=>arch(x,H-5,d*.48,H*.65));band(0,2);}
  else if(style==='catLaonTower'){bays(22,(x,d)=>{arch(x,H*.40,d*.68,H*.28);arch(x,H*.82,d*.62,H*.25);});band(H*.48,3);band(0,3);}
  else if(style==='catLaonBelfry'){bays(18,(x,d)=>{arch(x,H*.89,d*.76,H*.81);rect(x-d/2+1,2,1.2,H-4,trim);});band(0,2);band(H-2,2);}
  else if(style==='catLaonCrown'){band(0,2);}
  return;
 }

 if(style==='catReimsVoussoir'){rect(0,0,W,H,palette[2]);line(0,.7,W,.7,trim,1);line(0,H-.6,W,H-.6,palette[0],.9);line(W-.5,1,W-.5,H-1,palette[0],.6);return;}
 if(style==='catReimsCoping'){rect(0,0,W,H,palette[2]);line(0,.5,W,.5,trim,1);line(0,H-.5,W,H-.5,palette[0],1);return;}
 if(style==='catReimsChapel'){band(0,2);arch(m,H-7,Math.min(W*.75,20),H*.72);band(H-4,2);return;}
 if(style==='catReimsDeepPortal'){
  const w=W*.72,b=H-2,h=H*.88;arch(m,b,w,h,true);
  for(const f of [.97,.88,.79]){path(m,b-.4,w*f,h-(1-f)*9);g.strokeStyle=f===.88?palette[0]:trim;g.lineWidth=.85;g.stroke();}
  for(const x of [W*.10,W*.90]){rect(x-1,H*.36,2,H*.60,trim);rect(x-2,H*.33,4,3,palette[0]);}return;
 }
 if(style==='catReimsGallery'||style==='catReimsRail'){
  band(0,2);band(H-2,2);let n=Math.max(1,Math.round(W/(style==='catReimsRail'?7:9)));
  for(let i=0;i<n;i++){let x=W*(i+.5)/n;arch(x,H-3,Math.min(W/n*.76,7),H-5);if(style==='catReimsGallery'&&H>=14){rect(x-.7,H*.53,1.4,H*.27,trim);rect(x-1,H*.47,2,2,trim);}}return;
 }
 if(style==='catReimsTowerRich'||style==='catReimsBelfryRich'){
  const upper=style==='catReimsBelfryRich';band(0,3);band(H-4,3);
  for(const x of [W*.29,W*.71]){
   let w=Math.min(W*.29,19),b=H-9,h=H*(upper?.80:.72);arch(x,b,w,h);
   if(upper){g.save();path(x,b-1.6,w*.64,h-3);g.clip();for(let y=b-h*.65;y<b-2;y+=4)line(x-w*.32,y,x+w*.32,y,'#80766a',.9);g.restore();}
   for(const i of [-1,1]){let u=x+i*w*.58;rect(u-.6,b-h*.73,1.2,h*.73,trim);rect(u-1.2,b-h*.73-2,2.4,2,palette[0]);}
  }
  for(const x of [3,W-3]){rect(x-.8,4,1.6,H-8,trim);line(x+1.1,4,x+1.1,H-4,palette[0],.6);}return;
 }
 if(style==='catReimsWestRich'){
  band(H-3,2);band(1,2);for(const x of [W*.12,W*.88]){arch(x,H*.43,9,H*.24);rect(x-1,H*.45,2,H*.07,trim);}return;
 }
 if(style==='catReimsRosePanel'){band(0,2);band(H-2,2);rose(m,H*.49,Math.min(W*.39,H*.43));return;}
 if(style==='catReimsNiche'){
  for(let y=4;y+18<H;y+=22){arch(m,y+17,Math.min(W-2,7),16);rect(m-.8,y+9,1.6,6,trim);rect(m-1.1,y+7,2.2,2.2,trim);}return;
 }
 if(style==='catReimsHigh'){
  band(0,2.4);band(H-3,2.4);arch(m,H-6,Math.min(W*.58,32),H-11);
  for(const x of [3,W-6]){rect(x,2,3,H-5,trim);line(x+3,2,x+3,H-3,palette[0],.6);}return;
 }
 if(style==='catReimsLow'){
  band(1,2.5);band(H-6,2.5);arch(m,H*.76,Math.min(W*.52,28),H*.61);return;
 }
 if(style==='catReimsWest'){
  band(H*.46,3);band(H*.53,2);arch(m,H-5,Math.min(W*.60,44),H*.37,true);
  rose(m,H*.27,Math.min(W*.31,H*.19));for(const x of [W*.12,W*.88])arch(x,H*.46,8,H*.17);return;
 }
 if(style==='catReimsPortal'){arch(m,H-5,Math.min(W*.62,44),H*.46,true);arch(m,H*.39,Math.min(W*.50,30),H*.30);band(H*.44,3);return;}
 if(style==='catReimsTower'){band(0,3);band(H-4,2);for(const x of [W*.28,W*.72])arch(x,H-8,Math.min(W*.29,19),H*.76);return;}
 if(style==='catReimsBelfry'){band(0,4);band(H-5,3);for(const x of [W*.29,W*.71])arch(x,H-10,Math.min(W*.27,16),H*.79);return;}
 if(style==='catGable'){arch(m,H-4,Math.min(W*.20,12),Math.min(H*.31,19));return;}
 if(style.startsWith('catTower')){
  // Four disjoint vertical tiers with independent window boxes and generous margins.
  for(const f of [.26,.50,.72])band(H*f,3);
  for(const [a,b] of [[.04,.23],[.30,.47],[.54,.69]])for(const k of [-1,1])arch(m+k*W*.18,H*b,Math.min(W*.26,19),(b-a)*H*.88);
  arch(m,H-5,Math.min(W*.44,30),H*.21,style==='catTower');
  for(const x of [3,W-6]){rect(x,0,3,H,trim);line(x+3,0,x+3,H,palette[0]);}return;
 }
 if(style==='catFront'){
  if(H<60){arch(m,H-3,Math.min(W*.56,26),H*.7,true);return;}
  band(H*.49,3);band(H*.56,2);arch(m,H-4,Math.min(W*.52,44),H*.37,true);
  rose(m,H*.27,Math.min(W*.25,H*.18));
  for(const x of [W*.16,W*.84])arch(x,H*.48,Math.min(W*.15,11),H*.21);
  for(const x of [2,W-6]){rect(x,0,4,H,trim);line(x+4,0,x+4,H,palette[0]);}return;
 }
 if(style==='catClerestory'||style==='catTransept'){
  const base=H-4, height=style==='catTransept'?Math.min(49,H*.36):H-8;
  arch(m,style==='catTransept'?H*.34:base,Math.min(W*.66,27),height);
  band(1,2);if(style==='catTransept'){band(H*.38,3);arch(m,H-4,Math.min(W*.52,22),H*.39);}return;
 }
 if(style==='catAisle'||style==='catChapel'){band(1,2.4);arch(m,H*.82,Math.min(W*.65,24),H*.62);band(H-4,2);}
}


// Terres Libres — second cathedral model. Units: 160 = 25 m.
// Independent of terrain, save system, UI and simulation. Renderer supplies face/material/box.
const CATHEDRAL_MODELS=Object.freeze(['legacy','reims']);
function cathedralModel(s={}){return s.model==='reims'?'reims':'legacy';}
function validCathedralModel(s){return (s.model===undefined||CATHEDRAL_MODELS.includes(s.model))&&(s.model!=='reims'||(s.type===0&&!(s.chapels||0)));}
function reimsBays(start,end){
 if(end<=start)return [];
 const n=Math.max(1,Math.round((end-start)/52)),d=(end-start)/n;
 return Array.from({length:n},(_,i)=>({a:start+i*d,b:start+(i+1)*d,center:start+(i+.5)*d}));
}
function buildReims(s,{face,material,box},roofShade){
 const C=80,half=48,outer=105,cross=-160*(s.n+1),north=cross-(s.extra?320:160),ap=north+80,front=-36;
 const wall=146,ridge=218,aisle=65,upper=94,arm=210,side=!!s.side;
 const stone=(w,h,kind='catBlank')=>material(w,h,kind);
 const cap='catStone';
 const px=p=>[p[0],-p[1],-p[0],p[1]][(s.dir||0)&3];
 function vertical(a,b,z0,z1,style='catBlank'){
  if(px(a)>=px(b)||z1<=z0)return;
  face([[...a,z0],[...b,z0],[...b,z1],[...a,z1]],stone(Math.hypot(b[0]-a[0],b[1]-a[1]),z1-z0,style));
 }
 function gable(a,b,p,z){if(px(a)<px(b))face([[...a,z],[...b,z],p],stone(Math.hypot(b[0]-a[0],b[1]-a[1]),p[2]-z,'catGable'));}
 function roof(p,w,h,uv){face(p,material(w,h,'catRoof'+roofShade(p,s.dir||0)),0,uv);}
 function naveRoof(a,b){if(b<=a)return;for(const i of [-1,1]){const e=C+i*half;roof([[e,b,wall],[e,a,wall],[C,a,ridge],[C,b,ridge]],b-a,Math.hypot(half,ridge-wall));}}
 function crossArmRoof(i){const e=C+i*arm,x=C+i*half;for(const j of [-1,1]){const y=cross+j*half;roof([[e,y,wall],[x,y,wall],[x,cross,ridge],[e,cross,ridge]],arm-half,Math.hypot(half,ridge-wall));}}
 // Eight triangular panels meet at the valleys: no intersecting full-length roof planes.
 function crossingRoof(){const d=Math.hypot(half,ridge-wall);for(const i of [-1,1])for(const j of [-1,1]){
  const corner=[C+i*half,cross+j*half,wall],endN=[C,cross+j*half,ridge],endT=[C+i*half,cross,ridge],center=[C,cross,ridge];
  roof([corner,endN,center],half,d,[[0,1],[0,0],[1,0]]);
  roof([corner,endT,center],half,d,[[0,1],[0,0],[1,0]]);
 }}
 function pinnacle(x,y,r,z,h){for(let j=0;j<4;j++){const p=k=>[x+r*Math.cos((k+.5)*Math.PI/2),y+r*Math.sin((k+.5)*Math.PI/2),z];face([p(j),p(j+1),[x,y,z+h]],stone(r*Math.SQRT2,Math.hypot(r,h),'catBlank'));}}
 function pier(x,y,w,d,h){box(x-w/2,y-d/2,w,d,h,'catBlank',0,cap);}
 // The support is a masonry culée with a stepped foot and a sloping coping.
 // In the axial views the arch is necessarily seen end-on; do not fake a rotated camera.
 function flyer(i,y){
  const x=C+i*122, a=C+i*(half-1),b=x-i*5;
  for(const [w,d,z,h] of [[30,22,0,12],[25,19,12,30],[20,15,42,38],[15,12,80,33],[18,15,113,4],[12,10,117,13]])box(x-w/2,y-d/2,w,d,h,'catBlank',z,cap);
  pinnacle(x,y,8,130,17);
  // Two flatter flying arches. Upper band ends below the cornice, lower band meets the springing.
  for(const [inner,outerZ] of [[103,68],[135,101]]){
   const bottom=t=>inner+(outerZ-inner)*t+9*Math.sin(Math.PI*t);
   const point=(t,d,top)=>[a+(b-a)*t,y+d,bottom(t)+(top?9-2*t:0)];
   const N=16;
   for(let j=0;j<N;j++){const t=j/N,u=(j+1)/N;
    for(const d of [-4.6,4.6]){
     let p=[point(t,d,false),point(u,d,false),point(u,d,true),point(t,d,true)];
     if(px(p[0])>px(p[1]))p=[p[1],p[0],p[3],p[2]];
     if(px(p[0])<px(p[1]))face(p,stone(Math.hypot(p[1][0]-p[0][0],p[1][2]-p[0][2]),8,'catReimsVoussoir'));
    }
    face([point(t,-5.7,true),point(u,-5.7,true),point(u,5.7,true),point(t,5.7,true)],stone(6,11,'catReimsCoping'));
    face([point(t,-4.6,false),point(u,-4.6,false),point(u,4.6,false),point(t,4.6,false)],cap);
   }
   // Stone shoulder at the visible outer landing; separate from glazing.
   box(x-8,y-6,16,12,4,'catBlank',outerZ+5,cap);
  }
 }
 const intervals=side?[[ap,cross-half],[cross+half,front]]:[[ap,front]];
 for(const i of [-1,1]){
  const x=C+i*half,e=C+i*outer;
  const order=(x,a,b)=>i===1?[[x,b],[x,a]]:[[x,a],[x,b]];
  for(const [a,b] of intervals){if(b<=a)continue;const bays=reimsBays(a,b);
   for(const {a:u,b:v} of bays){
    // Same subdivision at both elevations; generous blind masonry strips at every boundary.
    vertical(...order(x,u,v),0,upper);vertical(...order(x,u,v),upper,wall,'catReimsHigh');
    vertical(...order(e,u,v),0,aisle,'catReimsLow');
   }
   for(const bay of bays.slice(1))flyer(i,bay.a);
   roof([[e,b,aisle],[e,a,aisle],[x,a,upper],[x,b,upper]],b-a,Math.hypot(outer-half,upper-aisle));
   if(b===front){const L=Math.min(e,x),R=Math.max(e,x);vertical([L,b],[R,b],0,aisle,'catReimsLow');face([[L,b,aisle],[R,b,aisle],[x,b,upper]],stone(R-L,upper-aisle));}
  }
 }
 // Continuous ambulatory ring and five independent radial chapels.
 // All outer vertices remain within the original footprint (maximum radius 126).
 const arc=(r,j,n)=>[C+r*Math.cos(-Math.PI*j/n),ap+r*Math.sin(-Math.PI*j/n)];
 const N=30,ring=88,ringZ=74;
 for(let j=0;j<N;j++){
  const a=arc(half,j,N),b=arc(half,j+1,N),c=arc(ring,j,N),d=arc(ring,j+1,N);
  vertical(a,b,0,upper);vertical(a,b,upper,wall,j%3===1?'catReimsHigh':'catBlank');
  roof([[...c,ringZ],[...d,ringZ],[...b,upper],[...a,upper]],Math.hypot(d[0]-c[0],d[1]-c[1]),Math.hypot(ring-half,upper-ringZ));
  roof([[...a,wall],[...b,wall],[C,ap,ridge]],Math.hypot(b[0]-a[0],b[1]-a[1]),Math.hypot(half,ridge-wall));
 }
 // Short transition at the two shoulders, so the first chapel meets the continuous aisle.
 for(const i of [-1,1]){
  const x=C+i*half,r=C+i*ring,e=C+i*outer;
  face([[e,ap,aisle],[r,ap,ringZ],[x,ap,upper]],stone(outer-half,upper-aisle));
 }
 for(let k=0;k<5;k++){
  const j=k*6,profile=[105,113,124,126,124,113,105],edge=profile.map((r,l)=>arc(r,j+l,N));
  const inner=Array.from({length:7},(_,l)=>arc(ring,j+l,N));
  const peak=[...arc(99,j+3,N),99];
  for(let l=0;l<6;l++){
   const a=edge[l],b=edge[l+1],c=inner[l],d=inner[l+1];
   vertical(a,b,0,aisle,l===2||l===3?'catReimsChapel':'catBlank');
   roof([[...a,aisle],[...b,aisle],peak],Math.hypot(b[0]-a[0],b[1]-a[1]),42);
   roof([[...c,ringZ],[...d,ringZ],peak],Math.hypot(d[0]-c[0],d[1]-c[1]),25);
  }
  for(const l of [0,6])roof([[...inner[l],ringZ],[...edge[l],aisle],peak],26,34);
  // Corner shafts, lower than the eaves; no lateral chapels on the nave.
  for(const l of [1,5]){const [x,y]=edge[l];pier(x,y,7,7,aisle+2);pinnacle(x,y,5,aisle+2,9);}
  if(k>0){const [x,y]=edge[0];pier(x,y,10,10,aisle+9);pinnacle(x,y,6,aisle+9,12);}
 }
 if(side){
  naveRoof(ap,cross-half);naveRoof(cross+half,front);crossingRoof();
  for(const i of [-1,1]){crossArmRoof(i);const b=C+i*arm,a=C+i*half,L=Math.min(a,b),R=Math.max(a,b);
   for(const {a:u,b:v} of reimsBays(L,R)){vertical([u,cross+half],[v,cross+half],0,wall,'catTransept');vertical([v,cross-half],[u,cross-half],0,wall,'catTransept');}
   const p=i===1?[[b,cross+half],[b,cross-half]]:[[b,cross-half],[b,cross+half]];
   vertical(...p,0,wall,'catFront');gable(...p,[b,cross,ridge],wall);
   for(const y of [cross-half-8,cross+half+8]){pier(b-i*8,y,16,14,wall);pinnacle(b-i*8,y,10,wall,18);}
  }
 }else naveRoof(ap,front);
 // Westwork: three projecting portal porches, recessed rose level and gallery of kings.
 box(C-half,front,2*half,76,wall,['catReimsWestRich','catBlank','catBlank','catBlank'],0,cap);
 for(const i of [-1,1]){const e=C+i*half;roof([[e,40,wall],[e,front,wall],[C,front,ridge],[C,40,ridge]],76,Math.hypot(half,ridge-wall));}
 gable([C-half,40],[C+half,40],[C,40,ridge],wall);
 function porch(x,w,y,h){
  // Forward-facing nested arch drawn on the projecting central block; real pilasters and gable above.
  box(x-w/2,y,w,12,h,['catReimsDeepPortal','catBlank','catBlank','catBlank'],0,cap);
  for(const i of [-1,1]){const u=x+i*(w/2-3);box(u-3,y-1,6,16,h+3,'catBlank',0,cap);pinnacle(u,y+13,5,h+3,10);}
  const a=[x-w/2,y+12],b=[x+w/2,y+12],top=[x,y+12,h+19];
  gable(a,b,top,h);gable(b,a,[x,y,h+19],h);
  roof([[x-w/2,y,h],[x-w/2,y+12,h],top,[x,y,h+19]],12,Math.hypot(w/2,19));
  roof([[x+w/2,y,h],[x+w/2,y+12,h],top,[x,y,h+19]],12,Math.hypot(w/2,19));
 }
 porch(C,58,39,57);
 box(C-28,40,56,4,50,['catReimsRosePanel','catBlank','catBlank','catBlank'],72,cap);
 box(C-35,40,70,6,16,['catReimsGallery','catBlank','catBlank','catBlank'],126,cap);
 for(const i of [-1,1]){let x=C+i*37;box(x-3,39,6,9,47,'catBlank',82,cap);pinnacle(x,44,5,129,12);}
 for(let j=0;j<2;j++){
  const x=C+(j?72:-72),y=1;
  box(x-35,y-37,70,74,134,['catReimsPortal','catReimsLow','catBlank','catReimsLow'],0,cap);
  porch(x,44,38,53);
  if(!((s.towers??3)&(1<<j))){for(const i of [-1,1]){const e=x+i*35;roof([[e,y+37,134],[e,y-37,134],[x,y-37,166],[x,y+37,166]],74,Math.hypot(35,32));}gable([x-35,y+37],[x+35,y+37],[x,y+37,166],134);gable([x+35,y-37],[x-35,y-37],[x,y-37,166],134);continue;}
  box(x-33,y-35,66,70,5,'catBlank',134,cap);
  box(x-31,y-33,62,66,60,'catReimsTowerRich',139,cap);
  box(x-33,y-35,66,70,4,'catBlank',199,cap);
  box(x-32,y-34,64,68,16,'catReimsGallery',203,cap);
  box(x-30,y-32,60,64,4,'catBlank',219,cap);
  box(x-27,y-29,54,58,99,'catReimsBelfryRich',223,stone(54,58,'catDeck'));
  // Stepped corner shafts and pinnacles, clear of the paired louvred bays.
  for(const a of [-1,1])for(const b of [-1,1]){
   const u=x+a*27,v=y+b*29;
   box(u-4.5,v-4.5,9,9,60,'catReimsNiche',139,cap);pinnacle(u,v,6,199,12);
   box(u-4,v-4,8,8,94,'catReimsNiche',223,cap);box(u-5,v-5,10,10,4,'catBlank',317,cap);pinnacle(u,v,7,321,24);
  }
  // Openwork effect on the parapet surface, separated from the deck.
  for(const i of [-1,1]){box(x-27,y+i*28-2,54,4,11,'catReimsRail',322,cap);box(x+i*26-2,y-29,4,58,11,'catReimsRail',322,cap);}
 }
}

// Terres Libres V10.12.4 — civil monuments. Pure geometry; 160 units = 25 m.
const CIVIL_MONUMENTS=Object.freeze({
 7:Object.freeze({id:'fortified-palace',name:'Palais fortifié · Avignon',stone:'limestone',roof:'tile',rects:Object.freeze([[-225,-545,385,65]])}),
 8:Object.freeze({id:'communal-palace',name:'Palais communal · Florence',stone:'sandstone',roof:'tile',rects:Object.freeze([[-65,-225,225,65]])}),
 9:Object.freeze({id:'government-palace',name:'Palais du gouvernement · Sienne',stone:'brick',roof:'tile',rects:Object.freeze([[-225,-225,225,65]])}),
 10:Object.freeze({id:'urban-mansion',name:'Hôtel particulier · Bourges',stone:'pale',roof:'slate',rects:Object.freeze([[-65,-225,225,65]])})
});
function buildCivilMonument(s,{face,material,box},roofShade){
 const dir=s.dir||0,px=p=>[p[0],-p[1],-p[0],p[1]][dir],cap='catStone';
 const roof=(p,w,h)=>face(p,material(w,h,'catRoof'+roofShade(p,dir)));
 const wall=(a,b,z,Z,style='catBlank')=>{if(px(a)<px(b))face([[...a,z],[...b,z],[...b,Z],[...a,Z]],material(Math.hypot(b[0]-a[0],b[1]-a[1]),Z-z,style));};
 function gable(a,b,p,z){if(px(a)<px(b))face([[...a,z],[...b,z],p],material(Math.hypot(b[0]-a[0],b[1]-a[1]),p[2]-z,'catCivilGable'));}
 function pitched(x,y,w,d,h,r,along){
  if(along){for(const i of [0,1]){const e=x+i*w;roof([[e,y+d,h],[e,y,h],[x+w/2,y,r],[x+w/2,y+d,r]],d,Math.hypot(w/2,r-h));}gable([x,y+d],[x+w,y+d],[x+w/2,y+d,r],h);gable([x+w,y],[x,y],[x+w/2,y,r],h);}
  else{for(const i of [0,1]){const e=y+i*d;roof([[x,e,h],[x+w,e,h],[x+w,y+d/2,r],[x,y+d/2,r]],w,Math.hypot(d/2,r-h));}gable([x+w,y+d],[x+w,y],[x+w,y+d/2,r],h);gable([x,y],[x,y+d],[x,y+d/2,r],h);}
 }
 function hall(x,y,w,d,h,r,along,style='catCivilLogis'){box(x,y,w,d,h,style,0,cap);pitched(x,y,w,d,h,r,along);}
 function floor(x,y,w,d){face([[x,y,0.2],[x+w,y,0.2],[x+w,y+d,0.2],[x,y+d,0.2]],material(w,d,'catCivilPaving'));}
 function crown(x,y,w,d,z,{merlon=10,step=22,over=3,corbels=true,notched=false}={}){
  box(x-over,y-over,w+2*over,d+2*over,5,'catCivilCornice',z,material(w+2*over,d+2*over,'catDeck'));
  const X=x-over,Y=y-over,W=w+2*over,D=d+2*over;
  for(const yy of [Y,Y+D-3]){box(X,yy,W,3,5,'catBlank',z+5,cap);let n=Math.max(1,Math.floor(W/step));for(let i=0;i<n;i++){let c=X+W*(i+.5)/n;merlonBlock(c-merlon/2,yy,merlon,3,z+10,false,notched);}}
  for(const xx of [X,X+W-3]){box(xx,Y+3,3,D-6,5,'catBlank',z+5,cap);let n=Math.max(1,Math.floor(D/step));for(let i=0;i<n;i++){let c=Y+D*(i+.5)/n;merlonBlock(xx,c-merlon/2,3,merlon,z+10,true,notched);}}
  if(corbels){for(const yy of [Y,Y+D-3])for(let u=X+7;u<X+W-4;u+=13)box(u,yy,3,3,6,'catCivilCornice',z-6,cap);for(const xx of [X,X+W-3])for(let v=Y+7;v<Y+D-4;v+=13)box(xx,v,3,3,6,'catCivilCornice',z-6,cap);}
 }
 function merlonBlock(x,y,w,d,z,side,notched){
  if(!notched){box(x,y,w,d,8,'catBlank',z,cap);return;}
  box(x,y,w,d,4,'catBlank',z,cap);
  if(side){box(x,y,w,d*.34,5,'catBlank',z+4,cap);box(x,y+d*.66,w,d*.34,5,'catBlank',z+4,cap);}
  else{box(x,y,w*.34,d,5,'catBlank',z+4,cap);box(x+w*.66,y,w*.34,d,5,'catBlank',z+4,cap);}
 }
 // An open bell stage: corner piers, paired arch spandrels and a roof, no central solid shaft.
 function bellStage(x,y,w,d,z,h,style){
  const p=4;for(const X of [x,x+w-p])for(const Y of [y,y+d-p])box(X,Y,p,p,h,style,z,cap);
  for(const Y of [y,y+d-p]){box(x+w/2-1.6,Y,3.2,p,h,style,z,cap);}
  for(const X of [x,x+w-p]){box(X,y+d/2-1.6,p,3.2,h,style,z,cap);}
  for(const [a,b] of [[[x+p,y],[x+w/2-1.6,y]],[[x+w/2+1.6,y],[x+w-p,y]],[[x+w-p,y+d],[x+w/2+1.6,y+d]],[[x+w/2-1.6,y+d],[x+p,y+d]],[[x,y+d-p],[x,y+d/2+1.6]],[[x,y+d/2-1.6],[x,y+p]],[[x+w,y+p],[x+w,y+d/2-1.6]],[[x+w,y+d/2+1.6],[x+w,y+d-p]]]){
   if(px(a)>=px(b))continue;const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const P=(u,Z)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,Z];
   const A=u=>z+h*.58+h*.28*Math.sin(Math.PI*u);
   for(let j=0;j<8;j++){const u=j/8,v=(j+1)/8;face([P(u,A(u)),P(v,A(v)),P(v,z+h),P(u,z+h)],material(L/8,h*.42,style));}
  }
  box(x-1,y-1,w+2,d+2,3,style,z+h,cap);
 }
 function fort(x,y,w,d,h,style='catCivilFort',opts={}){box(x,y,w,d,h,style,0,material(w,d,'catDeck'));crown(x,y,w,d,h,opts);}
 // Through-passage: segmented arch at both ends, real reveals and a floor above.
 // No cuboid or face spans the opening below its curved lintel.
 function gate(x,y,w,d,spring,rise,upper,style='catCivilLogis'){const top=spring+rise+3,n=12;const a=u=>spring+rise*Math.sqrt(Math.max(0,1-(2*u/w)**2));
  for(let i=0;i<n;i++){const u=-w/2+w*i/n,v=-w/2+w*(i+1)/n,A=a(u),B=a(v);
   for(const Y of [y,y+d]){let p=[x+u,Y,A],q=[x+v,Y,B],r=[x+v,Y,top],t=[x+u,Y,top];if(px(p)>px(q))[p,q,r,t]=[q,p,t,r];if(px(p)<px(q))face([p,q,r,t],material(w/n,top-Math.min(A,B),'catCivilCornice'));}
   face([[x+u,y,A],[x+v,y,B],[x+v,y+d,B],[x+u,y+d,A]],material(w/n,d,'catCivilReveal'));
  }
  box(x-w/2,y,w,d,upper-top,style,top,cap);
  for(const u of [-w/2,w/2])box(x+u-2,y+d-1,4,3,spring,'catCivilCornice',0,cap);
 }
 function turret(x,y,r,z,H){const n=8,P=(i,R,Z)=>[x+R*Math.cos(Math.PI/8-i*2*Math.PI/n),y+R*Math.sin(Math.PI/8-i*2*Math.PI/n),Z];for(let i=0;i<n;i++){wall(P(i,r,0).slice(0,2),P(i+1,r,0).slice(0,2),0,z,'catCivilStair');roof([P(i,r+1,z),P(i+1,r+1,z),[x,y,H]],2*(r+1)*Math.sin(Math.PI/n),Math.hypot(r,H-z));}}
 function chimney(x,y,z){box(x,y,7,8,17,'catCivilCornice',z,cap);box(x-1,y-1,9,10,3,'catBlank',z+17,cap);}
 function arcade(x,y,w,d,h){const n=Math.floor(w/23),step=w/n;for(let i=0;i<n;i++){const l=x+i*step;box(l,y,4,d,h,'catBlank',0,cap);gate(l+(step+4)/2,y,step-4,d,h*.42,h*.32,h);}box(x+w-4,y,4,d,h,'catBlank',0,cap);}
 // A projecting, carved triangular stone front. Each slope is a solid ribbon,
 // with a front and return surfaces. No opaque face crosses the central opening.
 function carvedGable(x,y,z,w,rise,axis,sign){
  const P=(u,v,h)=>axis===0?[x+u,y+sign*v,h]:[x+sign*v,y+u,h];
  const block=(u,v,a,b,h,Z,style='catCivilCornice')=>axis===0?box(x+u,y+sign*v-(sign<0?b:0),a,b,h,style,Z,cap):box(x+sign*v-(sign<0?b:0),y+u,b,a,h,style,Z,cap);
  for(const side of [-1,1]){
   const A=side*w/2,B=0;
   const band=(u,v)=>[P(u,2,z+rise*(1-Math.abs(u)/(w/2))+v),P(u,0,z+rise*(1-Math.abs(u)/(w/2))+v)];
   const a=band(A,0),b=band(B,0),c=band(B,2.1),d=band(A,2.1);
   face([a[0],b[0],c[0],d[0]],material(Math.hypot(w/2,rise),2.1,'catCivilCornice'));
   face([d[0],c[0],c[1],d[1]],cap);face([a[0],b[0],b[1],a[1]],cap);
   for(const f of [.18,.43,.68]){const u=A*(1-f),Z=z+rise*f+1.6;block(u-1,1,2,2,2.6,Z,'catCivilIvory');}
   block(A-1.6,0,3.2,3,7,z-2,'catCivilCornice');
   block(A-1,0,2,2,3,z+5,'catCivilIvory');
  }
  block(-1.5,0,3,3,4,z+rise+1,'catCivilCornice');block(-.75,0,1.5,2,3,z+rise+5,'catCivilIvory');
 }
 // Dormer faces outward from a pitched roof. Back wall and roof slope are
 // embedded in the main roof; front has its own wall, gable and carved surround.
 function dormer(x,y,back,base,eave,ridge,w,sign){
  const l=y-w/2,r=y+w/2,X=Math.min(x,back),D=Math.abs(x-back);
  const styles=sign>0?['catBlank','catCivilDormer','catBlank','catBlank']:['catBlank','catBlank','catBlank','catCivilDormer'];
  box(X,l,D,w,eave-base,styles,base,cap);
  const backR=eave+Math.min(3,(ridge-eave)/3);
  for(const Y of [l,r])roof([[back,Y,eave],[x,Y,eave],[x,y,ridge],[back,y,backR]],D,Math.hypot(w/2,ridge-eave));
  const a=[x,sign>0?r:l],b=[x,sign>0?l:r];gable(a,b,[x,y,ridge],eave);
  carvedGable(x,y,eave,w,ridge-eave,1,sign);
  // Projecting stone sill at bottom of window; direction agrees with the gable.
  box(x-(sign<0?2:0),l-1,2,w+2,2,'catCivilCornice',base+2,cap);
 }
 if(s.type===7){
  // The old palace is a compact northern enclosure; the newer southern court is offset.
  floor(-190,-510,535,266);floor(-153,-244,493,263);
  // Northern keep and cloister wings. Stepped perimeter, not four identical bars.
  fort(-211,-530,112,150,152,'catCivilFort');
  hall(-190,-380,91,144,105,143,true,'catCivilAvignonLogis');
  fort(-99,-530,151,90,137,'catCivilFort');
  hall(52,-500,208,60,117,155,false,'catCivilAvignonLogis');
  fort(260,-515,98,128,145,'catCivilFort');
  hall(243,-387,97,145,111,149,true,'catCivilAvignonLogis');
  // Narrow cloister gallery on north court, overlooking the central chapel.
  arcade(-98,-321,336,13,32);
  // Major chapel forms the hinge between courts; eastern end and sacristy stepped.
  hall(-99,-306,342,80,155,201,false,'catCivilChapel');
  hall(243,-292,43,66,103,127,true,'catCivilChapel');
  hall(171,-226,72,41,76,100,false,'catCivilAvignonLogis');
  for(let x=-56.25;x<237;x+=42.75){
   box(x,-226,10,14,92,'catBlank',0,cap);box(x+1,-226,8,11,43,'catBlank',92,cap);box(x+2,-226,6,8,17,'catCivilCornice',135,cap);
  }
  // Southern palace: deep audience hall, stepped residential wing, offset entry block.
  hall(-173,-236,92,182,111,158,true,'catCivilAvignonLogis');
  fort(-211,-195,38,116,82,'catCivilFort');
  fort(286,-242,73,125,124,'catCivilFort');
  hall(262,-117,97,104,101,142,true,'catCivilAvignonLogis');
  // Real entry under the south wing, with a projecting twin-tower gatehouse.
  hall(-81,-60,127,83,100,132,false,'catCivilAvignonLogis');
  box(110,-41,152,64,96,'catCivilFort',0,cap);crown(110,-41,152,64,96);
  gate(78,-60,64,83,32,28,112,'catCivilFort');crown(46,-60,64,83,112,{merlon:9,step:18});
  for(const [x,y,w,d,h] of [[-218,-535,91,92,213],[278,-535,99,99,273],[-205,-68,74,114,169],[278,-46,96,98,205],[-211,-350,80,89,182],[291,-318,82,84,190],[32,-48,14,99,133],[110,-48,16,99,143]])fort(x,y,w,d,h,'catCivilTower',{merlon:w<20?5:12,step:w<20?10:25});
  // Short return wall connects the south-west wing without sealing the court.
  fort(-131,-54,50,45,75,'catCivilFort',{merlon:8,step:18});
 }else if(s.type===8){
  // Florence: a compact rusticated block and off-centre Arnolfo-like tower.
  floor(-60,-220,280,280);
  fort(-58,-218,80,276,116,'catCivilFlorence');fort(140,-218,78,276,116,'catCivilFlorence');fort(22,-218,118,76,116,'catCivilFlorence');
  box(22,-36,38,94,116,'catCivilFlorence',0,cap);box(100,-36,40,94,116,'catCivilFlorence',0,cap);gate(80,-36,40,94,21,19,116,'catCivilFlorence');crown(22,-36,118,94,116);
  // Main tower has a narrower shaft, machicolated bell stage and open belfry.
  box(-43,-14,40,47,19,'catCivilCornice',116,cap);box(-40,-11,34,41,158,'catCivilTower',135,cap);
  // Stepped projecting machicolation band, narrower than the former upper block.
  box(-42,-13,38,45,4,'catCivilCornice',289,cap);box(-45,-16,44,51,5,'catCivilCornice',293,cap);
  crown(-40,-11,34,41,298,{over:6,merlon:8,step:15,notched:true});
  const X=-35,Y=-5,W=24,D=29,Z=316;bellStage(X,Y,W,D,Z,29,'catCivilIvory');
  crown(X,Y,W,D,Z+32,{over:2,merlon:5,step:11,corbels:false,notched:true});
  // Lower tiled roofs are set back inside the crenellated parapets.
  pitched(29,-210,104,60,121,143,false);pitched(150,-208,58,139,121,140,true);
  // Courtyard paving remains exposed; one low fountain rather than a solid building.
  box(72,-105,18,18,4,'catCivilCornice',0,cap);box(76,-101,10,10,3,'catBlank',4,'#667d79');
 }else if(s.type===9){
  // Siena: brick civic wings, higher centre, slender lateral tower.
  floor(-215,-215,430,270);
  fort(-212,-210,104,235,91,'catCivilSiena');fort(109,-210,103,235,91,'catCivilSiena');
  fort(-108,-210,217,68,112,'catCivilSiena');
  box(-108,-55,85,110,122,'catCivilSiena',0,cap);box(23,-55,86,110,122,'catCivilSiena',0,cap);gate(0,-55,46,110,23,20,122,'catCivilSiena');crown(-108,-55,217,110,122);
  box(153,-39,30,51,255,'catCivilSienaTower',91,cap);
  box(151,-41,34,55,5,'catCivilIvory',346,cap);box(147,-45,42,63,7,'catCivilIvory',351,cap);
  for(const X of [148,187])for(const Y of [-44,15])box(X,Y,3,3,14,'catCivilIvory',337,cap);
  crown(151,-41,34,55,358,{over:4,merlon:7,step:15});
  bellStage(157,-31,22,35,376,25,'catCivilIvory');crown(157,-31,22,35,404,{over:2,merlon:5,step:12,corbels:false});
  pitched(-202,-200,84,214,96,128,true);pitched(119,-200,83,133,96,126,true);pitched(-98,-200,197,48,117,143,false);pitched(-98,-45,196,90,127,159,false);
  // Cappella di Piazza-inspired small stone loggia, no false upper doorway.
  for(const X of [145,188])for(const Y of [30,53])box(X,Y,5,5,23,'catBlank',0,cap);
  gate(169,30,38,5,10,7,23);box(145,30,48,28,4,'catCivilSienaCrown',23,material(48,28,'catCivilIvory'));
  for(const x of [145,188])box(x,53,5,5,23,'catCivilSienaCrown',0,cap);
 }else if(s.type===10){
  // Bourges: different roof heights and widths articulate four independent logis.
  floor(-60,-220,280,280);
  hall(-60,-217,85,137,79,115,true,'catCivilBourges');
  hall(-54,-80,79,137,73,103,true,'catCivilBourges');
  hall(145,-217,74,152,63,97,true,'catCivilLogis');
  hall(145,-65,68,122,69,104,true,'catCivilBourges');
  hall(25,-217,120,67,90,129,false,'catCivilBourges');
  box(25,-13,36,70,62,'catCivilBourges',0,cap);box(99,-13,46,70,62,'catCivilBourges',0,cap);gate(80,-13,38,70,18,16,62,'catCivilBourges');
  // One transverse chapel roof, intersected by a projecting ornamental gable.
  pitched(25,-13,120,70,62,98,false);
  box(63,38,34,22,12,'catCivilChapelFront',62,cap);pitched(63,38,34,22,74,100,true);
  carvedGable(80,60,74,34,26,0,1);
  arcade(27,-150,114,10,27);
  turret(26,-110,16,95,133);turret(145,-102,13,76,108);turret(37,34,11,77,104);
  for(const [x,y,z] of [[-30,-181,105],[-32,-47,95],[166,-170,81],[78,-187,124]])chimney(x,y,z);
  // Courtyard side dormers and quieter street-side dormers, with real roof cheeks.
  dormer(17,-178,-18,86,109,123,20,1);dormer(17,-125,-18,86,109,123,20,1);
  dormer(17,-47,-15,80,99,113,21,1);dormer(17,2,-15,80,99,113,17,1);
  dormer(-52,-151,-18,86,108,119,15,-1);dormer(-47,-23,-15,81,98,109,15,-1);
  dormer(151,-161,182,72,94,105,17,-1);dormer(151,-27,179,77,100,112,19,-1);
  dormer(207,-3,179,77,99,110,15,1);
  // Raised doorway surround and a carved ledge over the central passage.
  for(const x of [55,101]){box(x,57,4,4,39,'catCivilCornice',0,cap);box(x-1,57,6,5,3,'catCivilCornice',39,cap);box(x+1,58,2,2,7,'catCivilIvory',42,cap);}
  box(55,57,50,4,3,'catCivilCornice',40,cap);
  // Projecting oriel and stone tracery, supported by stepped consoles. No portal obstruction.
  box(73,57,14,4,3,'catCivilCornice',43,cap);box(70,57,20,7,3,'catCivilCornice',46,cap);
  box(70,57,20,7,12,'catCivilOriel',49,cap);box(69,56,22,8,2,'catCivilCornice',61,cap);
  for(const x of [32,122]){box(x,57,9,4,2,'catCivilCornice',33,cap);box(x+3,58,3,3,8,'catCivilIvory',35,cap);box(x+3.4,58.4,2.2,2.2,2.5,'catCivilIvory',43,cap);box(x,57,9,4,2,'catCivilCornice',46,cap);}
  // Carved string courses and projecting courtyard windows (not flat texture).
  for(const y of [-190,-139,-67,-12]){box(25,y-8,3,16,16,'catCivilDormer',43,cap);box(25,y-10,4,20,2,'catCivilCornice',41,cap);}
  for(const x of [40,120]){box(x-5,-150,10,3,27,'catCivilDormer',44,cap);box(x-7,-150,14,4,2,'catCivilCornice',42,cap);}
  for(const x of [27,50,105,139]){box(x,57,3,3,48,'catCivilCornice',3,cap);box(x-.5,57,4,4,3,'catCivilIvory',51,cap);}

 }
}

// Terres Libres V10.12.4 — fixed monument geometry, renderer units 160 = 25 m.
// This module is independent of DOM, terrain, economy, saves and canvas.
// Terres Libres V10.12.4 — geometry only; units 160 = 25 m.
const MILITARY_MONUMENTS=Object.freeze({
 11:{id:'romanesque-keep',name:'Donjon roman · Loches',stone:'limestone',roof:'slate',rects:[[-75,-75,75,75]]},
 12:{id:'rural-manor',name:'Maison forte rurale',stone:'sandstone',roof:'tile',rects:[[-74,-205,74,72]]},
 13:{id:'residential-castle',name:'Château résidentiel · Pierrefonds',stone:'pale',roof:'slate',rects:[[-70,-230,225,72]]},
 14:{id:'castle-logis',name:'Logis seigneurial · module',stone:'limestone',roof:'slate',rects:[[-65,-220,65,65]]}
});
function buildMilitaryMonument(s,{face,material,box},roofShade){
 const cap='catStone',dir=s.dir||0,px=p=>[p[0],-p[1],-p[0],p[1]][dir];
 const roof=(p,w,h)=>face(p,material(w,h,'catRoof'+roofShade(p,dir)));
 function wall(a,b,z,Z,style='catBlank'){if(px(a)<px(b)&&Z>z)face([[...a,z],[...b,z],[...b,Z],[...a,Z]],material(Math.hypot(b[0]-a[0],b[1]-a[1]),Z-z,style));}
 function hall(x,y,w,d,h,r,along=true,style='catCivilAvignonLogis'){
  box(x,y,w,d,h,style,0,cap);
  if(along){for(const i of [0,1]){const e=x+i*w;roof([[e,y+d,h],[e,y,h],[x+w/2,y,r],[x+w/2,y+d,r]],d,Math.hypot(w/2,r-h));}for(const [a,b,p] of [[[x,y+d],[x+w,y+d],[x+w/2,y+d,r]],[[x+w,y],[x,y],[x+w/2,y,r]]])if(px(a)<px(b))face([[...a,h],[...b,h],p],material(w,r-h,'catCivilGable'));}
  else{for(const i of [0,1]){const e=y+i*d;roof([[x,e,h],[x+w,e,h],[x+w,y+d/2,r],[x,y+d/2,r]],w,Math.hypot(d/2,r-h));}for(const [a,b,p] of [[[x+w,y+d],[x+w,y],[x+w,y+d/2,r]],[[x,y],[x,y+d],[x,y+d/2,r]]])if(px(a)<px(b))face([[...a,h],[...b,h],p],material(d,r-h,'catCivilGable'));}
 }
 function crown(x,y,w,d,z){box(x-2,y-2,w+4,d+4,4,'catCivilCornice',z,material(w+4,d+4,'catDeck'));for(const Y of [y-2,y+d-1]){box(x-2,Y,w+4,3,4,'catBlank',z+4,cap);let n=Math.max(1,Math.round(w/14)),m=Math.min(7,w/n*.62);for(let j=0;j<n;j++)box(x+(j+.5)*w/n-m/2,Y,m,3,7,'catBlank',z+8,cap);}for(const X of [x-2,x+w-1]){box(X,y+1,3,d-2,4,'catBlank',z+4,cap);let n=Math.max(1,Math.round(d/14)),m=Math.min(7,d/n*.62);for(let j=0;j<n;j++)box(X,y+(j+.5)*d/n-m/2,3,m,7,'catBlank',z+8,cap);}}
 // Cylindrical masonry with continuous belt, consoles and a roof springing above the crown.
 function tower(x,y,r,h,peak=0){
  const n=20,p=(i,z,R=r)=>[x+R*Math.cos(-2*Math.PI*i/n),y+R*Math.sin(-2*Math.PI*i/n),z];
  function ring(z,Z,R,S,style){for(let i=0;i<n;i++){const a=p(i,z,R),b=p(i+1,z,R);if(px(a)<px(b))face([a,b,p(i+1,Z,S),p(i,Z,S)],material(2*Math.max(R,S)*Math.sin(Math.PI/n),Math.hypot(Z-z,S-R),typeof style==='function'?style(i):style));}}
  function disk(z,R,style){const m=material(R*2,R*2,style),uv=q=>[(q[0]-x+R)/(2*R),(q[1]-y+R)/(2*R)];for(let i=0;i<n;i++){const pts=[[x,y,z],p(i,z,R),p(i+1,z,R)];face(pts,m,0,pts.map(uv));}}
  ring(0,7,r+1.5,r+1.5,'catMilitaryStone');ring(7,15,r+1.5,r,'catBlank');ring(15,h-12,r,r,i=>i%3===0?'catMilitarySlit':'catBlank');
  for(let i=0;i<n;i+=2){const a=p(i,h-15,r),b=p(i+1,h-15,r),A=p(i,h-5,r+5),B=p(i+1,h-5,r+5);if(px(a)<px(b))face([a,b,B,A],material(2*r*Math.sin(Math.PI/n),12,'catMilitaryCorbel'));for(const [u,v] of [[a,A],[B,b]]){const U=[u[0],u[1],h-5],V=[v[0],v[1],h-5];if(px(u)<px(v))face([u,v,V,U],material(5,10,'catBlank'));}}
  ring(h-5,h-2,r,r+5,'catMilitaryStone');ring(h-2,h+3,r+5,r+5,'catCivilCornice');disk(h+3,r+5,'catDeck');
  if(peak){for(let i=0;i<n;i++)roof([p(i,h+2.6,r+5),p(i+1,h+2.6,r+5),[x,y,peak]],2*(r+5)*Math.sin(Math.PI/n),Math.hypot(r+5,peak-h-3));box(x-.8,y-.8,1.6,1.6,4,'catBlank',peak,cap);}
  else for(let i=0;i<n;i+=2){const a=p(i,h+3,r+2.5),b=p(i+1,h+3,r+2.5);wall(a.slice(0,2),b.slice(0,2),h+3,h+11);}
 }
 function steppedPier(x,y,w,d,h){box(x-1,y-1,w+2,d+2,9,'catMilitaryStone',0,cap);box(x,y,w,d,h*.46,'catBlank',9,cap);box(x+.8,y+.8,w-1.6,d-1.6,h*.28,'catBlank',9+h*.46,cap);box(x+1.8,y+1.8,w-3.6,d-3.6,h*.18,'catBlank',9+h*.74,cap);}
 function courtyard(x,y,w,d){face([[x,y,.2],[x+w,y,.2],[x+w,y+d,.2],[x,y+d,.2]],material(w,d,'catCivilPaving'));}
 function well(x,y){const n=10,p=(i,z,r)=>[x+r*Math.cos(-i*Math.PI*2/n),y+r*Math.sin(-i*Math.PI*2/n),z];for(let i=0;i<n;i++){wall(p(i,0,9).slice(0,2),p(i+1,0,9).slice(0,2),0,8,'catBlank');face([p(i,8,9),p(i+1,8,9),p(i+1,8,6),p(i,8,6)],cap);face([[x,y,1],p(i,1,6),p(i+1,1,6)],'#434c49');}box(x-1.5,y-9,3,3,19,'catMilitaryStone',0,cap);box(x-1.5,y+6,3,3,19,'catMilitaryStone',0,cap);box(x-1.5,y-9,3,18,2,'catMilitaryStone',19,cap);}
 // Ground-level door, recessed wooden leaf and stone arch, projected outward.
 function door(x,y,w,spring,rise){const A=u=>spring+rise*Math.sqrt(Math.max(0,1-(2*u/w)**2));for(let j=0;j<12;j++){let u=-w/2+j*w/12,v=u+w/12;if(dir===0)face([[x+u,y+.4,0],[x+v,y+.4,0],[x+v,y+.4,A(v)],[x+u,y+.4,A(u)]],material(w/12,Math.max(A(u),A(v)),'catMilitaryDoor'));const p=[[x+u,y+.8,A(u)],[x+v,y+.8,A(v)],[x+v,y+.8,A(v)+2.8],[x+u,y+.8,A(u)+2.8]];if(dir===0)face(p,material(w/12,2.8,'catCivilCornice'));}for(const X of [x-w/2-2,x+w/2])box(X,y,2,2,spring,'catCivilCornice',0,cap);box(x-w/2-2,y,w+4,3,.8,'catCivilCornice',0,cap);}
 function fort(x,y,w,d,h){box(x,y,w,d,h,'catCivilFort',0,material(w,d,'catDeck'));crown(x,y,w,d,h);}
 if(s.type===11){ // Loches-inspired asymmetric rectangular keep and forebuilding.
  box(-46,-61,92,98,8,'catMilitaryStone',0,cap);
  box(-43,-58,86,94,152,['catMilitaryKeepFront','catMilitaryKeepSide','catMilitaryKeepBack','catMilitaryKeepSide'],0,material(86,94,'catDeck'));crown(-43,-58,86,94,152);
  for(const X of [-48,39])for(const Y of [-60,-14,31])steppedPier(X,Y,9,10,140);
  for(const X of [-29,8,31])steppedPier(X,32,8,9,128);
  for(const X of [-31,24]){box(X,-57,8,10,17,'catBlank',152,cap);crown(X,-57,8,10,169);}
  hall(-18,37,44,28,66,85,false,'catMilitaryStone');door(4,65,17,14,9);
  box(-17,5,12,16,6,'catCivilCornice',152,'#786755');box(-15,7,8,12,1.2,'catMilitaryDoor',158,'#66513b');
 }else if(s.type===12){
  // The logis and its connecting stair are distinct from the towers; no wall crosses the portal.
  hall(-42,-162,84,188,58,98,true);
  hall(-18,26,36,22,44,62,false,'catMilitaryStone');door(0,48,18,14,9);
  tower(-48,-160,17,76,122);tower(47,32,19,88,143);
  box(-42,-153,10,20,50,'catBlank',0,cap);box(33,14,11,15,51,'catBlank',0,cap);
  box(20,-110,10,10,20,'catMilitaryStone',89,cap);
 }else if(s.type===13){
  courtyard(-45,-200,245,246);
  hall(-45,-200,65,222,72,109,true);hall(20,-200,167,61,79,119,false);
  hall(146,-139,41,160,63,93,true);fort(140,-205,61,63,125);
  for(const [x,y,r,h,p] of [[-43,-194,20,92,148],[-43,28,25,118,184],[190,26,21,101,157],[53,25,16,70,113],[107,25,18,78,129]])tower(x,y,r,h,p);
  // A true raised gate passage, plus a small well and service lean-to in the courtyard.
  box(71,12,18,26,17,'catMilitaryStone',35,cap);crown(71,12,18,26,52);
  fort(-20,25,54,10,43);fort(125,25,49,10,43);
  well(106,-85);hall(25,-130,27,42,24,39,true,'catMilitaryStone');door(38.5,-88,13,9,5);
 }else if(s.type===14){hall(-45,-193,90,246,64,103,true);door(0,53,22,17,10);tower(44,-178,16,78,111);box(-16,-87,9,10,21,'catMilitaryStone',98,cap);}
 else throw Error('Unknown military monument');
}
// Templates yield native map cells and native monument anchors. No new save schema.
const CASTLE_TEMPLATES=Object.freeze({
 compact:{name:'Château fort · compact',width:5,height:5,tower:'round',logis:false},
 quadrangular:{name:'Forteresse quadrangulaire',width:7,height:5,tower:'square',logis:true},
 palace:{name:'Palais fortifié · deux cours',width:9,height:6,tower:'round',logis:true}
});
function castleLayout(id,dir=0){
 const d=CASTLE_TEMPLATES[id];if(!d||!Number.isInteger(dir)||dir<0||dir>3)throw Error('Invalid castle template');
 const {width:w,height:h}=d,c=Math.floor(w/2),rot=(x,y)=>[[x,y],[-y,x],[-x,-y],[y,-x]][dir];
 const cells=[],sites=[],reserved=[];const add=(x,y,role)=>cells.push({at:rot(x-c,y-h+1),role});
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  reserved.push(rot(x-c,y-h+1));if(x===0||x===w-1||y===0||y===h-1){const corner=(x===0||x===w-1)&&(y===0||y===h-1);add(x,y,y===h-1&&x===c?'gate':corner?d.tower:'wall');}
 }
 for(let y=1;y<h-1;y++)add(c,y,y===2?'paved':'road');
 if(id==='compact'){add(1,2,'paved');add(3,2,'well');add(3,3,'court');add(1,3,'garden');}
 if(id==='quadrangular'){add(1,2,'paved');add(2,2,'paved');add(2,3,'well');add(4,1,'stable');add(1,3,'garden');add(4,3,'court');add(5,3,'paved');}
 if(id==='palace'){add(1,2,'paved');add(2,2,'paved');add(2,1,'well');add(1,3,'stable');add(2,3,'paved');add(5,3,'court');add(6,3,'paved');add(7,3,'paved');add(6,4,'garden');add(5,1,'well');}
 sites.push({type:11,at:rot(1-c,1-h+1),dir});
 if(d.logis)sites.push({type:14,at:rot(w-2-c,2-h+1),dir});
 if(id==='palace'){
  for(let y=1;y<h-1;y++)if(y!==3)add(3,y,'wall');
  add(3,3,'gate');sites.push({type:14,at:rot(w-3-c,2-h+1),dir});
 }
 return {id,dir,cells,sites,reserved};
}

// Terres Libres V10.12.4 — pure geometry and parcel layout; 160 units = 25 m.
const monasticDef115=(id,name,rects,roof='tile')=>Object.freeze({id,name,rects:Object.freeze(rects.map(Object.freeze)),stone:'limestone',roof});
const MONASTIC_MONUMENTS=Object.freeze({
 15:monasticDef115('abbey-church','Abbatiale cistercienne',[[-72,-390,80,73]]),
 16:monasticDef115('cloister-roman-straight','Cloître roman · galerie',[[-80,-18,80,18]]),
 17:monasticDef115('cloister-roman-corner','Cloître roman · angle',[[-18,-18,80,80]]),
 18:monasticDef115('cloister-gothic-straight','Cloître gothique · galerie',[[-80,-18,80,18]],'slate'),
 19:monasticDef115('cloister-gothic-corner','Cloître gothique · angle',[[-18,-18,80,80]],'slate'),
 20:monasticDef115('chapter-house','Salle capitulaire',[[-70,-66,70,80]]),
 21:monasticDef115('refectory','Réfectoire monastique',[[-55,-218,55,80]]),
 22:monasticDef115('dormitory','Dortoir monastique',[[-66,-221,66,72]]),
 23:monasticDef115('scriptorium','Bibliothèque et scriptorium',[[-60,-64,60,80]]),
 24:monasticDef115('guest-house','Hôtellerie monastique',[[-66,-218,66,72]]),
 25:monasticDef115('cloister-roman-tee','Cloître roman · jonction T',[[-80,-18,80,80]]),
 26:monasticDef115('cloister-gothic-tee','Cloître gothique · jonction T',[[-80,-18,80,80]],'slate'),
 27:monasticDef115('cloister-garden','Jardin monastique',[[-80,-80,80,80]]),
 28:monasticDef115('cloister-lavatorium','Jardin · lavabo monastique',[[-80,-80,80,80]]),
 29:monasticDef115('cloister-lean-straight','Cloître roman · appentis droit',[[-80,-18,80,18]]),
 30:monasticDef115('cloister-lean-corner','Cloître roman · angle en appentis',[[-18,-18,80,80]]),
 31:monasticDef115('cloister-lean-tee','Cloître roman · jonction en appentis',[[-80,-18,80,80]])
});
const monasticRotate115=(x,y,d)=>[[x,y],[-y,x],[-x,-y],[y,-x]][d];
function galleryPorts(type,dir=0){if(![16,17,18,19,25,26,29,30,31].includes(type)||!Number.isInteger(dir)||dir<0||dir>3)throw Error('Galerie invalide');return ([25,26,31].includes(type)?[[-1,0],[1,0],[0,1]]:[17,19,30].includes(type)?[[1,0],[0,1]]:[[-1,0],[1,0]]).map(([x,y])=>monasticRotate115(x,y,dir));}
function buildMonasticMonument(s,{face,material,box},roofShade){
 const d=s.dir||0,px=p=>monasticRotate115(p[0],p[1],d)[0],cap='catStone';
 const R=(p,w,h,uv)=>face(p,material(w,h,'catRoof'+roofShade(p,d)),0,uv);
 const wall=(a,b,z,Z,style='catBlank')=>{if(px(a)<px(b)&&Z>z)face([[...a,z],[...b,z],[...b,Z],[...a,Z]],material(Math.hypot(b[0]-a[0],b[1]-a[1]),Z-z,style));};
 const floor=(x,y,w,l,style='catCivilPaving')=>face([[x,y,.15],[x+w,y,.15],[x+w,y+l,.15],[x,y+l,.15]],material(w,l,style));
 function hall(x,y,w,l,h,r,styles='catRomanLow',along=true){
  box(x,y,w,l,h,styles,0,cap);
  if(along){for(let i=0;i<2;i++){let e=x+i*w;R([[e,y+l,h],[e,y,h],[x+w/2,y,r],[x+w/2,y+l,r]],l,Math.hypot(w/2,r-h));}for(const [a,b,p] of [[[x,y+l],[x+w,y+l],[x+w/2,y+l,r]],[[x+w,y],[x,y],[x+w/2,y,r]]])if(px(a)<px(b))face([[...a,h],[...b,h],p],material(w,r-h,'catRomanGable'));}
  else{for(let i=0;i<2;i++){let e=y+i*l;R([[x,e,h],[x+w,e,h],[x+w,y+l/2,r],[x,y+l/2,r]],w,Math.hypot(l/2,r-h));}for(const [a,b,p] of [[[x+w,y+l],[x+w,y],[x+w,y+l/2,r]],[[x,y],[x,y+l],[x,y+l/2,r]]])if(px(a)<px(b))face([[...a,h],[...b,h],p],material(l,r-h,'catRomanGable'));}
 }
 function hipHall(x,y,w,l,h,r,styles='catRomanLow',hip=24){
  box(x,y,w,l,h,styles,0,cap);
  const a=[x,y,h],b=[x+w,y,h],c=[x+w,y+l,h],e=[x,y+l,h],p=[x+w/2,y+hip,r],q=[x+w/2,y+l-hip,r];
  R([a,b,p],w,Math.hypot(hip,r-h));R([b,c,q,p],l,Math.hypot(w/2,r-h));R([c,e,q],w,Math.hypot(hip,r-h));R([e,a,p,q],l,Math.hypot(w/2,r-h));
 }
 // The same cross-section is used at every cardinal port (including building links).
 const HALF=23, PIER=18.5, EAVE=38, RIDGE=54;
 function arcade(x,y,length,axis,gothic=false,n=5){
  const step=length/n,half=step/2-(gothic?1.8:2.8),spring=gothic?20:19,peak=gothic?33:30;
  const pt=(u,v,z)=>axis===0?[x+u,y+v,z]:[x+v,y+u,z];
  const block=(u,v,w,l,h,z=0,style='catBlank')=>axis===0?box(x+u,y+v,w,l,h,style,z,cap):box(x+v,y+u,l,w,h,style,z,cap);
  const arch=u=>spring+(peak-spring)*(gothic?(Math.sqrt(Math.max(0,4*half*half-(Math.abs(u)+half)**2))/(Math.sqrt(3)*half)):Math.sqrt(Math.max(0,1-(u/half)**2)));
  block(0,-2,length,4,3,35,'catCivilCornice');
  for(let i=0;i<n;i++){
   const c=(i+.5)*step,start=i*step,end=(i+1)*step,span=(step-2*half)/2;
   for(const u of [start,end-span]){block(u,-2.1,span,4.2,spring,0,'catRomanPier');block(u,-2.7,span,5.4,2,spring-2,'catCivilCornice');block(u,-2.7,span,5.4,2,0,'catCivilCornice');}
   for(let j=0;j<16;j++){let a=-half+2*half*j/16,b=a+2*half/16,A=arch(a),B=arch(b);for(const v of [-2,2]){face([pt(c+a,v,A),pt(c+b,v,B),pt(c+b,v,35),pt(c+a,v,35)],material(b-a,Math.max(1,35-Math.min(A,B)),'catBlank'));face([pt(c+a,v,A),pt(c+b,v,B),pt(c+b,v,B+1.4),pt(c+a,v,A+1.4)],material(b-a,1.4,'catRomanTrim'));}face([pt(c+a,-2,A),pt(c+b,-2,B),pt(c+b,2,B),pt(c+a,2,A)],material(b-a,4,'catGalleryInterior'));}
   // Gothic coupled openings: slender central colonette and two small pointed subarches.
   if(gothic&&step>=20){block(c-.8,-1.2,1.6,2.4,20,0,'catRomanPier');block(c-1.6,-2,3.2,4,1.4,19,'catCivilCornice');for(const sign of [-1,1]){const L=half*.48,mid=c+sign*half*.49;for(let j=0;j<10;j++){let a=-L+2*L*j/10,b=a+2*L/10,A=20+6*Math.sqrt(Math.max(0,1-Math.abs(a/L))),B=20+6*Math.sqrt(Math.max(0,1-Math.abs(b/L)));for(const v of [-1.4,1.4])face([pt(mid+a,v,A),pt(mid+b,v,B),pt(mid+b,v,B+1.3),pt(mid+a,v,A+1.3)],material(b-a,1.3,'catRomanTrim'));}}}
  }
 }
 const roofStraight=(u,v,axis,offset=0)=>{const p=(a,b,z)=>axis===0?[a,b+offset,z]:[b+offset,a,z];for(const e of [-HALF,HALF])R([p(u,e,EAVE),p(v,e,EAVE),p(v,0,RIDGE),p(u,0,RIDGE)],v-u,Math.hypot(HALF,RIDGE-EAVE));};
 // Continuous mono-pitch field, with the high edge facing out of the court.
 // Gable transition exists only on a T's branch towards a conventional building link.
 function leanToStraight(u,v,axis,sign){const P=(a,b,z)=>axis===0?[a,b,z]:[b,a,z],lo=sign<0?RIDGE:EAVE,hi=sign<0?EAVE:RIDGE;
  R([P(u,-HALF,lo),P(v,-HALF,lo),P(v,HALF,hi),P(u,HALF,hi)],v-u,Math.hypot(HALF*2,RIDGE-EAVE));
  const a=P(u,sign*HALF,0).slice(0,2),b=P(v,sign*HALF,0).slice(0,2),reverse=(axis===0?sign<0:sign>0);wall(reverse?b:a,reverse?a:b,EAVE,RIDGE,'catBlank');
 }
 function leanCentre(tee){const A=[-HALF,-HALF,tee?EAVE:RIDGE],B=[HALF,-HALF,tee?EAVE:RIDGE],C=[HALF,HALF,tee?RIDGE:EAVE],D=[-HALF,HALF,RIDGE];
  if(tee){R([A,B,C,D],HALF*2,Math.hypot(HALF*2,RIDGE-EAVE));
   // Branch changes from high horizontal edge to the matching old gable at its port.
   const src=[[-HALF,HALF,RIDGE],[0,HALF,RIDGE],[HALF,HALF,RIDGE]],dst=[[-HALF,80,EAVE],[0,80,RIDGE],[HALF,80,EAVE]];
   for(let j=0;j<2;j++){const a=src[j],b=src[j+1],c=dst[j+1],d=dst[j];R([a,b,c],HALF,80-HALF,[[0,0],[1,0],[1,1]]);R([a,c,d],HALF,80-HALF,[[0,0],[1,1],[0,1]]);}
   for(const sign of [-1,1]){let a=[sign*HALF,HALF,EAVE],b=[sign*HALF,80,EAVE],c=[sign*HALF,HALF,RIDGE];if(px(a)>px(b))[a,b]=[b,a];if(px(a)<px(b))face([a,b,c],material(80-HALF,RIDGE-EAVE,'catBlank'));}
  }else{R([A,B,C],HALF*2,Math.hypot(HALF*2,RIDGE-EAVE),[[0,0],[1,0],[1,1]]);R([A,C,D],HALF*2,Math.hypot(HALF*2,RIDGE-EAVE),[[0,0],[1,1],[0,1]]);wall([HALF,-HALF],[-HALF,-HALF],EAVE,RIDGE);wall([-HALF,-HALF],[-HALF,HALF],EAVE,RIDGE);}
 }
 if([16,17,18,19,25,26,29,30,31].includes(s.type)){
  const tee=[25,26,31].includes(s.type),corner=[17,19,30].includes(s.type),lean=s.type>=29,gothic=[18,19,26].includes(s.type),paving='catGalleryInterior';
  if(!corner&&!tee){for(const y of [-80,HALF]){floor(-80,y,160,80-HALF,'catMonasticLawn');floor(-9,y,18,80-HALF,'catMonasticGravel');}floor(-80,-HALF,160,2*HALF,paving);for(const y of [-PIER,PIER])arcade(-80,y,160,0,gothic,5);if(lean)leanToStraight(-80,80,0,-1);else roofStraight(-80,80,0);}
  else{
   if(tee){floor(-80,-80,160,80-HALF,'catMonasticLawn');floor(-9,-80,18,80-HALF,'catMonasticGravel');}else floor(HALF,HALF,80-HALF,80-HALF,'catMonasticLawn');
   floor(-HALF,-HALF,80+HALF,2*HALF,paving);floor(-HALF,HALF,2*HALF,80-HALF,paving);for(const y of [-PIER,PIER])arcade(HALF,y,80-HALF,0,gothic,2);for(const x of [-PIER,PIER])arcade(x,HALF,80-HALF,1,gothic,2);if(lean){leanToStraight(HALF,80,0,tee?1:-1);if(!tee)leanToStraight(HALF,80,1,-1);}else{roofStraight(HALF,80,0);roofStraight(HALF,80,1);}
   if(tee){floor(-80,-HALF,80-HALF,2*HALF,paving);for(const y of [-PIER,PIER])arcade(-80,y,80-HALF,0,gothic,2);if(lean)leanToStraight(-80,-HALF,0,1);else roofStraight(-80,-HALF,0);}
   if(lean)leanCentre(tee);else{const rim=[[-HALF,-HALF,EAVE],[HALF,-HALF,EAVE],[HALF,0,RIDGE],[HALF,HALF,EAVE],[0,HALF,RIDGE],[-HALF,HALF,EAVE],...(tee?[[-HALF,0,RIDGE]]:[])],C=[0,0,RIDGE];for(let i=0;i<rim.length;i++)R([rim[i],rim[(i+1)%rim.length],C],HALF,Math.hypot(HALF,RIDGE-EAVE));}for(const [x,y] of [[-PIER,-PIER],[PIER,-PIER],[-PIER,PIER],[PIER,PIER]])box(x-2,y-2,4,4,35,'catRomanPier',0,cap);
  }
  return;
 }
 // Dedicated garden cells with cross walks, low edging and aromatic/herbal beds.
 if(s.type===27||s.type===28){
  floor(-80,-80,160,160,'catMonasticLawn');floor(-9,-80,18,160,'catMonasticGravel');floor(-80,-9,160,18,'catMonasticGravel');
  for(const x of [-73,13])for(const y of [-73,13]){floor(x,y,60,60,'catMonasticBed');for(const [u,v,w,l] of [[x,y,60,2],[x,y+58,60,2],[x,y+2,2,56],[x+58,y+2,2,56]])box(u,v,w,l,1.4,'catRomanTrim',.2,cap);for(let i=0;i<4;i++)for(let j=0;j<4;j++)box(x+6+13*i,y+6+13*j,8,8,1.1,'catMonasticHerbs',.4,material(8,8,'catMonasticHerbs'));}
  if(s.type===28){floor(-21,-21,42,42,'catMonasticGravel');box(-17,-17,34,34,4,'catRomanTrim',0,cap);box(-14,-14,28,28,.4,'catMonasticWater',4,material(28,28,'catMonasticWater'));box(-3,-3,6,6,10,'catRomanPier',4,cap);box(-6,-6,12,12,2,'catRomanTrim',14,cap);}
  return;
 }
 function southLink(y){floor(-HALF,y,2*HALF,80-y,'catGalleryInterior');for(const x of [-PIER,PIER])arcade(x,y,80-y,1,false,1);roofStraight(y,80,1);}
 function eastLink(x,y){floor(x,y-HALF,80-x,2*HALF,'catGalleryInterior');for(const v of [-PIER,PIER])arcade(x,y+v,80-x,0,false,1);roofStraight(x,80,0,y);}
 function access(y,w=22){if(y<80)floor(-w/2,y,w,80-y,'catMonasticGravel');}
 function portal(x,y,w,h,roman=true){
  // South-facing independent, ground-level doorway on an actual projecting porch.
  const spring=h*.66,half=w/2,arch=u=>spring+(h-spring)*(roman?Math.sqrt(Math.max(0,1-(u/half)**2)):Math.sqrt(Math.max(0,1-Math.abs(u/half))));
  for(let j=0;j<14;j++){let a=-half+w*j/14,b=a+w/14,A=arch(a),B=arch(b);if(d===0){face([[x+a,y+.3,0],[x+b,y+.3,0],[x+b,y+.3,B],[x+a,y+.3,A]],material(w,h,'catDoorLeaf'),0,[[j/14,1],[(j+1)/14,1],[(j+1)/14,1-B/h],[j/14,1-A/h]]);face([[x+a,y+.7,A],[x+b,y+.7,B],[x+b,y+.7,B+2.6],[x+a,y+.7,A+2.6]],material(w/14,2.6,'catCivilCornice'));}}
  for(const u of [-half-2.5,half])box(x+u,y-2,2.5,3,spring,'catRomanPier',0,cap);box(x-half-3,y-1,w+6,3,.6,'catCivilCornice',0,cap);
 }
 function buttress(x,y,h){box(x,y,5,9,h,'catRomanPier',0,cap);box(x-.5,y-.5,6,10,3,'catRomanTrim',h,cap);}
 function chimney(x,y,z){box(x,y,6,8,15,'catBlank',z,cap);box(x-.6,y-.6,7.2,9.2,2,'catCivilCornice',z+15,cap);}
 // Segment masonry and openings by the same bays, so buttresses never cross windows.
 function flank(x,y,w,l,h,count,style,withPiers=true){const step=l/count;for(let i=0;i<count;i++){const a=y+i*step+3,b=y+(i+1)*step-3;wall([x+w+.15,b],[x+w+.15,a],0,h,style);wall([x-.15,a],[x-.15,b],0,h,style);}if(withPiers)for(let i=0;i<=count;i++){const v=y+i*step-2;for(const u of [x-5,x+w]){box(u,v,5,4,h*.72,'catRomanPier',0,cap);box(u+.4,v+.4,4.2,3.2,5,'catRomanTrim',h*.72,cap);}}}
 function apse(x,y,r,eave,peak){const arc=i=>[x+r*Math.cos(-Math.PI*i/12),y+r*Math.sin(-Math.PI*i/12)];for(let i=0;i<12;i++){const a=arc(i),b=arc(i+1);wall(a,b,0,eave,i%2===0?'catRomanApse':'catBlank');R([[...a,eave],[...b,eave],[x,y,peak]],2*r*Math.sin(Math.PI/24),Math.hypot(r,peak-eave));}}
 if(s.type===15){
  hall(-46,-329,92,365,76,122,['catBlank','catBlank','catRomanApse','catBlank']);
  flank(-46,-325,92,63,76,2,'catMonasticClerestory');flank(-46,-193,92,222,76,5,'catMonasticClerestory');
  hall(-72,-263,144,72,63,104,['catRomanHigh','catRomanHigh','catRomanHigh','catRomanHigh'],false);
  for(const x of [-70,46])hall(x,-190,24,219,35,49,'catRomanLow');
  hall(-35,-353,70,25,48,70,'catRomanApse');apse(0,-353,35,48,71);
  box(-16,-245,32,32,37,'catRomanBelfry',104,cap);box(-17,-246,34,34,3,'catCivilCornice',140,cap);for(const e of [-1,1])R([[e*18,-247,143],[e*18,-211,143],[0,-229,169]],36,39);for(const e of [-1,1])R([[-18,-229+e*18,143],[18,-229+e*18,143],[0,-229,169]],36,39);
  hall(-25,36,50,29,45,65,'catBlank');portal(0,65,26,34);access(66,30);eastLink(70,-160);wall([70.15,-147],[70.15,-173],0,27,'catDoorLeaf');
  // Cistercian restraint: stepped masonry and triplet, rather than flamboyant ornament.
  for(const x of [-43,33]){box(x,29,10,7,66,'catRomanPier',0,cap);box(x-1,28,12,8,2,'catCivilCornice',66,cap);}
  for(const x of [-27,0,27])wall([x-9,36.3],[x+9,36.3],55,75,'catRomanHigh');
  box(-46,36,92,2.4,2.8,'catCivilCornice',76,cap);
  for(const y of [-315,-285,-205,-100,-20])for(const x of [-49,46]){box(x,y,3,5,4,'catRomanTrim',72,cap);}
  for(const x of [-72,67]){box(x,-263,5,72,3,'catRomanTrim',60,cap);}
  for(let i=1;i<12;i+=2){const a=-Math.PI*i/12,x=35*Math.cos(a),y=-353+35*Math.sin(a);box(x-2,y-2,4,4,44,'catRomanPier',0,cap);}
  box(-17,-246,34,34,2,'catCivilCornice',120,cap);
 }else if(s.type===20){
  hall(-76,-72,152,124,43,76,['catBlank','catRomanLow','catRomanLow','catRomanLow'],false);
  for(const x of [-46,46]){box(x-18,52,36,9,36,'catBlank',0,cap);wall([x-15,61.1],[x+15,61.1],4,33,'catMonasticChapter');}
  hall(-23,52,46,15,37,52,'catBlank');portal(0,67,24,30);southLink(67);
 }else if(s.type===21){
  hall(-66,-226,132,274,62,107,['catMonasticRefectory','catBlank','catRomanHigh','catBlank']);flank(-66,-222,132,264,62,6,'catMonasticRefectory');
  hall(-25,48,50,17,39,55,'catBlank');portal(0,65,23,31);southLink(65);chimney(35,-196,84);
  box(-37,-224,74,8,5,'catRomanTrim',62,cap);
 }else if(s.type===22){
  hipHall(-74,-234,148,290,88,126,['catMonasticDormitory','catBlank','catMonasticDormitory','catBlank'],29);flank(-74,-230,148,278,88,7,'catMonasticDormitory',false);
  box(-74,-234,148,290,2,'catRomanTrim',42,cap);hall(-24,56,48,11,53,70,'catBlank');portal(0,67,21,32);access(68,28);chimney(-38,-182,108);
  // Stair annex on the eastern wing; projecting stair volume, not simulated floors.
  hall(39,30,30,43,96,116,'catRomanLow',false);box(38,29,32,45,2,'catRomanTrim',94,cap);
  for(const y of [-226,-174,-122,-70,-18])for(const x of [-78,74])box(x,y,4,5,42,'catRomanPier',0,cap);
 }else if(s.type===23){
  hipHall(-69,-68,138,119,55,91,['catBlank','catMonasticLibrary','catMonasticLibrary','catMonasticLibrary'],27);hall(-21,51,42,16,36,51,'catBlank');portal(0,67,20,29,false);southLink(67);chimney(41,-43,74);
 }else if(s.type===24){
  hipHall(-64,-232,128,277,57,102,['catMonasticGuest','catMonasticGuest','catMonasticGuest','catMonasticGuest'],34);hall(-73,-50,146,95,67,111,['catMonasticGuest','catMonasticGuest','catBlank','catMonasticGuest'],false);
  hall(-26,45,52,20,37,54,'catBlank');portal(0,65,25,31);access(66,32);chimney(43,-185,83);chimney(-48,-34,80);
 }else throw Error('Monument monastique inconnu');
}
// Connection points for attached covered building passages, in local parcel coordinates.
function buildingGalleryPorts(type,dir=0){const base=type===15?[[[0,-1],[1,0]]]:[20,21,23].includes(type)?[[[0,0],[0,1]]]:[];return base.map(([at,port])=>({at:monasticRotate115(...at,dir),port:monasticRotate115(...port,dir)}));}
const ABBEY_TEMPLATES=Object.freeze({roman:{name:'Abbaye cistercienne · cloître roman',size:3,gothic:false},gothic:{name:'Abbaye · grand cloître gothique',size:4,gothic:true}});
function abbeyLayout(id,dir=0){
 const t=ABBEY_TEMPLATES[id];if(!t||!Number.isInteger(dir)||dir<0||dir>3)throw Error('Plan monastique invalide');
 const n=t.size,start=1,end=n,straight=t.gothic?18:29,corner=straight+1,tee=t.gothic?26:31,sites=[],cells=[],reserved=[];
 const add=(type,x,y,orientation=0)=>sites.push({type,at:monasticRotate115(x,y,dir),dir:(orientation+dir)%4});
 const tile=(role,x,y)=>cells.push({role,at:monasticRotate115(x,y,dir)});
 // Ring x=1..n, y=-n..-1. Church north, chapter/dormitory east, refectory south.
 for(let x=start;x<=end;x++)for(let y=-n;y<=-1;y++){
  if(x===start&&y===-n)add(corner,x,y,0);
  else if(x===end&&y===-n)add(corner,x,y,1);
  else if(x===end&&y===-1)add(corner,x,y,2);
  else if(x===start&&y===-1)add(corner,x,y,3);
  else if(x===2&&y===-n)add(tee,x,y,2);
  else if(x===2&&y===-1)add(tee,x,y,0);
  else if(x===start&&y===-2)add(tee,x,y,1);
  else if(x===end&&y===-2)add(tee,x,y,3);
  else if(y===-n||y===-1)add(straight,x,y,y===-n?0:2);
  else if(x===start||x===end)add(straight,x,y,x===start?3:1);
  else add(x===2&&y===-2?28:27,x,y);
 }
 add(15,1,-n-1,1); // apse east, covered port faces the cloister
 add(20,n+1,-2,1);add(22,n+1,-3,0); // contiguous east wing
 add(21,2,0,2);add(23,0,-2,3);add(24,0,0,2);
 // The guest house is outside the regular cloister, near the entrance.
 tile('paved',0,-1);tile('paved',1,0);tile('paved',n+1,-1);tile('garden',n,0);
 // Reserve only actual modules and their courts, not a blocking rectangle.
 const footprint=type=>MONASTIC_MONUMENTS[type].rects.flatMap(([l,t,r,b])=>{let a=[];for(let y=Math.floor((t+80)/160);y<Math.ceil((b+80)/160);y++)for(let x=Math.floor((l+80)/160);x<Math.ceil((r+80)/160);x++)a.push([x,y]);return a;});
 for(const s of sites)for(const [x,y] of footprint(s.type)){let [u,v]=monasticRotate115(x,y,s.dir);reserved.push([s.at[0]+u,s.at[1]+v]);}for(const c of cells)reserved.push(c.at);
 if(new Set(reserved.map(String)).size!==reserved.length)throw Error('Collision dans le plan monastique');return {id,dir,sites,cells,reserved};
}

const FIXED_MONUMENTS=Object.freeze({
 ...MONASTIC_MONUMENTS,
 ...MILITARY_MONUMENTS,
 2:Object.freeze({id:'romanesque-basilica',name:'Basilique romane · Saint-Sernin',stone:'brick',roof:'tile',rects:Object.freeze([[-27,-700,187,49],[-129,-478,289,-286]])}),
 3:Object.freeze({id:'cloth-hall',name:'Halle aux draps · Ypres',stone:'limestone',roof:'slate',rects:Object.freeze([[-340,-138,500,59]])}),
 4:Object.freeze({id:'early-gothic-cathedral',name:'Cathédrale gothique primitive · Laon',stone:'pale',roof:'slate',rects:Object.freeze([[-8,-690,168,45],[-112,-440,272,-294]])}),
 5:Object.freeze({id:'romanesque-parish',name:'Église paroissiale romane',stone:'limestone',roof:'tile',rects:Object.freeze([[-48,-72,48,65]])}),
 ...CIVIL_MONUMENTS,
 6:Object.freeze({id:'gothic-parish',name:'Église paroissiale gothique',stone:'sandstone',roof:'slate',rects:Object.freeze([[-55,-208,55,65]])})
});
const isFixedMonument=type=>Number.isInteger(type)&&Object.hasOwn(FIXED_MONUMENTS,type);
function fixedPlan(type){
 const d=FIXED_MONUMENTS[type];if(!isFixedMonument(type))throw Error('Unknown fixed monument');const cells=new Map();
 for(const [l,t,r,b] of d.rects)for(let y=Math.floor((t+80)/160);y<Math.ceil((b+80)/160);y++)for(let x=Math.floor((l+80)/160);x<Math.ceil((r+80)/160);x++)cells.set(x+','+y,[x,y]);
 return [...cells.values()];
}
function fixedSpec(type,dir=0,stone,roof,k=0){const d=FIXED_MONUMENTS[type];if(!isFixedMonument(type))throw Error('Unknown fixed monument');return {type,n:2,side:false,extra:false,dir,towers:0,annex:0,chapels:0,stone:stone??d.stone,roof:roof??d.roof,k};}
function validFixedSpec(s){return isFixedMonument(s.type)&&s.n===2&&s.side===false&&s.extra===false&&s.towers===0&&s.annex===0&&s.chapels===0&&s.model===undefined&&Number.isInteger(s.dir)&&s.dir>=0&&s.dir<=3;}
function buildFixedMonument(s,{face,material,box},roofShade){
 if(Object.hasOwn(MONASTIC_MONUMENTS,s.type))return buildMonasticMonument(s,{face,material,box},roofShade);
 if(Object.hasOwn(MILITARY_MONUMENTS,s.type))return buildMilitaryMonument(s,{face,material,box},roofShade);
 if(Object.hasOwn(CIVIL_MONUMENTS,s.type))return buildCivilMonument(s,{face,material,box},roofShade);
 const C=80,dir=s.dir||0,px=p=>[p[0],-p[1],-p[0],p[1]][dir];
 const stone=(w,h,kind='catBlank')=>material(w,h,kind),cap='catStone';
 const wall=(a,b,z0,z1,style='catBlank')=>{if(px(a)<px(b)&&z1>z0)face([[...a,z0],[...b,z0],[...b,z1],[...a,z1]],stone(Math.hypot(b[0]-a[0],b[1]-a[1]),z1-z0,style));};
 const roof=(p,w,h,uv)=>face(p,material(w,h,'catRoof'+roofShade(p,dir)),0,uv);
 function gable(a,b,p,z,style='catBlank'){if(px(a)<px(b))face([[...a,z],[...b,z],p],stone(Math.hypot(b[0]-a[0],b[1]-a[1]),p[2]-z,style));}
 function walls(x,y,w,d,h,side,end,z=0){box(x,y,w,d,h,[end,side,end,side],z,cap);}
 function gabled(x,y,w,d,z,r,along=true,style='catBlank'){
  if(along){for(const i of [-1,1]){const e=x+w/2+i*w/2;roof([[e,y+d,z],[e,y,z],[x+w/2,y,r],[x+w/2,y+d,r]],d,Math.hypot(w/2,r-z));}gable([x,y+d],[x+w,y+d],[x+w/2,y+d,r],z,style);gable([x+w,y],[x,y],[x+w/2,y,r],z,style);}
  else{for(const i of [-1,1]){const e=y+d/2+i*d/2;roof([[x,e,z],[x+w,e,z],[x+w,y+d/2,r],[x,y+d/2,r]],w,Math.hypot(d/2,r-z));}gable([x+w,y+d],[x+w,y],[x+w,y+d/2,r],z,style);gable([x,y],[x,y+d],[x,y+d/2,r],z,style);}
 }
 function ring(x,y,r,z0,z1,n=8,style='catBlank',angle=Math.PI/8,deck=cap){const p=i=>[x+r*Math.cos(angle-i*2*Math.PI/n),y+r*Math.sin(angle-i*2*Math.PI/n)];for(let i=0;i<n;i++)wall(p(i),p(i+1),z0,z1,style);for(let i=0;i<n;i++)face([[x,y,z1],[...p(i),z1],[...p(i+1),z1]],deck);}
 function taper(x,y,r,R,z,Z,n=8,kind='roof',angle=Math.PI/8){const p=(i,a,h)=>[x+a*Math.cos(angle-i*2*Math.PI/n),y+a*Math.sin(angle-i*2*Math.PI/n),h];for(let i=0;i<n;i++){const pts=R?[p(i,r,z),p(i+1,r,z),p(i+1,R,Z),p(i,R,Z)]:[p(i,r,z),p(i+1,r,z),[x,y,Z]];const w=2*r*Math.sin(Math.PI/n),h=Math.hypot(r-R,Z-z);if(kind==='roof')roof(pts,w,h);else face(pts,stone(w,h));}}
 // Pointed and semicircular arches are made of masonry segments. The opening
 // is genuinely empty: no opaque polygon spans its centre. u = along wall.
 function archProfile(u,w,spring,rise,gothic){const a=w/2,x=Math.min(a,Math.abs(u));if(gothic){const c=(rise*rise-a*a)/(2*a);if(c>=0)return spring+Math.sqrt(Math.max(0,(a+c)**2-(x+c)**2));}return spring+rise*Math.sqrt(Math.max(0,1-(x/a)**2));}
 function archFrame(x,y,axis,w,depth,z,spring,rise,shoulder,gothic=true,lintelZ){
  const top=lintelZ??z+spring+rise+shoulder,half=w/2,jamb=shoulder;
  const P=(u,v,h)=>axis===0?[x+u,y+v,h]:[x+v,y+u,h];
  const B=(u,v,du,dv,h,Z)=>axis===0?box(x+u,y+v,du,dv,h,'catBlank',Z,cap):box(x+v,y+u,dv,du,h,'catBlank',Z,cap);
  for(const u of [-half-jamb,half])B(u,-depth/2,jamb,depth,top-z,z);
  const N=12;
  for(let j=0;j<N;j++){
   const u=-half+w*j/N,v=-half+w*(j+1)/N,A=z+archProfile(u,w,spring,rise,gothic),D=z+archProfile(v,w,spring,rise,gothic);
   for(const k of [-depth/2,depth/2]){let p=P(u,k,A),q=P(v,k,D),r=P(v,k,top),t=P(u,k,top);if(px(p)>px(q))[p,q,r,t]=[q,p,t,r];if(px(p)<px(q))face([p,q,r,t],stone(w/N,top-Math.min(A,D),'catBlank'));}
   face([P(u,-depth/2,A),P(v,-depth/2,D),P(v,depth/2,D),P(u,depth/2,A)],stone(w/N,depth,'catBlank'));
   face([P(u,-depth/2,top),P(v,-depth/2,top),P(v,depth/2,top),P(u,depth/2,top)],cap);
  }
  // Inner jamb reveals are visible when the wall is viewed from the side.
  for(const u of [-half,half]){let a=P(u,-depth/2,z),b=P(u,depth/2,z);if(px(a)>px(b))[a,b]=[b,a];if(px(a)<px(b))face([a,b,[...b.slice(0,2),z+spring],[...a.slice(0,2),z+spring]],stone(depth,spring));}
 }
 function portal(x,y,w,spring,rise,gothic){
  // Dedicated wooden leaf with a ground-level threshold. It is not a window
  // texture. Its top follows the same arch as the stone opening in front.
  const H=spring+rise,N=12,m=material(w,H,'catDoorLeaf');
  for(let j=0;j<N;j++){const u=-w/2+w*j/N,v=-w/2+w*(j+1)/N,A=archProfile(u,w,spring,rise,gothic),B=archProfile(v,w,spring,rise,gothic);
   if(dir===0)face([[x+u,y+.1,0],[x+v,y+.1,0],[x+v,y+.1,B],[x+u,y+.1,A]],m,0,[[j/N,1],[(j+1)/N,1],[(j+1)/N,1-B/H],[j/N,1-A/H]]);
  }
  archFrame(x,y+1.6,0,w,2.8,0,spring,rise,2.3,gothic);
  box(x-w/2-2.3,y+.15,w+4.6,3.8,1.1,'catBlank',0,cap);
 }
 function figure(x,y,z,scale=1){
  // Small actual sculptural volumes: pedestal, draped body, shoulders, head.
  box(x-3*scale,y-2*scale,6*scale,4*scale,1.8*scale,'catBlank',z,cap);
  taper(x,y,2.4*scale,1.4*scale,z+1.8*scale,z+8*scale,6,'stone',0);
  box(x-1.6*scale,y-1.25*scale,3.2*scale,2.5*scale,2*scale,'catBlank',z+7*scale,cap);
  ring(x,y,1.3*scale,z+9*scale,z+11.5*scale,6,'catBlank',0);
 }
 if(s.type===2){
  const a=-615,b=30,c=-382,half=48,outer=98,h=151,ridge=190,low=55,mid=84;
  // Cross roof is a single surface: 8 triangles meet in the crossing, without intersecting rectangles.
  const crossHalf=half,arm=201;
  for(const [u,v] of [[a,c-half],[c+half,b]]){
   walls(C-half,u,half*2,v-u,mid+23,'catBlank','catBlank');walls(C-half,u,half*2,v-u,h-mid-23,'catRomanClerestory','catBlank',mid+23);gabled(C-half,u,half*2,v-u,h,ridge);
   for(const i of [-1,1]){const e=C+i*outer,m=C+i*73,x=C+i*half;
    walls(Math.min(e,m),u,25,v-u,low,'catRomanLow','catBlank');walls(Math.min(m,x),u,25,v-u,mid,'catRomanLow','catBlank');
    roof([[e,v,low],[e,u,low],[m,u,mid-16],[m,v,mid-16]],v-u,Math.hypot(25,mid-16-low));
    roof([[m,v,mid],[m,u,mid],[x,u,mid+23],[x,v,mid+23]],v-u,34);
    const n=Math.max(1,Math.round((v-u)/42));for(let j=1;j<n;j++){const y=u+(v-u)*j/n;box(e-3,y-2.5,6,5,low-1,'catRomanPier',0,cap);}
    for(const z of [low-4])box(Math.min(e,e+i*2),u,2,v-u,3,'catRomanTrim',z,cap);
   }
  }
  box(C-arm,c-half,2*arm,2*half,h,['catRomanHigh','catRomanFront','catRomanHigh','catRomanFront'],0,cap);
  for(const i of [-1,1]){const e=C+i*arm,x=C+i*half;for(const j of [-1,1]){const y=c+j*half;roof([[e,y,h],[x,y,h],[x,c,ridge],[e,c,ridge]],arm-half,Math.hypot(half,ridge-h));}
   const p=i===1?[[e,c+half],[e,c-half]]:[[e,c-half],[e,c+half]];gable(...p,[e,c,ridge],h,'catRomanGable');
   for(const j of [-1,1]){const corner=[C+i*half,c+j*half,h],endN=[C,c+j*half,ridge],endT=[C+i*half,c,ridge],center=[C,c,ridge];roof([corner,endN,center],half,60);roof([corner,endT,center],half,60);}
  }
  // The actual transept ends project beyond the aisles and have round-ended eastern chapels.
  function apse(x,y,r,z,eave,peak,style='catRomanLow'){const N=12,arc=i=>[x+r*Math.cos(-Math.PI*i/N),y+r*Math.sin(-Math.PI*i/N)];for(let i=0;i<N;i++){const p=arc(i),q=arc(i+1);wall(p,q,z,eave,i%2===0?style:'catBlank');roof([[...p,eave],[...q,eave],[x,y,peak]],2*r*Math.sin(Math.PI/(2*N)),Math.hypot(r,peak-eave));}}
  apse(C,a,48,mid+23,h,ridge,'catRomanClerestory');apse(C,a,75,0,mid,mid+23,'catRomanApse');
  for(let i=0;i<5;i++){const angle=-Math.PI*(i+.5)/5,x=C+67*Math.cos(angle),y=a+67*Math.sin(angle);ring(x,y,16,0,43,12,'catRomanLow',0);taper(x,y,16,0,43,59,12,'roof',0);}
  for(const x of [C-148,C-102,C+102,C+148])apse(x,c-half,18,0,53,69);
  // Romanesque western mass: broad lower volume, buttress strips, no Gothic towers.
  for(const i of [-1,1]){const e=C+i*outer,m=C+i*73,x=C+i*half;walls(Math.min(e,m),b-1,25,14,low,'catRomanLow','catRomanFront');walls(Math.min(m,x),b-1,25,14,mid,'catRomanLow','catRomanFront');roof([[e,b+13,low],[e,b-1,low],[m,b-1,mid-16],[m,b+13,mid-16]],14,Math.hypot(25,mid-16-low));roof([[m,b+13,mid],[m,b-1,mid],[x,b-1,mid+23],[x,b+13,mid+23]],14,34);}
  box(C-48,b-12,96,26,h,['catRomanFront','catBlank','catBlank','catBlank'],0,cap);gabled(C-48,b,96,14,h,ridge,true,'catRomanGable');
  for(const x of [C-96,C-48,C+48,C+96])box(x-3,b+9,6,7,x===C-48||x===C+48?119:62,'catBlank',0,cap);
  // Octagonal five-storey crossing tower, alternating arches and cornices.
  ring(C,c,47,146,193,8,'catRomanBelfry');
  for(let i=0;i<5;i++){const z=193+i*31,rad=44-i*3.2;ring(C,c,rad,z,z+27,8,'catRomanBelfry');ring(C,c,rad+2,z+27,z+31,8,'catRomanTrim');}
  taper(C,c,33,0,348,405,8,'roof');
 }else if(s.type===3){
  const l=-332,r=492,y=-130,d=174,h=91,ridge=148,towerW=106;
  // The uninterrupted hall wings meet a central municipal belfry; no religious plan.
  for(const [a,b] of [[l,C-towerW/2],[C+towerW/2,r]]){
   walls(a,y,b-a,d,h,'catHallSide','catHallFacade');gabled(a,y,b-a,d,h,ridge,false);
   for(const Y of [y,y+d-5]){box(a,Y,b-a,5,7,'catHallCornice',h,cap);for(let x=a+4;x<b-5;x+=14)box(x,Y,8,5,7,'catBlank',h+7,cap);}
   for(const x of [a+9,b-9])for(const yy of [y+8,y+d-8]){ring(x,yy,7,60,117,8,'catHallLancet');taper(x,yy,8,0,117,139,8);}
   // Repeated narrow vertical pilasters correspond to the facade rhythm.
   const n=Math.max(1,Math.round((b-a)/31));for(let j=1;j<n;j++){const x=a+(b-a)*j/n;for(const Y of [y-3,y+d]){box(x-1.7,Y,3.4,3,87,'catHallCornice',0,cap);if(j%2===0)box(x-2.6,Y,5.2,3,9,'catHallCornice',0,cap);}}
   for(const Y of [y-4,y+d]){box(a,Y,b-a,4,3,'catHallCornice',43,cap);box(a,Y,b-a,4,3,'catHallCornice',h-5,cap);}
  }
  walls(C-towerW/2,y,towerW,d,h,'catHallSide','catHallFacade');gabled(C-towerW/2,y,towerW,d,h,ridge,false);
  box(C-towerW/2,-95,towerW,145,151,['catHallPortal','catHallSide','catHallSide','catHallSide'],0,cap);
  box(C-48,-91,96,137,6,'catHallCornice',151,cap);box(C-39,-72,78,99,75,'catHallBelfry',157,cap);
  for(const x of [C-37,C+37])for(const yy of [-70,25])box(x-3,yy-3,6,6,76,'catHallCornice',157,cap);
  box(C-43,-76,86,107,6,'catHallCornice',232,cap);box(C-33,-62,66,79,54,'catHallClock',238,cap);
  box(C-39,-68,78,91,5,'catHallCornice',292,cap);
  for(const x of [C-33,C+33])for(const yy of [-62,17]){ring(x,yy,7,238,314,8,'catHallLancet');taper(x,yy,8,0,314,344,8);}
  ring(C,-23,27,297,321,8,'catHallBelfry');taper(C,-23,29,0,321,379,8);
 }else if(s.type===4){
  // Early Gothic: elongated square-ended choir, crossing lantern, four openwork-inspired towers.
  const a=-674,b=22,c=-368,half=42,outer=75,h=145,ridge=187,arm=174,lo=62;
  for(const [u,v] of [[a,c-half],[c+half,b]]){
   box(C-half,u,2*half,v-u,h,['catBlank','catLaonClerestory',u===a?'catLaonEnd':'catBlank','catLaonClerestory'],0,cap);gabled(C-half,u,2*half,v-u,h,ridge,true,'catBlank');
   for(const i of [-1,1]){const e=C+i*outer,m=C+i*half;walls(Math.min(e,m),u,outer-half,v-u,lo,'catLaonAisle','catLaonAisle');roof([[e,v,lo],[e,u,lo],[m,u,lo+28],[m,v,lo+28]],v-u,44);
    // Same 48-unit bay count as the window materials. Supports sit on the boundaries, never in the window centres.
    const n=Math.max(1,Math.round((v-u)/48));for(let j=1;j<n;j++){const y=u+(v-u)*j/n;
     for(const [w,d,z,H,offset] of [[15,13,0,12,4],[12,10,12,29,3],[9,8,41,24,2],[8,7,65,12,1]]){const X=e+i*offset;box(X-w/2,y-d/2,w,d,H,'catBlank',z,cap);}
     const X=e+i*1; taper(X,y,5,0,77,85,4,'stone',Math.PI/4);
     // A shallow single flying arch links the upper wall to the masonry pier.
     const at=t=>[m+i*(outer-half+1)*t,108-30*t+6*Math.sin(Math.PI*t)];
     for(let k=0;k<8;k++){const [x0,z0]=at(k/8),[x1,z1]=at((k+1)/8);for(const d of [-2.7,2.7]){let p=[x0,y+d,z0],q=[x1,y+d,z1];if(px(p)>px(q))[p,q]=[q,p];if(px(p)<px(q))face([p,q,[q[0],q[1],q[2]+5],[p[0],p[1],p[2]+5]],stone(Math.hypot(x1-x0,z1-z0),5));}face([[x0,y-3,z0+5],[x1,y-3,z1+5],[x1,y+3,z1+5],[x0,y+3,z0+5]],cap);}
    }}
  }
  box(C-arm,c-half,2*arm,2*half,h,['catLaonNave','catLaonEnd','catLaonNave','catLaonEnd'],0,cap);
  for(const i of [-1,1]){const e=C+i*arm,x=C+i*half;for(const j of [-1,1]){const y=c+j*half;roof([[e,y,h],[x,y,h],[x,c,ridge],[e,c,ridge]],arm-half,59);const p=[C+i*half,c+j*half,h],n=[C,c+j*half,ridge],t=[C+i*half,c,ridge],m=[C,c,ridge];roof([p,n,m],half,59);roof([p,t,m],half,59);}const p=i===1?[[e,c+half],[e,c-half]]:[[e,c-half],[e,c+half]];gable(...p,[e,c,ridge],h,'catLaonGable');}
  // Deep western mass with three individually framed doors and sculptural relief.
  box(C-74,b-9,148,19,145,['catLaonFront','catLaonAisle','catBlank','catLaonAisle'],0,cap);
  for(const x of [C-48,C,C+48]){
   box(x-18,b+10,36,9,40,'catBlank',0,cap);portal(x,b+19,23,17,12,true);
   gable([x-18,b+19],[x+18,b+19],[x,b+19,54],40,'catLaonGable');
   roof([[x-18,b+19,40],[x-18,b+9,40],[x,b+9,54],[x,b+19,54]],10,23);roof([[x+18,b+9,40],[x+18,b+19,40],[x,b+19,54],[x,b+9,54]],10,23);
   for(const k of [-1,1]){box(x+k*16-1.4,b+19,2.8,2,35,'catBlank',0,cap);figure(x+k*16,b+21.5,31,.55);}
  }
  // Raised colonnettes and the projecting stone rim of the rose window.
  for(const x of [C-70,C-25,C+25,C+70]){box(x-2,b+10,4,3,68,'catBlank',56,cap);figure(x,b+14,58,.92);}
  for(const z of [55,121,139])box(C-74,b+10,148,3,2.5,'catBlank',z,cap);
  const rz=145*.62,ry=b+11,R=23;for(let j=0;j<20;j++){const pt=(k,r,Y)=>[C+r*Math.cos(k*Math.PI/10),Y,rz+r*Math.sin(k*Math.PI/10)];face([pt(j,R,ry),pt(j+1,R,ry),pt(j+1,R+2,ry),pt(j,R+2,ry)],stone(7,2));}
  function laonTower(x,y,w,base,top){
   // The upper octagonal silhouette is a real open gallery on four sides.
   const side=w*.84,hs=top-base,deckZ=base+6,upper=top-13,depth=4;
   box(x-w/2,y-w/2,w,w,base,'catLaonTower',0,cap);
   box(x-w/2-2,y-w/2-2,w+4,w+4,4,'catBlank',base,cap);
   box(x-side/2,y-side/2,side,side,2,'catBlank',base+4,stone(side,side,'catGalleryInterior'));
   const opening=side-13,leaf=opening/2-1.8,rise=leaf*.85,spring=upper-deckZ-rise-6;
   for(const i of [-1,1])for(const j of [-1,1]){
    const offset=j*(leaf/2+1.8);
    archFrame(x+offset,y+i*(side/2-depth/2),0,leaf,depth,deckZ,spring,rise,2,true,upper);
    archFrame(x+i*(side/2-depth/2),y+offset,1,leaf,depth,deckZ,spring,rise,2,true,upper);
   }
   for(const i of [-1,1])for(const j of [-1,1]){
    const X=x+i*(side/2-2),Y=y+j*(side/2-2);
    box(X-3,Y-3,6,6,upper-deckZ,'catBlank',deckZ,cap);
    // Laon's corner turrets are slender and stepped, not four opaque full-height blocks.
    ring(X,Y,4.7,base+4,deckZ+14,8,'catBlank');ring(X,Y,3.6,deckZ+14,upper-4,8,'catBlank');
    ring(X,Y,4.5,upper-4,upper+3,8,'catBlank');taper(X,Y,5,0,upper+3,top+14,8);
    figure(X,Y,deckZ+4,.48);
   }
   box(x-side/2-2,y-side/2-2,side+4,side+4,4,'catBlank',upper,stone(side,side,'catDeck'));
   for(const i of [-1,1]){box(x-side/2,y+i*(side/2-1.4)-1.4,side,2.8,7,'catBlank',upper+4,cap);box(x+i*(side/2-1.4)-1.4,y-side/2,2.8,side,7,'catBlank',upper+4,cap);}
  }
  for(const x of [C-49,C+49])laonTower(x,b-22,48,174,292);
  for(const x of [C-148,C+148])laonTower(x,c,42,156,251);
  box(C-32,c-32,64,64,50,'catLaonTower',174,cap);box(C-34,c-34,68,68,5,'catBlank',224,cap);taper(C,c,46,0,229,253,4,'roof',Math.PI/4);
 }else if(s.type===5||s.type===6){
  const gothic=s.type===6,a=gothic?-195:-54,b=45,half=gothic?35:25,h=gothic?49:29,r=gothic?80:47;
  // The nave's end walls are masonry and raised windows; only the western
  // entrance has a wooden portal, independent of the bell tower and roof.
  const side=gothic?'catLaonAisle':'catRomanLow';
  const end=gothic?'catParishRear':'catBlank';
  box(-half,a,2*half,b-a,h,['catBlank',side,end,side],0,cap);
  gabled(-half,a,2*half,b-a,h,r,true,gothic?'catLaonGable':'catBlank');
  if(!gothic){
   const rad=18;for(let i=0;i<8;i++){const p=j=>[rad*Math.cos(-Math.PI*j/8),a+rad*Math.sin(-Math.PI*j/8)];wall(p(i),p(i+1),0,23,'catRomanLow');roof([[...p(i),23],[...p(i+1),23],[0,a,38]],8,24);}
   box(-14,b-12,28,21,44,'catBlank',0,cap);portal(0,b+9,16,13,8,false);
   box(-15,b-13,30,23,2.5,'catBlank',44,cap);box(-13,b-12,26,21,20.5,'catRomanBelfry',46.5,cap);gabled(-13,b-12,26,21,67,81,true,'catRomanGable');
  }else{
   const n=Math.max(1,Math.round((b-a)/48));for(const i of [-1,1])for(let j=1;j<n;j++){const y=a+(b-a)*j/n;box(i*half-4,y-3.5,8,7,h-3,'catBlank',0,cap);taper(i*half,y,4.8,0,h-3,h+7,4,'stone',Math.PI/4);}
   box(-22,b-42,44,54,50,'catBlank',0,cap);portal(0,b+12,25,21,14,true);
   box(-22,b-42,44,54,32,['catParishTowerWindow','catBlank','catBlank','catBlank'],50,cap);
   box(-22,b-42,44,54,30,'catLaonBelfry',82,cap);box(-25,b-45,50,60,4,'catBlank',112,cap);
   const corners=[[-25,b-45,116],[25,b-45,116],[25,b+15,116],[-25,b+15,116]];for(let i=0;i<4;i++){const p=corners[i],q=corners[(i+1)%4];roof([p,q,[0,b-15,167]],Math.hypot(q[0]-p[0],q[1]-p[1]),58);}
  }
 }
}


const cache197=new Map()
function bounds197(s){
 let p=plan196(s),xs=p.map(e=>e[0]),ys=p.map(e=>e[1]),l=Math.min(...xs),t=Math.min(...ys)
 return {l,t,w:Math.max(...xs)+1-l,h:Math.max(...ys)+1-t}
}
const galleryCache115=new Map();
function sprite199(s){
 const {stone,roof}=cathedralOptions(s);const key=[s.type,cathedralModel(s),s.n,+s.side,+s.extra,s.dir||0,s.towers??(s.type?1:3),s.chapels||0,s.annex||0,stone,roof].join('/')
 const cache=[16,17,18,19,25,26,27,28,29,30,31].includes(s.type)?galleryCache115:cache197,limit=cache===galleryCache115?16:6;
 if(cache.has(key)){const value=cache.get(key);cache.delete(key);cache.set(key,value);return value;}
 const value=model197(s),bytes=m=>m.img.width*m.img.height*4+m.owner.byteLength;
 const budget=(cache===galleryCache115?18:48)*1024*1024;
 let used=[...cache.values()].reduce((sum,m)=>sum+bytes(m),0);
 while(cache.size&&(cache.size>=limit||used+bytes(value)>budget)){const k=cache.keys().next().value;used-=bytes(cache.get(k));cache.delete(k);}
 if(bytes(value)<=budget)cache.set(key,value);return value;
}
function paint196(g,s){
 let {img,l,t,w,h}=sprite199(s)
 g.drawImage(img,l*160,t*160,w*160,h*160)
}
function model197(s,nativeFort=false){
 const {l,t:top,w,h:rows}=nativeFort?{l:-1,t:1,w:3,h:1}:bounds197(s),t=top-2,h=rows+2,q=nativeFort?1:1.5,W=w*160*q,H=h*160*q,img=off(W,H),ctx=img.getContext('2d'),out=ctx.createImageData(W,H),pixel=new Uint32Array(out.data.buffer),depth=new Float32Array(W*H)
 depth.fill(-1)
 const {stone:stoneKind,roof:roofKind}=cathedralOptions(s),stonePalette=CATHEDRAL_STONE[stoneKind],roofPalette=CATHEDRAL_ROOF[roofKind];
 const dir=s.dir||0,red=s.type,towers=s.towers??(red?1:3),textures=new Map(),rand=rng(276),ink='#49392f',light='#eddbba'
 function tex(id,width,height,draw){
 if(textures.has(id))return textures.get(id)
 let a=Math.ceil(width*q),b=Math.ceil(height*q),c=off(a,b).getContext('2d')
 c.scale(a/width,b/height);draw(c,width,height)
 let res={a,b,data:new Uint32Array(c.getImageData(0,0,a,b).data.buffer)}
 textures.set(id,res);return res}
 function solid(color){return tex(color,1,1,g=>{g.fillStyle=color;g.fillRect(0,0,1,1)})}
 function project([x,y,z]){
 let [u,v,height]=projectPoint(x,y,z,dir)
 return [(80+u-l*P)*q,(80+v-t*P)*q,height]}
 function face(points,mat,insetArg=0,explicitUV){
 let m=typeof mat==='string'?solid(mat==='catStone'?stonePalette[2]:mat):mat
 let pts=points.map(project),inset=insetArg||0,uv=explicitUV||(points.length===3?[[0,1],[1,1],[.5,0]]:[[inset,1],[1-inset,1],[1,0],[0,0]])
 for(let j=1;j<pts.length-1;j++){
 let [x,y,z]=pts[0],[b,c,d]=pts[j],[e,f,k]=pts[j+1]
 let x0=Math.max(0,Math.floor(Math.min(x,b,e))),x1=Math.min(W,Math.ceil(Math.max(x,b,e))),y0=Math.max(0,Math.floor(Math.min(y,c,f))),y1=Math.min(H,Math.ceil(Math.max(y,c,f)))
 b-=x;c-=y;e-=x;f-=y;d-=z;k-=z
 let det=b*f-c*e;if(Math.abs(det)<.0001)continue
 let [u,v]=uv[j],[U,V]=uv[j+1]
 for(let iy=y0;iy<y1;iy++){
 let py=iy+.5-y
 for(let ix=x0;ix<x1;ix++){
 let px=ix+.5-x,A=(px*f-py*e)/det,B=(py*b-px*c)/det
 if(A<-.00001||B<-.00001||A+B>1.00001)continue
 let height=z+A*d+B*k,index=iy*W+ix
 if(height<depth[index]-.0001)continue
 let tx=Math.min(m.a-1,Math.max(0,Math.floor(((explicitUV?uv[0][0]:inset)*(1-A-B)+A*u+B*U)*m.a))),ty=Math.min(m.b-1,Math.max(0,Math.floor((explicitUV?uv[0][1]*(1-A-B)+A*v+B*V:1+A*(v-1)+B*(V-1))*m.b)))
 let col=m.data[ty*m.a+tx]
 if(col>>>24){depth[index]=height;pixel[index]=col}
 }
 }
 }}
 function surface(g,W,H,colors,size=4){
 g.fillStyle=colors[0];g.fillRect(0,0,W,H)
 for(let y=0;y<H;y+=size)for(let x=-rand()*size*2;x<W;){
 let len=size*(1+rand()*1.85)
 g.fillStyle=colors[1+Math.floor(rand()*(colors.length-1))];g.fillRect(x,y,len-.55,size-.48);x+=len}
 g.strokeStyle=ink;g.lineWidth=1.5;g.strokeRect(0,0,W,H)}
 function material(w,h,style='plain'){
 w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h))
 return tex(style+':'+w+'/'+h,w,h,(g,W,H)=>{
 if(style.startsWith('cat')){drawCathedralMaterial(g,W,H,style,stonePalette,roofKind,roofPalette);return;}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function line(x,y,u,v,c=ink,b=1){g.strokeStyle=c;g.lineWidth=b;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 function disk(x,y,r,c,b=ink){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();g.strokeStyle=b;g.lineWidth=1;g.stroke()}
 function belt(y){rect(0,y,W,3.8,light);line(0,y,W,y);line(0,y+4,W,y+4,ink,1.9)}
 function arch(x,b,w,h,door=false){
 for(let f of [1,.82,.67]){
 let a=w*f*.5,y=b-h+(1-f)*w*.7
 g.beginPath();g.moveTo(x-a,b);g.lineTo(x-a,y+1.5*a);g.quadraticCurveTo(x-a,y+a*.55,x,y);g.quadraticCurveTo(x+a,y+a*.55,x+a,y+1.5*a);g.lineTo(x+a,b);g.closePath();g.fillStyle=f===1?'#9b8064':f===.82?light:door?'#5c3927':'#34393b';g.fill();g.strokeStyle=ink;g.lineWidth=1.4;g.stroke()}
 line(x,b,x,b-h+w*.34,door?ink:light,1.6)
 for(let i of [.22,.52])line(x-w*.32,b-h*i,x+w*.32,b-h*i,door?'#301e16':'#a59276')
 }
 function rose(x,y,r){g.save();g.translate(x,y);g.scale(.81,1.22);x=y=0;
 disk(x,y,r,light);disk(x,y,r*.88,'#303a43')
 for(let j=0;j<12;j++){let a=j*Math.PI/6,u=Math.cos(a),v=Math.sin(a)
 line(x,y,x+u*r*.87,y+v*r*.87,light,1.5);disk(x+u*r*.68,y+v*r*.68,r*.11,'#783f36',light)}
 disk(x,y,r*.22,light);disk(x,y,r*.12,ink);g.restore()}
 if(style.startsWith('roof')){
 if(s.type===1){drawCathedralMaterial(g,W,H,'catRoof'+(style==='roof1'?1:0),stonePalette,roofKind,roofPalette);return;}
 let lit=style==='roof1'
 surface(g,W,H,red?(lit?['#773c2b','#b86240','#b56443','#ad5c3b','#c7734c']:['#5e3227','#91432e','#984e37','#a25639']):(lit?['#42434a','#656976','#747581','#706e74','#7c7c82']:['#333640','#505361','#565967','#5e6069']),4)
 for(let x=8;x<W;x+=36){line(x,0,x,H,'#24191960',1.3);line(x+1.5,0,x+1.5,H,'#ffe9c54d',1)}
 line(0,2,W,2,red?'#df9975':'#bcb6a6',2);line(0,H-2,W,H-2,ink,2);return}
 surface(g,W,H,s.type===1?stonePalette:['#a68b70','#d1ba98','#dbc3a3','#ccb391','#e3ccab','#cfba9e'],4.6)
 if(style==='plain')return
 let m=W/2
 belt(2);belt(H-6)
 if(style==='front'){
 if(H<80){arch(m,H,Math.min(W*.46,28),H*.58,true)
 for(let i of [-1,1])arch(m+i*W*.33,H*.68,Math.min(14,W*.18),H*.45)
 return}
 arch(m,H,Math.min(W*.66,50),H*.42,true);rose(m,H*.35,Math.min(W*.32,H*.19))
 belt(H*.565)
 for(let i of [3,W-8]){rect(i,0,6,H,light);line(i+5,0,i+5,H,ink,2)}
 }else if(style==='tower'){
 for(let j of [-1,1]){arch(m+j*W*.215,H*.305,W*.34,H*.25);arch(m+j*W*.215,H*.56,W*.32,H*.18)}
 belt(H*.335);belt(H*.59);arch(m,H,W*.69,H*.31,true)
 }else if(style==='gable'){arch(m,H*.91,Math.min(15,W*.2),H*.62)}
 else{
 let arcade=style==='gallery',num=Math.max(1,Math.round(W/(arcade?19:red?33:39)))
 for(let j=0;j<num;j++){
 let x=W*(j+.5)/num,d=W/num
 arch(x,arcade?H:H*.78,Math.min(arcade?20:25,d*.76),H*(arcade?.87:.65),arcade)
 if(!arcade&&j>0){rect(x-d/2-2,0,5,H,light);line(x-d/2+3,0,x-d/2+3,H,ink,1.6)}
 }
 }
 })}
 function box(x,y,w,d,h,style='plain',z=0,cap='#99816b'){
 let a=[[x,y+d],[x+w,y+d],[x+w,y],[x,y]]
 for(let j=0;j<4;j++){
 let p=a[j],b=a[(j+1)%4]
 if(project([...p,0])[0]>=project([...b,0])[0])continue
 face([[...p,z],[...b,z],[...b,z+h],[...p,z+h]],material(j%2?d:w,h,Array.isArray(style)?style[j]:style))}
 face(a.map(p=>[...p,z+h]),cap)}
 function hall(x,y,w,d,h,pitch,along=true,style='wall',end='wall',z=0){
 box(x,y,w,d,h,[along?end:style,along?style:end,style,along?style:end],z)
 let L=along?d:w,B=along?w:d,H=h+z
 if(pitch>27){
 if(along)box(x+w/2-1.6,y,3.2,d,3,'plain',H+pitch-1,red?'#ce8669':'#a79c83')
 else box(x,y+d/2-1.6,w,3.2,3,'plain',H+pitch-1,red?'#ce8669':'#a79c83')
 }
 let at=(u,v,t)=>along?[x+v,y+d-u,H+t]:[x+u,y+v,H+t]
 for(let j of [0,1]){
 let a=j*B,b=B/2
 face([at(0,a,0),at(L,a,0),at(L,b,pitch),at(0,b,pitch)],material(L,Math.hypot(B/2,pitch),'roof'+((j+dir+(along?1:0))%2)))
 let u=j*L
 face([at(u,0,0),at(u,B,0),at(u,b,pitch)],material(B,pitch,pitch>20?'gable':'plain'))}
 }
 function cone(x,y,width,z,h,n=8){
 let p=i=>[x+width*Math.cos(2*Math.PI*i/n),y+width*Math.sin(2*Math.PI*i/n),z]
 for(let i=0;i<n;i++)face([p(i),p(i+1),[x,y,z+h]],h>65?["#413939","#302e36","#67646a","#424049"][i%4]:material(width,h,'roof'+(i<n/2?1:0)))}
 function spire(x,y,z,h,w){
 box(x-w/2,y-w/2,w,w,h*.28,'wall',z);cone(x,y,w*.72,z+h*.28,h*.72)
 box(x-1,y-1,2,2,10,'plain',z+h-2);box(x-5,y-1,10,2,2,'plain',z+h+2)}
 function tower(x,y,h,w){
 box(x-w/2,y-w/2,w,w,h,'tower')
 box(x-w/2-2,y-w/2-2,w+4,w+4,6,'plain',h,'#796955')
 for(let i of [-1,1])for(let j of [-1,1]){
 let a=x+i*(w/2-2),b=y+j*(w/2-2)
 box(a-3,b-3,6,6,h+12);cone(a,b,5,h+12,14,4)}
 box(x-w*.35,y-w*.35,w*.7,w*.7,2,'plain',h+6,'#584941')
 for(let i=-1;i<2;i++)for(let j of [-1,1]){
 box(x+i*w/4-3,y+j*(w/2-2)-2,6,4,7,'plain',h+5)
 box(x+j*(w/2-2)-2,y+i*w/4-3,4,6,7,'plain',h+5)}}
 // Unités du plan : 160 unités pour 25 m. Réservations inchangées.
 let cross=-160*(s.n+1),north=cross-(s.extra?320:160)
 if(nativeFort){buildFortification(s,{face,material,box});}
 else if(isFixedMonument(s.type)){buildFixedMonument(s,{face,material,box},cathedralRoofShade);}
 else if(!red){
 if(cathedralModel(s)==='reims')buildReims(s,{face,material,box},cathedralRoofShade);else buildCathedral(s,{face,material,box});
 }else{
 // Église et cloître : modèle médian de 66 × 19 m et galeries de 36 × 38 m.
 let y=s.n===1?(s.side?-365:-318):s.n===2?-390:-522,join=s.side?-359:Math.max(y+38,-324)
 hall(-29,y,58,32-y,65,41,true,'wall','front')
 for(let i of [-1,1]){
 hall(i*44-17,y+57,34,-y-25,33,16)
 for(let j=y+72;j<17;j+=43)box(i*60-3,j-4,6,8,40)}
 hall(-56,join-29,112,58,54,30,false,'wall','front')
 if(towers&1)spire(0,join,99,47,19)
 if(towers&2)tower(-20,2,91,35)
 if(s.side){
 // Quatre appentis d'un seul tenant. Les arêtes des angles sont partagées.
 let L=61,R=304,T=-330,B=-100,D=27
 let x1=L+D,x2=R-D,y1=T+D,y2=B-D
 box(L,T,R-L,D,24,'gallery')
 box(L,y2,R-L,D,24,'gallery')
 for(let x of [L,x2])box(x,y1,D,y2-y1,24,'gallery')
 const ring=(a,b,c,d,z)=>[[a,b,z],[c,b,z],[c,d,z],[a,d,z]]
 let outer=ring(L,T,R,B,38),inner=ring(x1,y1,x2,y2,24)
 for(let j=0;j<4;j++){
 let k=(j+1)%4
 face([inner[j],inner[k],outer[k],outer[j]],material(j%2?B-T:R-L,Math.hypot(D,14),'roof'+((j+dir)%4<2?1:0)),D/(j%2?B-T:R-L))
 if(project(outer[j])[0]<project(outer[k])[0])face([outer[j],outer[k],[...outer[k].slice(0,2),24],[...outer[j].slice(0,2),24]],material(j%2?B-T:R-L,14,'plain'))
 }
 let cx=(L+R)/2,cy=(T+B)/2
 const bedW=(x2-x1-34)/2,bedD=(y2-y1-34)/2
 for(let x of [x1+8,cx+9])for(let y of [y1+8,cy+9]){
 box(x,y,bedW,bedD,2,'plain',0,'#767a48')
 for(let j=0;j<3;j++)box(x+4,y+4+j*(bedD-8)/3,bedW-8,(bedD-8)/3-3,3,'plain',2,'#939154')}
 box(cx-9,cy-9,18,18,8,'plain',0,'#6a8786')
 }
 if(s.extra){
 let end=s.side?423:207
 hall(33,join-32,end-33,60,73,36,false,'wall','front')
 
 spire(end-65,join,105,42,18)}
 if(s.annex&1){hall(-198,-191,86,215,41,31);hall(-129,-172,80,42,29,18,false,'gallery')}
 if(s.annex&2){
 if(s.side)hall(296,-330,67,332,46,30,true,'wall','front')
 if(s.side)hall(59,-96,268,94,42,33,false)
 else hall(54,-58,309,76,42,29,false)
 box(289,s.side?-79:-38,14,16,85)}
 }
 ctx.putImageData(out,0,0)
 // Inverser la projection pour retrouver la rangée porteuse du pixel visible.
 const owner=new Uint16Array(W*H),ranges=[]
 let first=H,last=0
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 let i=y*W+x
 if(depth[i]<0)continue
 let row=bandIndex(groundDepth((y+.5)/q,depth[i]))
 owner[i]=row+1
 if(!ranges[row])ranges[row]=[y,y]
 ranges[row][1]=y
 if(y<first)first=y
 last=y
 }
 return {img,l,t,w,h,owner,ranges,q,first:first/q,last:(last+1)/q}
}

const FORT_PROFILES=Object.freeze({3:Object.freeze({width:14,height:26}),4:Object.freeze({width:20,height:42}),5:Object.freeze({width:26,height:55})});
function fortLinkRank(a,b){if(!FORT_PROFILES[a]||!FORT_PROFILES[b])throw Error('Invalid masonry rank');return Math.min(a,b);}
const FORT_STONES=Object.freeze(['limestone','pale','sandstone','granite','brick']);
const FORT_ROOFS=Object.freeze(['terrace','slate','tile','copper']);
function fortAppearance(value={}){return {stone:FORT_STONES.includes(value?.stone)?value.stone:'limestone',roof:FORT_ROOFS.includes(value?.roof)?value.roof:'terrace'};}
function validFortAppearance(value){return !!value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>k==='stone'||k==='roof')&&FORT_STONES.includes(value.stone)&&FORT_ROOFS.includes(value.roof);}
function buildFortification(spec,{face,material,box}){
 const {kind,rank,links,passage='ns'}=spec;
 if(!FORT_PROFILES[rank]||!['wall','square','round','gate'].includes(kind)||!['ns','ew'].includes(passage))throw Error('Invalid fortification');
 const {roof:cover}=fortAppearance(spec);
 const cap='catStone',blank='catBlank',cornice='catCivilCornice';
 const used=new Set();for(const {dx,dy,rank:r} of links){if(![-1,0,1].includes(dx)||![-1,0,1].includes(dy)||!dx&&!dy||used.has(`${dx},${dy}`)||!FORT_PROFILES[r]||r>rank)throw Error('Invalid link');used.add(`${dx},${dy}`);}
 const deck=(w,d)=>material(w,d,'catDeck');
 function slab(poly,z,Z,style=blank,upper=poly,top=cap){
  for(let i=0;i<poly.length;i++){
   const j=(i+1)%poly.length,a=poly[i],b=poly[j],A=upper[i],B=upper[j];
   if(a[0]<b[0]||A[0]<B[0])face([[...a,z],[...b,z],[...B,Z],[...A,Z]],material(Math.max(.1,Math.hypot(b[0]-a[0],b[1]-a[1]),Math.hypot(B[0]-A[0],B[1]-A[1])),Z-z,typeof style==='function'?style(i):style));
  }
  // Triangulated planar top supports polygonal towers and corners.
  // One continuous UV system for the entire walkway; never repeat a full tile on each triangle.
  if(upper.length===4)face(upper.map(p=>[...p,Z]),top,0,[[0,1],[1,1],[1,0],[0,0]]);
  else {
   const c=[upper.reduce((n,p)=>n+p[0],0)/upper.length,upper.reduce((n,p)=>n+p[1],0)/upper.length,Z],xs=upper.map(p=>p[0]),ys=upper.map(p=>p[1]),l=Math.min(...xs),t=Math.min(...ys),w=Math.max(...xs)-l,h=Math.max(...ys)-t;
   const uv=p=>[(p[0]-l)/w,(p[1]-t)/h];
   for(let i=0;i<upper.length;i++){const a=upper[i],b=upper[(i+1)%upper.length];face([c,[...a,Z],[...b,Z]],top,0,[uv(c),uv(a),uv(b)]);}
  }
 }
 function segment(a,b,w,h){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-u[1],u[0]];
  const point=(t,v)=>[a[0]+u[0]*t+n[0]*v,a[1]+u[1]*t+n[1]*v];
  const strip=(l,r,v,V)=>[point(l,V),point(r,V),point(r,v),point(l,v)];
  const half=w/2;
  slab(strip(0,L,-half-1,half+1),0,5,'catMilitaryStone');
  slab(strip(0,L,-half,half),5,h-3,blank);
  slab(strip(0,L,-half-.8,half+.8),h-3,h,cornice,undefined,deck(L,w));
  for(const s of [-1,1]){
   const v=s<0?-half:-half+ w-3,V=v+3;
   slab(strip(0,L,v,V),h,h+3,cornice);
   const count=Math.max(1,Math.round(L/14)),step=L/count,m=step*.53;
   for(let i=0;i<count;i++){const c=(i+.5)*step;slab(strip(c-m/2,c+m/2,v,V),h+3,h+9,blank);}
  }
 }
 function roofFacet(p,w,d){const [a,b,c]=p,u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2];if(u[0]*v[1]-u[1]*v[0]<0){nx=-nx;ny=-ny;}face(p,material(w,d,'catRoof'+(-nx-.65*ny>=0?1:0)));}
 function squareTower(x,y,w,h){
  box(x-w/2-1,y-w/2-1,w+2,w+2,6,'catMilitaryStone',0,cap);
  box(x-w/2,y-w/2,w,w,h-8,'catMilitarySlit',6,cap);
  const R=w/2+2;
  // Individual deep consoles carry an overhanging gallery; gaps remain open.
  for(const sign of [-1,1])for(let i=0;i<Math.max(3,Math.round(w/8));i++){
   const n=Math.max(3,Math.round(w/8)),u=-w/2+(i+.5)*w/n;
   box(x+u-1.6,y+sign*w/2-2.5,3.2,5,7,'catMilitaryCorbel',h-9,cap);
   box(x+sign*w/2-2.5,y+u-1.6,5,3.2,7,'catMilitaryCorbel',h-9,cap);
  }
  box(x-R,y-R,2*R,2*R,5,cornice,h-2,deck(w,w));
  if(cover!=='terrace'){
   const r=R-.8,z=h+3,peak=z+Math.min(31,w*.72),p=[[x-r,y-r,z],[x+r,y-r,z],[x+r,y+r,z],[x-r,y+r,z]];
   for(let i=0;i<4;i++)roofFacet([p[i],p[(i+1)%4],[x,y,peak]],2*r,Math.hypot(r,peak-z));
   box(x-.7,y-.7,1.4,1.4,3,blank,peak,cap);return;
  }
  // Recessed access hatch, with surrounding low curb, instead of an empty uniform terrace.
  box(x-w*.22,y+w*.08,w*.24,w*.22,2.5,cornice,h+3,'#65564b');
  for(const s of [-1,1]){
   box(x-R,y+s*(R-1.5)-1.5,2*R,3,3,blank,h+3,cap);
   box(x+s*(R-1.5)-1.5,y-R+3,3,2*R-6,3,blank,h+3,cap);
   const m=Math.max(2,Math.round(w/10));for(let i=0;i<m;i++){
    const v=-R+(i+.5)*2*R/m,M=Math.min(5,w/m*.65);
    box(x+v-M/2,y+s*(R-1.5)-1.5,M,3,6,blank,h+6,cap);
    if(i>0&&i<m-1)box(x+s*(R-1.5)-1.5,y+v-M/2,3,M,6,blank,h+6,cap);
   }
  }
 }
 function roundTower(x,y,r,h,allowCover=true){
  const n=20,ring=R=>Array.from({length:n},(_,i)=>[x+R*Math.cos(-i*Math.PI*2/n),y+R*Math.sin(-i*Math.PI*2/n)]);
  slab(ring(r+1),0,6,'catMilitaryStone',ring(r));slab(ring(r),6,h-4,i=>i%3===0?'catMilitarySlit':'catBlank');
  const outer=ring(r+3.1),inner=ring(r-.8);
  for(let i=0;i<n;i+=2){const j=(i+1)%n;slab([inner[i],inner[j],ring(r+.2)[j],ring(r+.2)[i]],h-12,h-8,'catMilitaryCorbel',[inner[i],inner[j],outer[j],outer[i]]);slab([inner[i],inner[j],outer[j],outer[i]],h-8,h,cornice);}
  slab(outer,h,h+3,cornice,undefined,deck(r*2,r*2));
  if(allowCover&&cover!=='terrace'){
   const z=h+3,peak=z+Math.min(32,r*1.65);for(let i=0;i<n;i++)roofFacet([[...outer[i],z],[...outer[(i+1)%n],z],[x,y,peak]],2*(r+3.1)*Math.sin(Math.PI/n),Math.hypot(r+3.1,peak-z));
   box(x-.65,y-.65,1.3,1.3,3,blank,peak,cap);return;
  }
  box(x-r*.32,y-r*.27,r*.42,r*.42,2.5,cornice,h+3,'#65564b');
  const P=ring(r+1.6),Q=ring(r-1.5);
  for(let i=0;i<n;i++){const j=(i+1)%n,poly=[P[i],P[j],Q[j],Q[i]];slab(poly,h+3,h+6,blank);if(i%2===0)slab(poly,h+6,h+12,blank);}
 }
 const {width:w,height:h}=FORT_PROFILES[rank];
 for(const {dx,dy,rank:r} of links){const p=FORT_PROFILES[r];let a=[0,0];if(kind==='gate'){
  // No curtain across the traffic axis. Diagonal connections are filtered by the adapter.
  if(passage==='ns'?!dx:!dy)continue;
  a=passage==='ns'?[dx*29,0]:[0,dy*29];
 }
 segment(a,[dx*80,dy*80],p.width,p.height);
 }
 if(kind==='wall'){
  if(!links.length){segment([-26,0],[26,0],w,h);}
  else if(links.length!==2||links[0].dx!==-links[1].dx||links[0].dy!==-links[1].dy||links[0].rank!==links[1].rank){
   const R=w*.55;roundTower(0,0,R,Math.max(h,...links.map(l=>FORT_PROFILES[l.rank].height))-1,false);
  }
 }else if(kind==='square')squareTower(0,0,w+16,h+25);
 else if(kind==='round')roundTower(0,0,w*.5+11,h+27);
 else {
  const rot=(x,y)=>passage==='ew'?[-y,x]:[x,y];
  const B=(x,y,W,D,H,style,z,top)=>{const a=rot(x,y),b=rot(x+W,y+D);box(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),H,style,z,top);};
  for(const sign of [-1,1]){const [x,y]=rot(sign*29,0);squareTower(x,y,28,h+20);}
  // Clear arch: the masonry begins above the curved extrados, with no solid box in the passage.
  const span=30,top=h+5,N=18;
  for(let i=0;i<N;i++){const l=-span/2+span*i/N,r=l+span/N;const z=17+13*Math.sqrt(Math.max(0,1-(2*((l+r)/2)/span)**2));B(l,-13,r-l,26,top-z,blank,z,cap);}
  B(-15,-15,30,30,3,cornice,top,deck(30,30));
  for(const side of [-1,1]){B(-15,side*13-1.5,30,3,3,blank,top+3,cap);for(const x of [-11,-2.5,6])B(x,side*13-1.5,5,3,6,blank,top+6,cap);}
 }
}


function bands199(m){
 if(m.bands)return m.bands
 let ctx=m.img.getContext('2d'),W=m.img.width
 m.bands=m.ranges.map(([y,end],row)=>{
 let H=end-y+1,img=off(W,H),data=ctx.getImageData(0,y,W,H),buf=new Uint32Array(data.data.buffer)
 for(let i=0;i<buf.length;i++)if(m.owner[y*W+i]!==row+1)buf[i]=0
 img.getContext('2d').putImageData(data,0,0)
 return {img,y:y/m.q,h:H/m.q}
 })
 return m.bands
}

function rotate197(x,y,d){
 return rotateGround(x,y,d||0)
}
function plan196({type,n,side,extra,dir=0,chapels=0,annex=0}){
 if(isFixedMonument(type))return fixedPlan(type).map(([x,y])=>rotate197(x,y,dir));
 let cells=[],add=(x,y,w,h)=>{for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)cells.push([i,j])}
 if(!type){
 add(0,-n-2,2,n+3)
 if(side){add(-1,-n-1,1,1);add(2,-n-1,1,1)}
 for(let i=0;i<n;i++)for(let j of [0,1])if(chapels&(1<<(2*i+j)))add(j?2:-1,-i-1,1,1)
 if(extra)add(0,-n-3,2,1)
 }else{
 add(0,-n-1,1,n+2)
 if(side)add(1,-2,2,2)
 if(annex&1)add(-1,-1,1,2)
 if(annex&2)add(1,0,2,1)
 if(extra)add(side?3:1,-2,1,2)
 }
 return uniqueCells(cells.map(([x,y])=>rotate197(x,y,dir)))
}
