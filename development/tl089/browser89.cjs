const {chromium,devices}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const fixture=JSON.parse(fs.readFileSync('delivery089/witness89.json','utf8')),ctx=await browser.newContext({...devices['iPhone 13'],defaultViewport:undefined,deviceScaleFactor:2}),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file://'+path.resolve('delivery089/Terres-Libres-TL-08.9.html'));await page.waitForFunction(()=>typeof saveStore!=='undefined'&&typeof renderGame==='function',{timeout:60000});
 const id=await page.evaluate(w=>{const now=new Date().toISOString();const rec={kind:SOLO.TYPE,schemaVersion:8,id:'eeccaa99887766554433221100ffbbaa',revision:1,name:'Ville témoin TL-08.9',createdAt:now,updatedAt:now,world:{id:geo.id,revision:geo.revision},state:w.s};const r=saveStore.importText(JSON.stringify(rec)).save;location.hash='#partie/'+r.id;return r.id},fixture);
 await page.waitForFunction(()=>document.body.classList.contains('tl05-playing'),{timeout:60000});
 await page.evaluate(w=>{gameCenter04={x:w.X,y:w.Y+.5};zoom8=1.8;gameSelection=w.cross;gameTab='Home';renderGame(saveStore.get(gameId));},fixture);
 await page.waitForTimeout(1000);
 const info=await page.evaluate(()=>({version:APP_VERSION,view:[innerWidth,innerHeight],body:document.body.scrollWidth,canvas:[...document.querySelectorAll('canvas')].map(e=>[e.width,e.height]),selection:gameSelection}));
 assert.equal(info.version,'TL-08.9');assert.ok(info.canvas.some(c=>c[0]>0&&c[1]>0));assert.equal(info.selection,fixture.cross);assert.equal(info.body,info.view[0]);assert.deepEqual(errors,[]);
 await page.screenshot({path:'delivery089/TL-08.9-Mobile.jpg',type:'jpeg',quality:88});
 console.log(JSON.stringify({info,errors},null,2));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
