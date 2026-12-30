from pathlib import Path
import sys
base=Path(__file__).parent
src=Path(sys.argv[1] if len(sys.argv)>1 else 'delivery0815/Terres-Libres-TL-08.15.html')
dst=Path(sys.argv[2] if len(sys.argv)>2 else 'delivery0816/Terres-Libres-TL-08.16.html')
s=src.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a))
 s=s.replace(a,b)
repl('/* TL-08.15 — privately financed productive parcels; shared market, jobs, construction and transport. */',(base/'consolidation816.js').read_text()+'\n/* TL-08.15 — privately financed productive parcels; shared market, jobs, construction and transport. */')
# Preserve pending-stock age, old saves get first observation date at next tick.
repl("if(q.c!==undefined)lot.c=amount(q.c);if(q.k!==undefined)lot.k=int8(q.k,0,geo.total-1,'Origine invalide');","if(q.c!==undefined)lot.c=amount(q.c);if(q.k!==undefined)lot.k=int8(q.k,0,geo.total-1,'Origine invalide');if(q.born!==undefined)lot.born=int8(q.born,0,h.month,'Date du lot invalide');")
repl("e.teams.forEach(t=>t.days=0);let delivered=0\n e.cargo=e.cargo.filter(q=>{","e.teams.forEach(t=>t.days=0);let delivered=0,lostTransit816=0;\n if(marketOn813(h)){\n  for(const q of e.cargo)lostTransit816+=ageCargo816(h,q);\n  e.cargo.sort((a,b)=>Number(foodStock816(b.r))-Number(foodStock816(a.r))||a.eta-b.eta||(a.born??0)-(b.born??0));\n  e.cargo=e.cargo.filter(q=>{const d=deliverCargo816(h,q,budget);delivered+=d.delivered;return d.keep});\n }else e.cargo=e.cargo.filter(q=>{")
repl("const ship=(p,o,d=0)=>{const seller=workshopOwner812(h,p);","const ship=(p,o,d=0)=>{if(marketOn813(h)){lostTransit816+=ship816(s,p,o,d);return}const seller=workshopOwner812(h,p);")
# The original public operation mutated the deposit, crop and herd before payment.
# Stage the changes, and use the same local purchase transaction as private production.
repl("let out={},input={},mult=1\n if(t==='agri.field'){","let out={},input={},patch816={},seed816=false\n if(t==='agri.field'){")
repl("if(get8(h,'grain')<2+e.reserve){p.sown=false;p.status='Semences manquantes';continue}p.sown=true;p.status='Semé'","if(!marketOn813(h)&&get8(h,'grain')<2+e.reserve){p.sown=false;p.status='Semences manquantes';continue}patch816.sown=true;seed816=true;p.status='Semé'")
repl("out.fodder=5;p.sown=false;p.soil=Math.min(100,Math.max(20,p.soil+(['beans','peas'].includes(v)?7:-6)))","out.fodder=5;patch816.sown=false;patch816.soil=Math.min(100,Math.max(20,p.soil+(['beans','peas'].includes(v)?7:-6)))")
repl("if(get8(h,'fodder')<feed){p.status='Fourrage manquant';continue}input.fodder=feed\n if(m===1&&p.herd>=2&&p.herd<animals8[v]*p.level)p.herd++\n out.manure=1;if(v==='sheep'&&m===2)out.wool=p.herd*3\n if(['hens','geese'].includes(v))out.eggs=p.herd\n if(['cattle','goats'].includes(v)&&m<8)out.milk=3*p.herd","if(!marketOn813(h)&&get8(h,'fodder')<feed){p.status='Fourrage manquant';continue}input.fodder=feed\n const herd=p.herd+(m===1&&p.herd>=2&&p.herd<animals8[v]*p.level?1:0);patch816.herd=herd;\n out.manure=1;if(v==='sheep'&&m===2)out.wool=herd*3\n if(['hens','geese'].includes(v))out.eggs=herd\n if(['cattle','goats'].includes(v)&&m<8)out.milk=3*herd")
repl("if(q.deposit){p.left-=out[q.deposit];if(t==='land.wood')out={...out,tanin:1}}","if(q.deposit){patch816.left=p.left-out[q.deposit];if(t==='land.wood')out={...out,tanin:1}}")
repl("if(marketOn813(h)&&q){if(!prepareInputs813(h,p,input,cost))continue}","if(marketOn813(h)){\n  const r=q&&primary816(p);if(!private814&&r&&outputRoom816(h,p,r,0,out[r]??out[keys(out)[0]]??1)<(out[r]??out[keys(out)[0]]??1)){p.status='Stock sur site saturé';continue}\n  if(i===0&&t!=='agri.field'&&keys(out).length&&entries(out).every(([r,n])=>!outputRoom816(h,p,canonical84(r),0,n))){p.status='Stock sur site saturé';continue}\n  if(!prepareInputs813(h,p,input,cost,{seed:seed816}))continue\n }")
repl("if(keys(out).length){out=wearOutput87(p,out);ship(p,out,q?.delay||0);p.status=fmt8(out)}","Object.assign(p,patch816);if(keys(out).length){out=wearOutput87(p,out);ship(p,out,q?.delay||0);p.status=fmt8(out)}")
repl("let lost=0;for(let r of ['fish'","let lost=lostTransit816;for(let r of ['fish'")
repl("put8(h,r,-n);lost+=n}\n for(let b of e.neighbors)","put8(h,r,-n);lost+=n;if(n&&marketOn813(h)&&marketGood813(r))goodFlow813(h,r,'lost',n)}\n for(let b of e.neighbors)")
repl("if(marketOn813(h)){if(!prepareInputs813(h,p,input,cost))break}else{if(!entries(input).every","if(marketOn813(h)){const r=primary816(p),n=q.outputs[r]??q.outputs[keys(q.outputs)[0]]??1;if(outputRoom816(h,p,r,0,n)<n||!prepareInputs813(h,p,input,cost))break}else{if(!entries(input).every")
repl("r,n,eta:route8(s,k).months,to:-1,k,seller812:owner","r,n,eta:route8(s,k).months,to:-1,k,seller812:owner,born:h.month")
# Market-accessible reserve is not edible except in sowing, even if reserve is depleted.
repl("function options813(h,r,buyer,publicAllowed=true){","function options813(h,r,buyer,publicAllowed=true,seed=false){")
repl("if(publicAllowed&&stockPublic813(h,r)>0)a.push({r,o:null,owner:0,n:stockPublic813(h,r),c:buyer===0?0:quote813(h,r)});","const available=seed&&r==='grain'?get8(h,r):stockPublic813(h,r);if(publicAllowed&&available>0)a.push({r,o:null,owner:0,n:available,c:buyer===0?0:quote813(h,r)});")
repl("let need=n;const sources=options813(h,r,owner);","let need=n;const sources=options813(h,r,owner,true,opts.seed===true);")
repl("for(const x of options813(h,canonical84(r),owner)){const q=Math.min(left,availableSale813(h,x,owner));cost+=q*x.c;left-=q;if(!left)break}\n  if(left)return false;\n }\n return cost<=cash86(h,owner)&&(!plan.margin","for(const x of options813(h,canonical84(r),owner,true,plan.patch.sown===true)){const q=Math.min(left,availableSale813(h,x,owner));cost+=q*x.c;left-=q;if(!left)break}\n  if(left)return false;\n }\n return cost<=cash86(h,owner)&&(!plan.margin")
repl("{job:j,out:output,allowPending:true,allowLoss:!a.margin}","{job:j,out:output,allowPending:true,allowLoss:!a.margin,seed:a.patch.sown===true}")
repl("(priv&&kind8(p)==='agri.field'&&!p.sown&&m<=2&&p.v!=='fallow'?{grain:2}:priv&&job8(p)===1&&p.herd?{fodder:Math.ceil(p.herd/2)}:{})","(kind8(p)==='agri.field'&&!p.sown&&m<=2&&p.v!=='fallow'?{grain:2}:job8(p)===1&&p.herd?{fodder:Math.ceil(p.herd/2)}:{})")
# A persistent by-product like bran must not block saleable flour production forever.
repl("if((i>=2&&pending.n)||(i===0&&keys(plan.out).length&&pending.n>=120))","if((i>=2&&primaryPending816(h,p))||(i===0&&keys(plan.out).length&&pending.n>=120))")
repl("if(enterpriseSite815(h,p)){if(job8(p)>=2&&openPrivate813(h,p))return false}else if(openPrivate813(h,p))return false;","if(enterpriseSite815(h,p)){if(job8(p)>=2&&primaryPending816(h,p))return false}else if(primaryPending816(h,p))return false;")
repl("if(owner&&!opts.allowPending&&openPrivate813(h,p))","if(owner&&!opts.allowPending&&primaryPending816(h,p))")
# Explicit player purchases may deliberately override the automatic reserve, never physical capacity.
repl("while(slots8(h)>Math.max(0,labour(h)-assigned85(h)-employmentSlots814(h)))h.e.teams.find(t=>t.n).n--;","while(slots8(h)>Math.max(0,labour(h)-assigned85(h)-employmentSlots814(h)))(marketOn813(h)?publicReduction816(h):h.e.teams.find(t=>t.n)).n--;")
repl("}else html=box8('Vivres avant consommation',","}else html=balance816(s)+box8('Vivres avant consommation',")
# v15 migration, never overwrite old storage key.
repl("const KEY='tl0815.solo.saves.v14',V13_KEY=","const KEY='tl0816.solo.saves.v15',V14_KEY='tl0815.solo.saves.v14',V13_KEY=")
repl("VERSION=14,MAX=100","VERSION=15,MAX=100")
repl("![1,2,3,4,5,6,7,8,9,10,11,12,13,VERSION].includes","![1,2,3,4,5,6,7,8,9,10,11,12,13,14,VERSION].includes")
repl("raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V13_KEY);version=13}","raw=storage.getItem(KEY);if(raw===null){raw=storage.getItem(V14_KEY);version=14}if(raw===null){raw=storage.getItem(V13_KEY);version=13}")
s=s.replace("const APP_VERSION='TL-08.15'","const APP_VERSION='TL-08.16'").replace('Terres Libres · TL-08.15','Terres Libres · TL-08.16')
dst.write_text(s)
