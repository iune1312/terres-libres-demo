from pathlib import Path
import sys
base=Path(__file__).parent
src=Path(sys.argv[1] if len(sys.argv)>1 else 'delivery0813/Terres-Libres-TL-08.13.html')
dst=Path(sys.argv[2] if len(sys.argv)>2 else 'delivery0814/Terres-Libres-TL-08.14.html')
s=src.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a))
 s=s.replace(a,b)
repl('/* TL-08.13 — local clearing market. Offers remain private property until purchased. */',(base/'employment814.js').read_text()+'\n/* TL-08.13 — local clearing market. Offers remain private property until purchased. */')
# Exclusivity across public teams, employment, construction, anonymous actions and training.
repl("const remaining=h=>Math.max(0,labour(h)-h.labourUsed-(h.e?slots8(h):0)-assigned85(h));","const remaining=h=>Math.max(0,labour(h)-h.labourUsed-(h.e?slots8(h):0)-assigned85(h)-employmentSlots814(h));")
repl("const busy=new Set([...h.training86,...projectCrew86(h).map(w=>w.id)]);\n const unreserved=","const busy=new Set([...h.training86,...projectCrew86(h).map(w=>w.id),...employed814(h)]);\n const unreserved=")
repl("!team.has(id)&&!h.training86.includes(id)&&!projectCrew86(h).some(w=>w.id===id)","!team.has(id)&&!employed814(h).has(id)&&!h.training86.includes(id)&&!projectCrew86(h).some(w=>w.id===id)")
repl("let available=Math.max(0,TLGAME.labour(h)-h.labourUsed-slots8(h)-projects85(h)","let available=Math.max(0,TLGAME.labour(h)-h.labourUsed-slots8(h)-employmentSlots814(h)-projects85(h)")
repl("h.plots.some(p=>job8(p)===i&&!p.stop)))e.teams[i].n++","h.plots.some(p=>job8(p)===i&&!p.stop&&!(employmentOn814(h)&&workSite814(h,p)))))e.teams[i].n++")
repl("hamlet.market813=normalizeMarket813(hamlet,h.market813,geo);","hamlet.market813=normalizeMarket813(hamlet,h.market813,geo);\n  hamlet.employment814=normalizeEmployment814(hamlet,h.employment814,geo);")
repl("}else if(action.type==='market813'){marketAction813(geo,s,action,note);","}else if(action.type==='employment814'){employmentAction814(geo,s,action,note);\n }else if(action.type==='market813'){marketAction813(geo,s,action,note);")
repl("upkeep87(s);const roster=active812(h)?teamRoster812(h):null;tick8(s);if(roster)payroll812(h,roster);","upkeep87(s);beginEmployment814(s,note);const roster=active812(h)?teamRoster812(h):null;tick8(s);if(roster)payroll812(h,roster);")
repl("const covered=served;closeMarket813(h);closeLedgers812(h);h.month++;","const covered=served;closeEmployment814(h,note);closeMarket813(h);closeLedgers812(h);h.month++;")
repl("while(slots8(h)>Math.max(0,labour(h)-assigned85(h)))h.e.teams.find(t=>t.n).n--;","trimEmployment814(h);while(slots8(h)>Math.max(0,labour(h)-assigned85(h)-employmentSlots814(h)))h.e.teams.find(t=>t.n).n--;")
# Private work is never charged against the public industrial team or credited to it.
repl("let pool=budget;if(p.dedicated){","const private814=employmentOn814(h)&&workSite814(h,p),contract814=private814?jobAt814(h,p.parcelId):null;\n if(private814&&!contract814){p.status='Poste privé vacant';continue}\n let pool=budget;if(private814){pool=[];pool[i]=workDays814}else if(p.dedicated){")
repl("e.teams[i].days+=cost;pool[i]-=cost;e.teams[i].xp++;p.lastWorked=h.month","if(!private814){e.teams[i].days+=cost;e.teams[i].xp++}pool[i]-=cost;p.lastWorked=h.month")
# No service fee to the depot for direct paid private work. Preflight inputs and wages together.
repl("const owner=workshopOwner812(h,p),service=owner?Math.ceil(cost/4):0,plan=[],credits=new Map();let total=service;","const owner=workshopOwner812(h,p),direct=owner&&employmentOn814(h),contract=direct?jobAt814(h,p.parcelId):null;\n if(direct&&!contract){p.status='Poste privé vacant';return false}\n const recipient=direct?familyId86(contract.id):0,service=owner?(direct?due814(contract,cost):Math.ceil(cost/4)):0,plan=[],credits=new Map();let total=service;")
repl("if(owner&&cash86(h,0)+service>1000000000){p.status='Plafond du dépôt';return false}","if(owner&&cash86(h,recipient)+service>1000000000){p.status='Plafond du bénéficiaire';return false}")
repl("(owner&&cash86(h,0)+(credits.get(0)||0)+service>1000000000)","(owner&&cash86(h,recipient)+(credits.get(recipient)||0)+service>1000000000)")
repl("if(service)transfer812(h,owner,0,service,'services','other');","if(direct)privatePay814(h,p,cost);else if(service)transfer812(h,owner,0,service,'services','other');")
repl("function payroll812(h,roster){\n if(!active812(h))return;","function payroll812(h,roster){\n if(!active812(h))return;if(employmentOn814(h))return payPublic814(h,roster);")
# UI: private jobs separate from the public team counts, individual skills and map layer.
repl("else if(v==='Métiers'){html=professions86(s)","else if(v==='Métiers'){html=employmentPanel814(s)+professions86(s)")
repl("slots8(h)+' production · '+assigned85(h)+' chantiers · '+TLGAME.remaining(h)+' libres'","slots8(h)+' production publique · '+employmentSlots814(h)+' emplois privés · '+assigned85(h)+' chantiers · '+TLGAME.remaining(h)+' libres'")
repl("if(plot)actions=plotHousehold812(s,plot)+workshopMarket813(h,plot)+builtDetail86(plot)","if(plot)actions=plotHousehold812(s,plot)+plotEmployment814(s,plot)+workshopMarket813(h,plot)+builtDetail86(plot)")
repl("services:'Services de travail'","services:'Travail rémunéré'")
repl("Math.ceil(q.work/4),value=sum8(entries(q.outputs)","(employmentOn814(h)?(jobAt814(h,p.parcelId)?due814(jobAt814(h,p.parcelId),q.work):Math.ceil(q.work/4)):Math.ceil(q.work/4)),value=sum8(entries(q.outputs)")
repl("layer8==='Logements'?'Marché':''","layer8==='Logements'?'Marché':layer8==='Marché'?'Emplois':''")
repl("layer8==='Marché'?' · Lots en vente / transit':' · Parcelles","layer8==='Marché'?' · Lots en vente / transit':layer8==='Emplois'?' · Emplois privés / postes vacants':' · Parcelles")
repl("if(layer8==='Marché'&&marketMap813.has(k)){","if(layer8==='Emplois'&&employmentOn814(h)&&workSite814(h,p)){const j=jobAt814(h,k),X=x*cell+ox,Y=y*cell+oy;g.save();g.fillStyle=j?'#3b5139eb':'#82533deb';g.fillRect(X+3,Y+cell*.76,cell-6,cell*.20);g.fillStyle='#fff3d4';g.font=Math.max(9,cell*.11)+'px Georgia';g.textAlign='center';g.fillText(j?(j.rate?'1 salarié':'À son compte'):h.employment814.paused.includes(k)?'Suspendu':'Poste vacant',X+cell/2,Y+cell*.91,cell-10);g.restore()}\n   if(layer8==='Marché'&&marketMap813.has(k)){")
# v13 saves, untouched older keys.
repl("const KEY='tl0813.solo.saves.v12',V11_KEY=","const KEY='tl0814.solo.saves.v13',V12_KEY='tl0813.solo.saves.v12',V11_KEY=")
repl("VERSION=12,MAX=100","VERSION=13,MAX=100")
repl("![1,2,3,4,5,6,7,8,9,10,11,VERSION].includes","![1,2,3,4,5,6,7,8,9,10,11,12,VERSION].includes")
repl("raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V11_KEY);version=11}","raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V12_KEY);version=12}if(raw===null){raw=storage.getItem(V11_KEY);version=11}")
s=s.replace("const APP_VERSION='TL-08.13'","const APP_VERSION='TL-08.14'").replace('Terres Libres · TL-08.13','Terres Libres · TL-08.14')
dst.write_text(s)
