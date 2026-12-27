const fs=require('fs'),assert=require('assert/strict');const root=process.argv[2]||'.',path=require('path'),read=name=>fs.readFileSync(path.join(root,name),'utf8'),html=read('Terres-Libres-TL-07.4.html'),scripts=x=>[...x.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);const [terrain,app]=scripts(html),TL06=Function(terrain+';return TL06')(),world=TL06.rasterizeWorld();
const solo=app.slice(app.indexOf('const SOLO=(()=>{'),app.indexOf('// Persist only the founding intent'));const SOLO=Function(solo+';return SOLO')();const geo={id:TL06.ID,revision:TL06.REV,total:TL06.N*TL06.N,inspect:k=>TL06.inspect(world,k)};
const values=new Map();let rejectWrite=false;const storage={getItem:k=>values.has(k)?values.get(k):null,setItem:(k,v)=>{if(rejectWrite)throw Error('quota');values.set(k,v)}};let i=0,t=0;const deps={makeId:()=> (++i).toString(16).padStart(32,'0'),now:()=>new Date(1760000000000+t++*1000).toISOString()};const s=SOLO.store(storage,geo,deps);const land=TL06.idx(160,160),water=TL06.idx(0,0);assert(!geo.inspect(land).water);assert(geo.inspect(water).water);
let count=0;function test(label,fn){fn();count++;console.log('PASS',label)}
let a,b,c;
test('registre vide et création d’une partie',()=>{assert.equal(s.list().length,0);a=s.create('  Olaberri  ',land);assert.equal(a.name,'Olaberri');assert.equal(a.state.parcelId,land);assert.equal(a.state.character,null);assert.equal(a.revision,1)});
test('parties indépendantes et reprise après réinitialisation',()=>{b=s.create('Mendiburu',land);assert.notEqual(a.id,b.id);const other=SOLO.store(storage,geo,deps);assert.deepEqual(other.get(a.id),a);assert.equal(other.list().length,2)});
test('modification sans écraser un autre emplacement',()=>{let updated=s.update(a.id,1,'Olaberri 2',land);assert.equal(updated.revision,2);assert.equal(updated.createdAt,a.createdAt);assert.deepEqual(s.get(b.id),b);a=updated});
test('révision concurrente refusée',()=>assert.throws(()=>s.update(a.id,1,'Ancienne édition',land),/autre onglet/));
test('refus de l’eau, parcelle hors limites et nom invalide',()=>{for(const k of [water,-1,102400,1.5])assert.throws(()=>s.create('Invalide',k));assert.throws(()=>s.create('  ',land));assert.throws(()=>s.create('x'.repeat(61),land));assert.equal(s.list().length,2)});
test('export JSON fidèle',()=>assert.deepEqual(JSON.parse(s.exportText(a.id)),a));
test('import dupliqué crée une copie sans écraser',()=>{const r=s.importText(s.exportText(a.id));assert(r.duplicate);c=r.save;assert.notEqual(c.id,a.id);assert.equal(c.state.parcelId,a.state.parcelId);assert.deepEqual(s.get(a.id),a)});
test('import depuis un autre navigateur',()=>{const empty=new Map(),other=SOLO.store({getItem:k=>empty.get(k)??null,setItem:(k,v)=>empty.set(k,v)},geo,deps);assert.deepEqual(other.importText(s.exportText(a.id)).save,a);assert.equal(other.list().length,1)});
test('refus du JSON arbitraire, ancien schéma, monde incompatible, état futur',()=>{const variants=['{bad','{}',JSON.stringify({...a,schemaVersion:9}),JSON.stringify({...a,world:{id:'OTHER',revision:1}}),JSON.stringify({...a,state:{...a.state,character:{id:'x'}}}),JSON.stringify({...a,state:{...a.state,parcelId:water}})];for(const v of variants)assert.throws(()=>s.importText(v));assert.equal(s.list().length,3)});
test('refus de sauvegarde trop volumineuse',()=>assert.throws(()=>s.importText(' '.repeat(65537)),/volumineux/));
test('échec de stockage préserve les anciennes parties',()=>{const raw=values.get(SOLO.KEY);rejectWrite=true;assert.throws(()=>s.create('Quota',land),/pas été écrite/);rejectWrite=false;assert.equal(values.get(SOLO.KEY),raw)});
test('registre corrompu jamais écrasé',()=>{const raw=values.get(SOLO.KEY);values.set(SOLO.KEY,'not JSON');assert.throws(()=>s.create('No',land),/illisible/);assert.equal(values.get(SOLO.KEY),'not JSON');values.set(SOLO.KEY,raw)});
test('suppression ciblée et refus de révision périmée',()=>{assert.throws(()=>s.remove(a.id,1));s.remove(c.id,c.revision);assert.equal(s.get(c.id),null);assert.deepEqual(s.get(a.id),a);assert.deepEqual(s.get(b.id),b)});
test('HTML autonome, moteur géographique byte-identique, parcours CRUD présent',()=>{const old=read('Terres-Libres-TL-07.2.html');assert.equal(scripts(html)[0],scripts(old)[0]);for(const code of scripts(html))new Function(code);for(const token of ['Créer et sauvegarder la partie','Importer une sauvegarde JSON','Reprendre','Exporter cette partie','TL-00.1','TL-06.2B'])assert(html.includes(token));assert.equal(html,read('index.html'))});
const cultureSource=app.slice(app.indexOf('const TLCULT=(()=>{'),app.indexOf('const SOLO=(()=>{'));
const TLCULT=Function('TL06',cultureSource+';return TLCULT')(TL06);
test('toutes les parcelles terrestres ont un contexte normalisé et toutes les eaux en sont dépourvues',()=>{
 const dominant=new Map(),mixed=new Set();let n=0;
 for(let k=0;k<world.water.length;k++){
  const p=TLCULT.context(world,k);
  if(world.water[k]){assert.equal(p,null);continue}
  n++;assert.equal(p.parcelId,k);assert.equal(p.mapId,TLCULT.ID);assert.equal(p.revision,1);
  assert.equal(p.influences.reduce((s,i)=>s+i.weight,0),100);
  assert.equal(new Set(p.influences.map(i=>i.id)).size,4);
  assert(p.influences.every(i=>Number.isInteger(i.weight)&&i.weight>=0&&i.weight<=100));
  assert.equal(p.dominantId,p.influences[0].id);
  assert(p.influences.every((i,j,a)=>j===0||a[j-1].weight>=i.weight));
  dominant.set(p.dominantId,(dominant.get(p.dominantId)||0)+1);
  if(p.influences[1].weight>=25)mixed.add(p.dominantId);
 }
 assert.equal(n,world.counts.land);assert.equal(dominant.size,4);assert(mixed.size>=3);
 console.log('  Parcelles terrestres et dominantes :',n,Object.fromEntries(dominant));
});
test('contexte stable et rejets de parcelles ou de monde incompatibles',()=>{
 assert.deepEqual(TLCULT.context(world,land),TLCULT.context(TL06.rasterizeWorld(),land));
 for(const k of [-1,102400,1.3,water])assert.equal(TLCULT.context(world,k),null);
 assert.equal(TLCULT.context({...world,revision:99},land),null);
});
test('le rendu culturel masque exactement les eaux',()=>{
 const px=TLCULT.overlayPixels(world);assert.equal(px.length,4*world.water.length);
 for(let k=0;k<world.water.length;k++)assert.equal(px[k*4+3],world.water[k]?0:190);
 const p=TLCULT.context(world,land),c=TLCULT.CULTURES;
 for(let j=0;j<3;j++)assert(Math.abs(px[land*4+j]-p.influences.reduce((s,i)=>s+c.find(v=>v.id===i.id).rgb[j]*i.weight/100,0))<=.5);
});
test('interoperabilité réelle du registre TL-07.2 et TL-07.4',()=>{
 const oldApp=scripts(read('Terres-Libres-TL-07.2.html'))[1];
 const old=Function(oldApp.slice(oldApp.indexOf('const SOLO=(()=>{'),oldApp.indexOf('// Persist only the founding intent'))+';return SOLO')();
 const m=new Map(),ls={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
 const v1=old.store(ls,geo,deps),record=v1.create('Ancienne partie',land);
 const v2=SOLO.store(ls,geo,deps);
 assert.equal(old.KEY,SOLO.KEY);assert.deepEqual(v2.get(record.id),record);
 const raw=ls.getItem(SOLO.KEY);const before=TLCULT.context(world,record.state.parcelId);
 assert.equal(ls.getItem(SOLO.KEY),raw);assert.deepEqual(v2.get(record.id),record);
 const updated=v2.update(record.id,record.revision,'Partie reprise',land);assert.deepEqual(v1.get(record.id),updated);
 assert.deepEqual(TLCULT.context(world,updated.state.parcelId),before);
 assert.equal(updated.state.culture,null);
});
test('aucune identité culturelle ou civilisation fictive inscrite dans le registre',()=>{
 assert.equal(a.state.culture,null);assert.equal(a.state.hamlet,null);assert.equal(a.state.character,null);
 assert(!SOLO.store(storage,geo,deps).exportText(a.id).includes('TLCULT'));
 for(const token of ['layerNatural','layerCulture','cultureLegend','Influences culturelles','ni une appartenance imposée'])assert(html.includes(token));
});
console.log(count+' contrôles OK');
