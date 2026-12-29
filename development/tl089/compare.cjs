const fs=require('fs'),vm=require('vm'),{createCanvas}=require('@napi-rs/canvas');
const file=process.argv[2]||'delivery088/Terres-Libres-TL-08.8.html',witness=process.argv[3]||'delivery089/witness89.json';
const ctx=vm.createContext({console,structuredClone,crypto:require('node:crypto').webcrypto,localStorage:{getItem(){return null}},document:{getElementById:()=>({}),createElement:()=>createCanvas(1,1),documentElement:{style:{setProperty(){}}},body:{dataset:{}},addEventListener(){}},window:{addEventListener(){}},location:{protocol:'file:',hash:''},Math,Date,JSON,Uint8Array,URL,Blob,setTimeout,clearTimeout,performance,witness:JSON.parse(fs.readFileSync(witness,'utf8'))});
for(const m of fs.readFileSync(file,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1].replace(/;render\(\);\s*$/,';'),ctx,{filename:file});
const run=code=>vm.runInContext(code,ctx,{timeout:180000});
run(`prepareTerrain();var v89=document.createElement('canvas');v89.width=1600;v89.height=1150;var state89=TLGAME.normalize(geo,witness.s);gameCenter04={x:witness.X+.1,y:witness.Y-.45};zoom8=2.1;gameGrid=false;drawSettlement(v89,state89,witness.key,TLGAME.reachable(geo,state89.parcelId,state89.hamlet.plots),'local')`);
fs.writeFileSync('delivery089/TL-08.9-Avant.jpg',run('v89').toBuffer('image/jpeg',92));
