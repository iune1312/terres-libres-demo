from pathlib import Path
import sys
base=Path(__file__).parent
src=Path(sys.argv[1] if len(sys.argv)>1 else 'delivery088/Terres-Libres-TL-08.8.html')
dst=Path(sys.argv[2] if len(sys.argv)>2 else 'delivery089/Terres-Libres-TL-08.9.html')
s=src.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
repl('function drawGround(g,s,courts=makeUrbanCourts(s),transparent=false){',(base/'fabric89.js').read_text()+'\nfunction drawGround(g,s,courts=makeUrbanCourts(s),transparent=false){')
# Independent side margins: previous code recomputed the centre and silently
# discarded the asymmetric party-wall / alley constraints.
repl('let span=Math.min(b-a,fp.span);a=(P-span)/2;b=a+span;', '''const leftParty=compatible(s,x,y,startDir),rightParty=compatible(s,x,y,endDir);
 let span=Math.min(b-a,fp.span);
 if(!rural&&!noble&&!tower&&level>=3&&(leftParty||rightParty)){
  if(leftParty&&rightParty&&level>=5)span=b-a;
  const slack=b-a-span;
  a+=leftParty&&!rightParty?0:rightParty&&!leftParty?slack:slack/2;
 }else a+=(b-a-span)/2;
 b=a+span;''')
# Align the end-segment wall at the plot edge; no random setback at party joins.
repl("let localSetback=setback+(morph&&i%3===1?2+seedAt(x,y,i+17)%4:0);","let localSetback=setback+(morph&&i%3===1&&!(i===0&&leftParty)&&!(i===count-1&&rightParty)?2+seedAt(x,y,i+17)%4:0);")
# Full/junction edge treatment replaces naive lot paving.
repl("""if(surface.coverage==='parcel'&&surface.material==='paved'){fillBox(g,X,Y,P,P,stone);g.fillStyle='#c6b99b30';g.fillRect(X,Y,P,P);}
   else if(hasFrontages(c)){for(let q of roadFrontageLayout(s,x,y)){let b=footprint(q);fillBox(g,b.l-2,b.t-2,b.r-b.l+4,b.b-b.t+4,soil);}}""","streetGround89(g,s,x,y);")
repl("let f=front(s,x,y),rural=c.family==='rural';groundPatch(g,X+1,Y+1,P-2,P-2,surface.material,seed);","let f=front(s,x,y),rural=c.family==='rural';groundPatch(g,X+(rural?1:0),Y+(rural?1:0),P-(rural?2:0),P-(rural?2:0),surface.material,seed);homeFront89(g,s,x,y);")
repl("""let [u,v]=DIRS[f.dir],X=(x+.5)*P,Y=(y+.5)*P,roadCell=neighbor(s,x,y,f.dir),p0=[X+u*P*.43,Y+v*P*.43],p1=[X+u*P,Y+v*P];
  g.lineCap='butt';g.strokeStyle=groundFill(g,parcelSurface(s,x,y).access);g.lineWidth=h.family==='rural'?9:14;g.beginPath();g.moveTo(...p0);g.lineTo(...p1);g.stroke();
  if(h.family!=='rural'&&parcelSurface(s,x+u,y+v).material==='paved'){g.strokeStyle=stone;g.lineWidth=13;g.beginPath();let bx=X+u*(P*.5+7),by=Y+v*(P*.5+7);g.moveTo(bx-v*P/2,by-u*P/2);g.lineTo(bx+v*P/2,by+u*P/2);g.stroke();}""","streetThreshold89(g,s,x,y,f.dir,parcelSurface(s,x,y));")
# Align actual gate access without drawing spurs for every civic outer cell.
repl("if(!n?.mon87||!MON87[n.mon87.type].root)continue;const q=n.mon87,[dx,dy]=DIRS[d];if(PORT88[q.type]){if(portEdge(portData88({type:q.type,mon87:q}),(d+4)%8)!=='land')continue}else if(q.x!==x+dx||q.y!==y+dy||(4+2*q.dir)%8!==(d+4)%8)continue;","if(!n?.mon87||!monumentEdge89(s,x,y,d))continue;const q=n.mon87,[dx,dy]=DIRS[d];if(!PORT88[q.type]&&n.legacyRole!=='gate'&&(q.x!==x+dx||q.y!==y+dy||(4+2*q.dir)%8!==(d+4)%8))continue;")
# A full square border is only an edge against a non-public neighbor; use the
# same street fabric on built frontages and avoid duplicated dark kerbs.
repl("if(isPlace(n)||isRoad(n)&&linked(s,x+u,y+v,(d+4)%8))continue;","if(isPlace(n)||isRoad(n)&&linked(s,x+u,y+v,(d+4)%8)||urbanHouse89(n)&&front(s,x+u,y+v).dir===(d+4)%8)continue;")
repl("const urban=d.family==='civil'||d.kind==='plan'||d.kind==='fort'||c.paved88||['court','paved','gate','road','well'].includes(role);\n groundPatch(g,x*P,y*P,P,P,urban?'paved':'gravel',seedAt(x,y,430))","const material=heritageSurface89(s,x,y,c);\n groundPatch(g,x*P,y*P,P,P,material,seedAt(x,y,430))")
# Preserve explicit yard ground policy rather than dropping it on conversion.
repl("cells[i]={kind:'yard',ownerRoad:ri,side,landOwner:'commun',rural:family04(p)==='rural'};","cells[i]={kind:'yard',ownerRoad:ri,side,landOwner:'commun',rural:family04(p)==='rural',surfacePolicy:surface04(p)};")
repl('return {legacy88,portDefs:','return {inspectFabric89,legacy88,portDefs:')
# Gate orientation belongs to the actual historic module, not the parent plan.
repl("let legacyRole=null;if(big?.kind==='plan'){const role=OLD88.parts(p.type,p.mon87.dir).find(q=>!q.spec&&q.at[0]===x-a.x&&q.at[1]===y-a.y);legacyRole=role?.role??null}","let legacyRole=null,legacyRoleDir=null;if(big?.kind==='plan'){const role=OLD88.parts(p.type,p.mon87.dir).find(q=>!q.spec&&q.at[0]===x-a.x&&q.at[1]===y-a.y);legacyRole=role?.role??null;legacyRoleDir=role?.dir??null}")
repl("legacy88:!!big,legacyRole,paved88,mon87:","legacy88:!!big,legacyRole,legacyRoleDir,paved88,mon87:")
# Local read-only inspector in the existing parcel dossier: no new save fields.
repl("function detail04(s,p){",(base/'dossier89.js').read_text()+'\nfunction detail04(s,p){')
repl("return box8(p.type==='maison'?'Habitat et densité':p.type==='chemin'?'Voirie':'Place publique',body)","return box8(p.type==='maison'?'Habitat et densité':p.type==='chemin'?'Voirie':'Place publique',body)+fabricDetail89(s,p)")
# Save schema is still v8, because all changes are projections of existing records.
s=s.replace('TL-08.8','TL-08.9')
dst.write_text(s)
