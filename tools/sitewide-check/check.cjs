/* Every-page check for kafka.blog (see README.md here). */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const DIST=path.resolve(__dirname,'../../dist'), ASSETS=process.env.ASSETS, manifest=process.env.FILMS||path.join(__dirname,'films-sample.json');
if(!ASSETS){console.error('Set ASSETS=/path/to/kafka-blog-assests checkout');process.exit(2)}
const W=+process.env.W||1400, H=+process.env.H||1000, mobile=W<700;
const list=fs.readFileSync(process.argv[2],'utf8').trim().split('\n');
const ct=f=>f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.json')?'application/json':'application/octet-stream';
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);
 if(p==='/__proxy/audio/video-manifest.json'){r.writeHead(200,{'content-type':'application/json'});return fs.createReadStream(manifest).pipe(r)}
 if(p.startsWith('/__proxy/assets/')){const f=path.join(ASSETS,p.slice(16));if(fs.existsSync(f)){r.writeHead(200,{'content-type':ct(f)});return fs.createReadStream(f).pipe(r)}}
 let f=path.join(DIST,p);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ct(f)});fs.createReadStream(f).pipe(r)}).listen(0);
(async()=>{const port=srv.address().port;const b=await chromium.launch();
 const out=[];let i=0;
 async function worker(){const ctx=await b.newContext({viewport:{width:W,height:H},isMobile:mobile,hasTouch:mobile});
  await ctx.route('**/*',async route=>{const u=new URL(route.request().url());if(u.hostname==='localhost')return route.continue();
   if(u.hostname==='assets.kafka.blog'){const f=path.join(ASSETS,u.pathname);if(fs.existsSync(f))return route.fulfill({path:f,contentType:ct(f)});}
   if(/\.(png|jpe?g|webp|gif|mp4|mp3|woff2?)$/i.test(u.pathname)||u.hostname!=='assets.kafka.blog')return route.fulfill({status:404,body:''});
   return route.fulfill({status:404,body:''})});
  while(i<list.length){const p=list[i++];const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push((e.stack||e.message).split('\n').slice(0,3).join(' | ').slice(0,300)));
   let res;try{await pg.goto('http://localhost:'+port+p,{waitUntil:'domcontentloaded',timeout:15000});
    res=await Promise.race([pg.waitForTimeout(3500).then(()=>pg.evaluate(()=>{const pr=document.querySelector('.prose,.post-body');const main=document.querySelector('#kview,main,.main-inner')||document.body;
      return {prose:!!pr, proseText:pr?pr.innerText.trim().length:-1, proseH:pr?pr.offsetHeight:-1, mainText:main.innerText.trim().length, body:document.body.innerText.trim().length, links:[...document.querySelectorAll('a[href]')].filter(a=>a.offsetParent&&a.getBoundingClientRect().height>20).length, seps:document.querySelectorAll('.kvid-sep').length, vids:document.querySelectorAll('.kvid-wrap:not(.kvid-hold)').length, holds:document.querySelectorAll('.kvid-hold').length}})),new Promise(r=>setTimeout(()=>r({hung:true}),15000))]);
   }catch(e){res={err:e.message.slice(0,80)}}
   out.push({p,...res,errs});pg.close().catch(()=>{});if(res&&res.hung){await ctx.close().catch(()=>{});return worker();}}
  await ctx.close();}
 await Promise.all(Array.from({length:8},worker));
 fs.writeFileSync(process.argv[3],JSON.stringify(out));
 const bad=out.filter(x=>x.hung||x.err||(x.errs&&x.errs.length)||(x.prose&&x.proseText<50&&!/\/index\.html$/.test(x.p))||(x.seps||0)!==(x.vids||0)||x.holds);
 console.log(out.length+' pages, '+bad.length+' with problems');bad.slice(0,40).forEach(x=>console.log(' ',x.p,x.hung?'FROZEN':'',x.err||'',(x.errs||[])[0]||'',x.prose&&x.proseText<50?'BLANK POST':''));
 process.exitCode=bad.length?1:0;await b.close();srv.close();process.exit(process.exitCode)})();
