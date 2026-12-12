const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert');
const root=path.resolve(process.argv[2]),prefix='/tec/';
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
const server=http.createServer((q,r)=>{let u=new URL(q.url,'http://localhost').pathname;if(u==='/favicon.ico'){r.writeHead(302,{Location:prefix+'static/icon.png'}).end();return}let file=path.join(root,u.slice(prefix.length));if(!u.startsWith(prefix)){r.writeHead(404).end();return}if(u.endsWith('/'))file=path.join(file,'index.html');if(!fs.existsSync(file)){r.writeHead(404).end();return}r.writeHead(200,{'Content-Type':types[path.extname(file)]||'text/plain'});fs.createReadStream(file).pipe(r)});
server.listen(0,'127.0.0.1',async()=>{let b;try{b=await chromium.launch({...(process.env.USE_EDGE ? {channel:'msedge'} : {}),args:['--disable-gpu']});const p=await b.newPage({reducedMotion:'reduce'});let origin='http://127.0.0.1:'+server.address().port,errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+JSON.stringify(m.location()))});p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
const open=async route=>{let r=await p.goto(origin+prefix+route);assert.equal(r.status(),200)};
const press=(s)=>p.locator(s).evaluate(e=>e.click());
await open('');assert(await p.isVisible('h1'));await press('[data-choice=no]');await p.reload();assert(!await p.isVisible('#cookies'));
await press('.sat2');await p.frameLocator('#quick iframe').locator('#fab').waitFor({state:'attached'});await press('#quick button');
for(const route of ['','solucoes/','projetos/','sobre/','contato/','seguranca/','termos/','privacidade/','cookies/','politica-seguranca/',...['sites','sistemas','aplicativos'].map(x=>'solucoes/'+x+'/'),...['oplinio','kaique','andrea','investment'].map(x=>'projetos/'+x+'/')]){
 await open(route);for(let width of [320,390,768,1440]){await p.setViewportSize({width,height:860});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route+' '+width)}
 for(const a of await p.locator('a[href]').evaluateAll(es=>es.map(e=>e.href))){if(a.startsWith(origin)){const r=await p.request.get(a.split('#')[0]);assert.equal(r.status(),200,a)}}
 if(route.startsWith('projetos/')&&route!=='projetos/'){await press('.expand');await p.frameLocator('iframe').locator('body').waitFor();if(route.includes('kaique')){await p.frameLocator('iframe').locator('#explore').evaluate(e=>e.click());await p.frameLocator('iframe').locator('#dashboard').waitFor()}await press('.expand')}
}
await open('');await p.setViewportSize({width:1440,height:900});await p.evaluate(()=>document.fonts.ready);assert(await p.locator('.brand img').first().evaluate(el=>el.naturalWidth>0));assert.equal(await p.locator('body').evaluate(el=>getComputedStyle(el).fontFamily.split(',')[0]),'Manrope');await p.screenshot({path:process.argv[3]});assert.deepEqual(errors,[]);console.log('17 páginas, 4 larguras, navegação, 4 demos e preferências verificadas.');}catch(e){console.error(e);process.exitCode=1}finally{if(b)await b.close();server.close()}});


