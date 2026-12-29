from pathlib import Path
import sys
base=Path(__file__).parent
src=Path(sys.argv[1] if len(sys.argv)>1 else 'delivery0810/Terres-Libres-TL-08.10.html')
dst=Path(sys.argv[2] if len(sys.argv)>2 else 'delivery0811/Terres-Libres-TL-08.11.html')
s=src.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
repl('const TLGAME=(()=>{',(base/'growth811.js').read_text()+'\nconst TLGAME=(()=>{')
repl('normalizeProjects85(geo,result,h.projects85,h.defaultPriority85);','normalizeProjects85(geo,result,h.projects85,h.defaultPriority85);\n  hamlet.growth811=normalizeGrowth811(hamlet,h.growth811,geo);')
repl('const result=normalizeContract86(s,p,j,usedWorkers);if(work87)',"""const result=normalizeContract86(s,p,j,usedWorkers);
   if(p.growth811!==undefined){
    const ops={new:null,density:'upgrade',family:'family',frontage:'frontage',trade:'trade',annex:'module'};
    check8(Object.hasOwn(ops,p.growth811)&&result.building==='maison'&&result.owner>0&&result.phase!=='planned'&&(result.work87?.op??null)===ops[p.growth811],'Origine de chantier privé invalide');
    result.growth811=p.growth811;
   }
   if(work87)""")
repl("}else if(action.type==='project85'){apply86(geo,s,action,note);","}else if(action.type==='growth811'){setGrowth811(geo,s,action,note);\n }else if(action.type==='project85'){apply86(geo,s,action,note);")
# The original invitation routine is reused exactly, including stock and labour.
start=s.index("const cost=inviteCost(s.character);assert(!h.pending")
end=s.index("}else if(action.type==='month')",start)
raw=s[start:end].strip()
s=s[:start]+"    inviteHousehold811(geo,s);\n"+s[end:]
repl(' function step(geo,state,action){',' function inviteHousehold811(geo,s){const h=s.hamlet;\n  '+raw+'\n }\n function step(geo,state,action){')
repl("}else if(action.type==='month'){upkeep87(s);","""}else if(action.type==='month'){
    if(h.growth811.migration&&h.month%3===0&&h.morale>=70&&!h.pending&&remaining(h)>=2&&h.stock.food>=population(h)+inviteCost(s.character)+4&&(!h.e.past.length||h.e.past[0].food>=h.e.past[0].need)){
     try{inviteHousehold811(geo,s);note(h,'Accueil automatique : invitation financée.')}catch(e){}
    }
    upkeep87(s);""")
repl("while(slots8(h)>Math.max(0,labour(h)-assigned85(h)))h.e.teams.find(t=>t.n).n--;  }else fail('Action inconnue.');","while(slots8(h)>Math.max(0,labour(h)-assigned85(h)))h.e.teams.find(t=>t.n).n--;\n   return normalize(geo,scheduleGrowth811(geo,s,note,covered===need));\n  }else fail('Action inconnue.');")
# Distinguish automated commissioning in actual job dossier.
repl("let html='<p><strong>'+esc(PROJECT85.phases[j.phase])","let html=(j.growth811?'<p>Initiative privée · '+esc(GROWTH811[j.growth811])+'</p>':'')+'<p><strong>'+esc(PROJECT85.phases[j.phase])")
repl("content+=box8('Réserves familiales',","content+=growthPanel811(geo,s);content+=box8('Réserves familiales',")
repl("if(plot)actions=builtDetail86(plot)","if(!plot&&!project&&!home)actions=permitPanel811(geo,s,selected)+actions;\n if(plot)actions=builtDetail86(plot)")
# Existing manual parcel actions can supersede an authorization; the permit is
# consumed when any project begins on the land to avoid stale re-development.
repl("j.phase='active';note(h,'Chantier ouvert", "j.phase='active';if(!j.work87&&h.growth811)h.growth811.permits=h.growth811.permits.filter(n=>n!==k);note(h,'Chantier ouvert")
repl("const KEY='tl0810.solo.saves.v9',V8_KEY=","const KEY='tl0811.solo.saves.v10',V9_KEY='tl0810.solo.saves.v9',V8_KEY=")
repl('VERSION=9,MAX=100','VERSION=10,MAX=100')
repl('![1,2,3,4,5,6,7,8,VERSION].includes','![1,2,3,4,5,6,7,8,9,VERSION].includes')
repl('raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V8_KEY);version=8}','raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V9_KEY);version=9}if(raw===null){raw=storage.getItem(V8_KEY);version=8}')
repl("layer8==='Travail'?'Passages':''","layer8==='Travail'?'Passages':layer8==='Passages'?'Croissance':''")
repl("if(layer8==='Travail'&&p&&job8(p)>=0){",'''if(layer8==='Croissance'){
    const j=projectAt85(h,k),allowed=permits811(h).includes(k)&&!p&&!j;
    if(allowed||j?.growth811){
     const X=x*cell+ox,Y=y*cell+oy;
     g.save();g.fillStyle=allowed?'#aecea944':'#e6b96c35';g.fillRect(X+2,Y+2,cell-4,cell-4);
     g.strokeStyle=allowed?'#d1e4af':'#e7b970';g.lineWidth=Math.max(1.5,cell*.025);g.setLineDash(allowed?[cell*.09,cell*.05]:[]);g.strokeRect(X+3,Y+3,cell-6,cell-6);g.setLineDash([]);
     if(cell>=58){g.font=Math.max(10,cell*.12)+'px Georgia';g.textAlign='center';g.fillStyle='#253329d9';g.fillRect(X+5,Y+5,cell-10,cell*.19);g.fillStyle='#fff4d8';g.fillText(allowed?'Habitat privé':progress85(j)+' % · privé',X+cell/2,Y+cell*.19,cell-14)}
     g.restore();
    }
   }
   if(layer8==='Travail'&&p&&job8(p)>=0){''')
repl("esc(h.name)+' · Parcelles de 25 × 25 m'","esc(h.name)+(layer8==='Croissance'?' · Vert : terrain autorisé · Or : chantier privé':' · Parcelles de 25 × 25 m')")
s=s.replace('TL-08.10','TL-08.11')
dst.write_text(s)
