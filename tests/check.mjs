// Böngészős ellenőrzés (headless Chrome, CDP). Futtatás: node tests/check.mjs [t1 t2 ...]  (kell: http.server a 8080-on)
import {spawn} from 'node:child_process';
import {readFileSync, rmSync} from 'node:fs';
const PROF=decodeURIComponent(new URL('../.superpowers/chrome',import.meta.url).pathname);rmSync(PROF,{recursive:true,force:true}); // friss profil: nincs gyorsítótárazott app.js
const BASE='http://127.0.0.1:8080/';
const only=process.argv.slice(2);
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--disable-gpu','--remote-debugging-port=9334','--user-data-dir='+PROF,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws,id=0;const pend={},errs=[];
for(let i=0;i<40&&!ws;i++){try{const p=(await (await fetch('http://127.0.0.1:9334/json')).json()).find(x=>x.type==='page');if(p)ws=new WebSocket(p.webSocketDebuggerUrl);}catch{}await sleep(250);}
if(ws.readyState!==1) await new Promise(r=>ws.onopen=r);
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id]){pend[m.id](m);delete pend[m.id];}if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description);};
const cmd=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
const ev=async x=>{const r=await cmd('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});return r.result.result?.value;};
const go=async(h,ms=2500)=>{await ev(`location.hash=${JSON.stringify(h)}`);await sleep(ms);};
const size=w=>cmd('Emulation.setDeviceMetricsOverride',{width:w,height:900,deviceScaleFactor:1,mobile:w<500});
await cmd('Runtime.enable');await size(1280);await cmd('Page.navigate',{url:BASE+'#/'});await sleep(3500);
let fail=0;const ok=(name,cond,info='')=>{console.log((cond?'PASS ':'FAIL ')+name+(cond?'':'  → '+info));if(!cond)fail++;};
const want=t=>!only.length||only.includes(t);
const BANNED=/bemutat(?!ó$)|demó|demo\b|prototíp|új dizájn|levelező|árak és készlet|éles változat|simplepay|milpay/i;
const ALLOWED=['Debreceni üzlet bemutató','Debreceni áruházunk bemutatója','Bemutató megnyitása','Termék tesztek'];
const visible=async()=>{let t=await ev('document.body.innerText');ALLOWED.forEach(a=>t=t.split(a).join(''));return t;};

if(want('t1')){ // keresés: mind a 8 gyorskereső szó ad találatot
  for(const w of ['babakocsi','autósülés','rugdalózó','etetőszék','mellszívó','kiságy','body','cipő','body hosszú ujjú']){
    await go('#/kereses?q='+encodeURIComponent(w),2000);const n=await ev("document.querySelectorAll('.prod').length");ok('t1 keresés: '+w,n>0,n+' találat');}
}
if(want('t2')){ // nincs bemutató-nyom, csak működő fizetés, valódi bolt köszönője
  for(const h of ['#/','#/szallitas','#/kapcsolat','#/tanacsadas','#/uzleteink','#/torzsvasarlo','#/termek/1242948']){
    await go(h);const t=await visible();const m=t.match(BANNED);ok('t2 tiltott szó nincs: '+h,!m,m&&t.slice(Math.max(0,m.index-40),m.index+40));}
  await go('#/termek/1242948',3500);await ev("addCart(1242948,'27',1)");
  await ev("localStorage.setItem('kb_ship',JSON.stringify('gls'))");await go('#/penztar');
  const pays=async()=>ev("[...document.querySelectorAll('input[name=pay]')].map(e=>e.value).join(',')");
  ok('t2 fizetés házhoz: csak utánvét',(await pays())==='cod',await pays());
  ok('t2 pénztár szövege tiszta',!BANNED.test(await visible()),(await visible()).match(BANNED)?.[0]);
  await ev("document.querySelector('input[name=ship][value=pickup]')?.click()");await sleep(300);
  ok('t2 fizetés átvételnél: csak áruházi, kiválasztva',(await pays())==='store'&&await ev("document.querySelector('input[name=pay]:checked')?.value==='store'"),await pays());
  await ev(`(()=>{const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};s('fn','Kiss Anna');s('fp','+36 30 123 4567');s('fe','anna@example.com');document.querySelector('input[name=terms]').click();window.__h=location.href;})()`);
  await ev("document.querySelector('#coBtn').click()");await sleep(2500);
  const ty=await visible();
  ok('t2 köszönőoldal e-mailes módban nem állítja, hogy megkaptuk',/köszönjük a rendelésed/i.test(ty)&&/amint megérkezik/i.test(ty)&&!/megkaptuk/i.test(ty),ty.slice(0,300));
  ok('t2 köszönőoldal: nincs levelezős szöveg',!BANNED.test(ty),ty.match(BANNED)?.[0]);
  await go('#/termek/1242948',3500);await ev("addCart(1242948,'27',1)");
  await ev("localStorage.setItem('kb_ship',JSON.stringify('gls'));localStorage.setItem('kb_checkout',JSON.stringify({pay:'card'}))");await go('#/penztar');
  ok('t2 régi pay=card nem tör el',(await pays())==='cod'&&await ev("!!document.querySelector('input[name=pay]:checked')"),await pays());
}
if(want('t2')){ // leírás nélküli termékoldal se utaljon bemutatóra
  await go('#/kategoria/660000',3000);const ids=await ev("[...document.querySelectorAll('.prod a[href^=\"#/termek/\"]')].map(a=>a.getAttribute('href')).filter((x,i,l)=>l.indexOf(x)===i).slice(0,30)");
  let found=null;for(const h of ids){await go(h,1500);if(await ev("!!document.querySelector('.desc-later')")){found=h;break;}}
  ok('t2 találtunk leírás nélküli terméket',!!found);
  if(found){const t=await visible();const m=t.match(BANNED);ok('t2 leírás nélküli termékoldal tiszta: '+found,!m,m&&t.slice(Math.max(0,m.index-60),m.index+40));}
}
if(want('t3')){ // ikonmaradványok
  const css=readFileSync(new URL('../assets/style.css',import.meta.url),'utf8');
  for(const s of ['.block .bi','.hero-tile','.mi .icon','.ph-art'])ok('t3 CSS-ből törölve: '+s,!css.includes(s));
  await go('#/');await ev("const q=document.querySelector('#q');q.value='cipő';q.dispatchEvent(new Event('focus'));q.dispatchEvent(new Event('input'))");await sleep(2500);
  ok('t3 kategóriajavaslat: nincs üres négyzet',await ev("document.querySelectorAll('#suggest a[href*=\"kategoria\"]').length>0&&!document.querySelector('#suggest a[href*=\"kategoria\"] span.ph')"));
  ok('t3 kategóriajavaslat: termékfotó',await ev("!!document.querySelector('#suggest a[href*=\"kategoria\"] img')"));
}
if(want('t4')){ // színes szakaszok
  await go('#/');
  ok('t4 szivárványcsík a fejléc alatt',/gradient/.test(await ev("getComputedStyle(document.querySelector('header.site'),'::after').backgroundImage")));
  const und=await ev("[...document.querySelectorAll('nav.main > .wrap > ul > li > a:not(.nav-shop)')].slice(0,5).map(a=>getComputedStyle(a,'::after').backgroundColor)");
  ok('t4 menü aláhúzás színei forognak',new Set(und).size>=4,JSON.stringify(und));
  const bgs=await ev("[...document.querySelectorAll('main section')].map(s=>getComputedStyle(s).backgroundColor).filter(c=>c!=='rgba(0, 0, 0, 0)'&&c!=='rgb(255, 255, 255)')");
  ok('t4 főoldali szakaszok színes sávjai (≥3 eltérő)',new Set(bgs).size>=3,JSON.stringify(bgs));
  await go('#/kategoria/500000');
  ok('t4 terméklista háttere világos',await ev("['rgba(0, 0, 0, 0)','rgb(255, 255, 255)'].includes(getComputedStyle(document.querySelector('main')).backgroundColor)"));
}
if(want('t5')){ // 375 px: nincs vízszintes görgetés
  await size(375);
  for(const h of ['#/','#/kategoria/500000','#/termek/1242948','#/kosar','#/penztar']){await go(h);ok('t5 375px nincs túlcsordulás: '+h,await ev('document.documentElement.scrollWidth<=innerWidth'),await ev('document.documentElement.scrollWidth'));}
  await size(1280);
}
ok('nincs JS-hiba',!errs.length,errs.join(' | '));
ch.kill();process.exit(fail?1:0);
