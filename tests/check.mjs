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
const BANNED=/bemutat(?!ó$)|demó|demo\b|prototíp|új dizájn|levelező|árak és készlet|éles változat|hamarosan/i;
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
  ok('t2 fizetés házhoz: minden mód, áruházi nélkül',(await pays())==='card,apple,google,barion,transfer,milpay,cod',await pays());
  ok('t2 pénztár szövege tiszta',!BANNED.test(await visible()),(await visible()).match(BANNED)?.[0]);
  await ev("document.querySelector('input[name=ship][value=pickup]')?.click()");await sleep(300);
  ok('t2 fizetés átvételnél: utánvét nélkül',(await pays())==='card,apple,google,barion,transfer,milpay,store',await pays());
  await ev("document.querySelector('input[name=pay][value=store]').click()");await sleep(300);
  await ev(`(()=>{const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};s('fn','Kiss Anna');s('fp','+36 30 123 4567');s('fe','anna@example.com');document.querySelector('input[name=terms]').click();})()`);
  await ev("document.querySelector('#coBtn').click()");await sleep(1200);
  ok('t2 áttekintés lépés',await ev("location.hash==='#/penztar/attekintes'"),await ev('location.hash'));
  await ev("document.querySelector('#revBtn').click()");await sleep(2500);
  const ty=await visible();
  ok('t2 köszönőoldal: megkaptuk + rendelésszám',/megkaptuk a rendelésed/i.test(ty)&&/Rendelésszám: KB\d{8}/.test(ty),ty.slice(0,300));
  ok('t2 köszönőoldal tiszta',!BANNED.test(ty),ty.match(BANNED)?.[0]);
  await go('#/termek/1242948',3500);await ev("addCart(1242948,'27',1)");
  await ev("localStorage.setItem('kb_ship',JSON.stringify('gls'));localStorage.setItem('kb_checkout',JSON.stringify({pay:'store'}))");await go('#/penztar');
  ok('t2 érvénytelen régi fizetési mód nem tör el',await ev("document.querySelector('input[name=pay]:checked')?.value==='card'"),await ev("document.querySelector('input[name=pay]:checked')?.value"));
}
if(want('t2')){ // leírás nélküli termékoldal se utaljon bemutatóra
  await go('#/kategoria/660000',3000);const ids=await ev("[...document.querySelectorAll('.prod a[href^=\"#/termek/\"]')].map(a=>a.getAttribute('href')).filter((x,i,l)=>l.indexOf(x)===i).slice(0,30)");
  let found=null;for(const h of ids){await go(h,1500);if(await ev("!!document.querySelector('.desc-later')")){found=h;break;}}
  ok('t2 találtunk leírás nélküli terméket',!!found);
  if(found){const t=await visible();const m=t.match(BANNED);ok('t2 leírás nélküli termékoldal tiszta: '+found,!m,m&&t.slice(Math.max(0,m.index-60),m.index+40));}
}
if(want('t3')){ // ikonmaradványok
  const css=readFileSync(new URL('../assets/style.css',import.meta.url),'utf8');
  for(const s of ['.hero-tile','.mi .icon','.ph-art'])ok('t3 CSS-ből törölve: '+s,!css.includes(s));
  await go('#/');
  ok('t3 főoldali csempéken van ikon (10)',await ev("document.querySelectorAll('.blocks .block svg.bi').length")===10,await ev("document.querySelectorAll('.blocks .block svg.bi').length"));
  ok('t3 kategóriaikon csak a főoldali csempéken',await ev("[...document.querySelectorAll('use[href^=\"#c-\"]')].every(u=>u.closest('.blocks'))"));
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
  for(const h of ['#/','#/kategoria/500000','#/termek/1242948','#/kosar','#/penztar','#/babakelengye']){await go(h);ok('t5 375px nincs túlcsordulás: '+h,await ev('document.documentElement.scrollWidth<=innerWidth'),await ev('document.documentElement.scrollWidth'));}
  await size(1280);
}
if(want('t6')){ // kártyás fizetés, fiók, hírlevél, ajándékutalvány
  await go('#/termek/1242948',3500);await ev("addCart(1242948,'27',1)");
  await ev("localStorage.setItem('kb_ship',JSON.stringify('gls'));localStorage.setItem('kb_checkout',JSON.stringify({pay:'card',name:'Kiss Anna',phone:'+36 30 123 4567',email:'anna@example.com',zip:'1111',city:'Budapest',addr:'Fő utca 1.'}))");
  await go('#/penztar');await ev("document.querySelector('input[name=terms]').click();document.querySelector('#coBtn').click()");await sleep(1200);
  await ev("document.querySelector('#revBtn').click()");await sleep(1200);
  ok('t6 kártyás fizetési lépés',await ev("location.hash==='#/penztar/fizetes'&&!!document.querySelector('#cn')"));
  await ev("(()=>{document.querySelector('#cn').value='4111111111111112';document.querySelector('#ce').value='12/29';document.querySelector('#cv').value='123';document.querySelector('#payF').requestSubmit()})()");await sleep(400);
  ok('t6 hibás kártyaszám elutasítva',await ev("location.hash==='#/penztar/fizetes'&&/Érvénytelen kártyaszám/.test(document.querySelector('#payF').innerText)"));
  await ev("(()=>{document.querySelector('#cn').value='4111 1111 1111 1111';document.querySelector('#payF').requestSubmit()})()");await sleep(2600);
  ok('t6 kártyás fizetés → Kifizetve',await ev("location.hash==='#/koszonjuk'&&/Kifizetve/.test(document.querySelector('main').innerText)"));
  await go('#/fiokom');
  await ev("(()=>{const f=document.querySelector('#accReg');f.name.value='Kiss Anna';f.email.value='anna@example.com';f.pw.value='jelszo123';f.terms.checked=true;f.requestSubmit()})()");await sleep(800);
  ok('t6 regisztráció után a fiókban a rendelés látszik',await ev("/Szia, Anna/.test(document.querySelector('main h1').innerText)&&/KB\\d{8}/.test(document.querySelector('.orders')?.innerText||'')"));
  await go('#/hirlevel');await ev("(()=>{const f=document.querySelector('#nlF');f.name.value='Anna';f.email.value='anna@example.com';f.terms.checked=true;f.requestSubmit()})()");await sleep(400);
  ok('t6 hírlevél feliratkozás',await ev("/Köszönjük, Anna/.test(document.querySelector('main').innerText)"));
  await go('#/ajandekutalvany');await ev("document.querySelector('#giftAmt [data-a=\"20000\"]').click();document.querySelector('#giftAdd').click()");await go('#/kosar');
  ok('t6 ajándékutalvány a kosárban',await ev("/ajándékutalvány – 20\\s000\\sFt/i.test(document.querySelector('main').innerText)"));
  const ext=await ev("[...document.querySelectorAll('a[href*=\"kangaboo.hu/fiokom\"],a[href*=\"kangaboo.hu/hirlevel\"],a[href*=\"ajandekutalvany-666950\"]')].length");
  ok('t6 fiók/hírlevél/utalvány nem visz a régi oldalra',ext===0,ext);
}
// kosár beállítása localStorage-ből + újratöltés (a kosár a lapon belül memóriában él)
const setCart=async(c,extra={})=>{await ev(`(()=>{localStorage.clear();localStorage.setItem('kb_cart',${JSON.stringify(JSON.stringify(c))});${Object.entries(extra).map(([k,v])=>`localStorage.setItem('kb_${k}',${JSON.stringify(JSON.stringify(v))});`).join('')}})()`);await ev('location.reload()');await sleep(3000);};
const vals=async n=>ev(`[...document.querySelectorAll('input[name=${n}]')].map(e=>e.value).join(',')`);
if(want('t7')){ // csak ajándékutalvány a kosárban
  const G={id:'900010000',q:1};
  await setCart([G],{ship:'gls',checkout:{pay:'cod'}});await go('#/kosar');
  ok('t7 kosár: szállítás email,pickup',(await vals('ship'))==='email,pickup',await vals('ship'));
  ok('t7 kosár: email kijelölve',await ev("document.querySelector('input[name=ship]:checked')?.value==='email'"));
  const ct=await ev("document.querySelector('main').innerText");
  ok('t7 kosár: ingyenes, nincs hiányzó-összeg szöveg',/Szállítás\s*Ingyenes/.test(ct)&&!/hiányzik az ingyenes|és ingyenes a szállítás/.test(ct),ct.slice(0,400));
  await go('#/penztar');
  ok('t7 pénztár: nincs címmező',await ev("!document.querySelector('#fz,#fc,#fa,#fpt')"));
  ok('t7 pénztár: e-mailes fizetési módok',(await vals('pay'))==='card,apple,google,barion,transfer,milpay',await vals('pay'));
  ok('t7 régi utánvét helyett érvényes mód',await ev("document.querySelector('input[name=pay]:checked')?.value==='card'"));
  await ev("document.querySelector('input[name=ship][value=pickup]').click()");await sleep(300);
  ok('t7 díszdobozos átvétel: áruházi fizetés is',(await vals('pay'))==='card,apple,google,barion,transfer,milpay,store'&&await ev("!!document.querySelector('#fs')"),await vals('pay'));
  await ev("document.querySelector('input[name=ship][value=email]').click()");await sleep(300);
  await ev("document.querySelector('input[name=pay][value=transfer]').click()");await sleep(300);
  await ev(`(()=>{const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};s('fn','Kiss Anna');s('fp','+36 30 123 4567');s('fe','anna@example.com');document.querySelector('input[name=terms]').click();document.querySelector('#coBtn').click()})()`);await sleep(1200);
  ok('t7 áttekintés: E-mailben küldjük',await ev("location.hash==='#/penztar/attekintes'&&/E-mailben küldjük/.test(document.querySelector('main').innerText)"),await ev('location.hash'));
  await ev("document.querySelector('#revBtn').click()");await sleep(2500);
  ok('t7 köszönőoldal',await ev("location.hash==='#/koszonjuk'"),await ev('location.hash'));
  await setCart([G,{id:'1242948',sz:'27',q:1}],{ship:'email'});await go('#/kosar');
  ok('t7 vegyes kosár: nincs email mód, gls kijelölve',!(await vals('ship')).includes('email')&&await ev("document.querySelector('input[name=ship]:checked')?.value==='gls'"),await vals('ship'));
}
if(want('t8')){ // babakelengye-lista
  await setCart([],{kelengye:{'99-99':true}});await go('#/babakelengye');
  ok('t8 cím',await ev("document.querySelector('main h1')?.innerText.trim()==='Babakelengye'"),await ev("document.querySelector('main h1')?.innerText"));
  const gs=await ev("[...document.querySelectorAll('.kel-group h2')].map(h=>h.innerText.trim())");
  ok('t8 9 régi csoport',gs.length===9&&gs[0]==='A várandós kismamának'&&gs.includes('Alvás, altatás')&&gs.includes('Séta, utazás'),JSON.stringify(gs));
  const N=await ev("document.querySelectorAll('.kel-group input[type=checkbox]').length");
  ok('t8 legalább 100 tétel',N>=100,N);
  ok('t8 régi kulcs: 0 / N',await ev(`document.querySelector('#kelCount').innerText.includes('0 / ${N}')`),await ev("document.querySelector('#kelCount')?.innerText"));
  await ev("document.querySelector('.kel-group input[type=checkbox]').click()");await sleep(200);
  ok('t8 pipa tárolva',await ev("Object.keys(JSON.parse(localStorage.getItem('kb_kelengye')||'{}')).filter(k=>k!=='99-99').length")===1);
  await ev('location.reload()');await sleep(3000);
  ok('t8 pipa megmarad frissítés után',await ev("document.querySelector('.kel-group input[type=checkbox]').checked"));
  ok('t8 számláló 1 / N',await ev(`document.querySelector('#kelCount').innerText.includes('1 / ${N}')`),await ev("document.querySelector('#kelCount')?.innerText"));
  ok('t8 nyomtatás gomb',await ev("(()=>{let c=0;const o=window.print;window.print=()=>c++;document.querySelector('#kelPrint').click();window.print=o;return c===1})()"));
  await ev("document.querySelector('#kelClear').click()");await sleep(200);
  ok('t8 pipák törlése',await ev("!document.querySelector('.kel-group input:checked')&&Object.values(JSON.parse(localStorage.getItem('kb_kelengye')||'{}')).filter(Boolean).length===0"));
  const old=async()=>ev("document.querySelectorAll('a[href*=\"kangaboo.hu/babakelengye\"]').length");
  ok('t8 nincs régi babakelengye-link (oldal)',(await old())===0);
  const qs=await ev("[...new Set([...document.querySelectorAll('.kel-group a[href^=\"#/kereses\"]')].map(a=>a.getAttribute('href')))]");
  const cs=await ev("[...new Set([...document.querySelectorAll('.kel-group a[href^=\"#/kategoria\"]')].map(a=>a.getAttribute('href')))]");
  await go('#/');ok('t8 nincs régi babakelengye-link (főoldal)',(await old())===0);
  const empty=[];for(const h of [...qs,...cs]){await go(h,1600);if(!(await ev("document.querySelectorAll('.prod').length")))empty.push(h);}
  ok('t8 minden tétel-link ad találatot ('+(qs.length+cs.length)+')',!empty.length,empty.map(decodeURIComponent).join(' '));
}
if(want('t9')){ // élő hibaüzenet, lépésjelző, fókusz
  const errAt=sel=>ev(`!!document.querySelector('${sel}').closest('.field').querySelector('.err')`);
  const typ=(id,v)=>ev(`(()=>{const e=document.getElementById('${id}');e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  await go('#/kapcsolat');await ev("document.querySelector('#ce').form.requestSubmit()");await sleep(200);
  ok('t9 kapcsolat: üres e-mailnél hiba',await errAt('#ce'));
  await typ('ce','anna@example.com');await sleep(100);
  ok('t9 kapcsolat: érvényes e-mailnél eltűnik',!(await errAt('#ce'))&&await ev("!document.querySelector('#ce').hasAttribute('aria-invalid')"));
  ok('t9 kapcsolat: a többi hiba marad',await errAt('#cn'));
  await setCart([{id:'1242948',sz:'27',q:1}],{ship:'gls',checkout:{pay:'card'}});await go('#/kosar');
  const cur=()=>ev("document.querySelector('.steps [aria-current=step]')?.innerText.trim()");
  ok('t9 lépésjelző: Kosár',(await cur())==='Kosár',await cur());
  await go('#/penztar');ok('t9 lépésjelző: Adatok',(await cur())==='Adatok',await cur());
  await ev("document.querySelector('#coBtn').click()");await sleep(200);
  ok('t9 pénztár: üres névnél hiba',await errAt('#fn'));
  await typ('fn','Kiss Anna');await sleep(100);
  ok('t9 pénztár: kitöltve eltűnik',!(await errAt('#fn')));
  await typ('fp','+36 30 123 4567');await typ('fe','anna@example.com');await typ('fz','1111');await typ('fc','Budapest');await typ('fa','Fő utca 1.');
  await ev("document.querySelector('input[name=terms]').click();document.querySelector('#coBtn').click()");await sleep(1200);
  ok('t9 lépésjelző: Áttekintés',(await cur())==='Áttekintés',await cur());
  ok('t9 fókusz az új oldal címén',await ev("document.activeElement===document.querySelector('main h1')"),await ev('document.activeElement.outerHTML.slice(0,80)'));
  ok('t9 kártyánál van Fizetés lépés',await ev("[...document.querySelectorAll('.steps li')].map(l=>l.innerText.trim()).join('>')")==='Kosár>Adatok>Áttekintés>Fizetés');
  await ev("document.querySelector('#revBtn').click()");await sleep(1200);
  ok('t9 lépésjelző: Fizetés',(await cur())==='Fizetés',await cur());
  await ev("localStorage.setItem('kb_checkout',JSON.stringify({pay:'cod',name:'Kiss Anna',phone:'+36 30 123 4567',email:'anna@example.com',zip:'1111',city:'Budapest',addr:'Fő utca 1.'}))");
  await go('#/penztar');await ev("document.querySelector('input[name=terms]').click();document.querySelector('#coBtn').click()");await sleep(1200);
  ok('t9 utánvétnél nincs Fizetés lépés',await ev("[...document.querySelectorAll('.steps li')].map(l=>l.innerText.trim()).join('>')")==='Kosár>Adatok>Áttekintés');
}
if(want('t10')){ // szűrők és rendezés a címben
  await go('#/kategoria/500000',3000);const hl=await ev('history.length');
  await ev("(()=>{const s=document.querySelector('#sort');s.value='asc';s.dispatchEvent(new Event('change'))})()");await sleep(800);
  await ev("document.querySelector('#fSale').click()");await sleep(800);
  const h=await ev('location.hash');
  ok('t10 cím: rend=asc és akcio=1',/rend=asc/.test(h)&&/akcio=1/.test(h),h);
  ok('t10 nincs új előzmény',await ev('history.length')===hl);
  await ev('location.reload()');await sleep(3500);
  ok('t10 frissítés után: rendezés asc',await ev("document.querySelector('#sort').value==='asc'"));
  ok('t10 frissítés után: Akciós chip',await ev("/Akciós/.test(document.querySelector('#activeF').innerText)"));
  await go('#/kereses?q=babakocsi&rend=desc',3000);
  const pr=await ev("[...document.querySelectorAll('#grid .prod')].slice(0,3).map(p=>+((p.querySelector('.price b, .price, .pr')||p).innerText.match(/[\\d\\s]+(?=\\s*Ft)/)||['0'])[0].replace(/\\s/g,''))");
  ok('t10 keresés + rend=desc: csökkenő ár',pr.length>=2&&pr[0]>=pr[1]&&pr[1]>=(pr[2]??0),JSON.stringify(pr));
  await go('#/kereses?q=babakocsi&rend=asc',3000);
  const pa=await ev("[...document.querySelectorAll('#grid .prod')].slice(0,3).map(p=>+((p.querySelector('.price b')||p).innerText.match(/[\\d\\s]+(?=\\s*Ft)/)||['0'])[0].replace(/\\s/g,''))");
  ok('t10 keresés + rend=asc: növekvő és eltér a desc-től',pa[0]<=pa[1]&&pa[0]<pr[0]&&await ev("document.querySelector('#sort').value==='asc'"),JSON.stringify(pa));
  ok('t10 keresés: q megmarad',/q=babakocsi/.test(await ev('location.hash')),await ev('location.hash'));
  await go('#/kategoria/500000?marka=NINCSILYEN',3000);
  ok('t10 ismeretlen márka: 0 találat',await ev("document.querySelectorAll('#grid .prod').length")===0);
  await ev("document.querySelector('#activeF [data-i]')?.click()");await sleep(1500);
  ok('t10 chip törlése: lista tele, marka eltűnik',await ev("document.querySelectorAll('#grid .prod').length")>0&&!/marka=/.test(await ev('location.hash')),await ev('location.hash'));
}
if(want('t11')){ // végső átnézés: nem utalunk egy „eredeti” másik oldalra
  ok('t11 babakelengye CSS: csak színtokenek',!/\.kel[^{]*\{[^}]*#[0-9a-f]{3,6}/i.test(readFileSync(new URL('../assets/style.css',import.meta.url),'utf8')));
  const leak="/eredeti kangaboo|a kangaboo\\.hu-n/i.test(document.querySelector('main').innerText)";
  await go('#/termek/1242948',3500);
  ok('t11 termékoldal (leírással): nincs „eredeti oldal” link',!(await ev(leak)));
  await go('#/kategoria/660000',3000);const ids=await ev("[...new Set([...document.querySelectorAll('.prod a[href^=\"#/termek/\"]')].map(a=>a.getAttribute('href')))].slice(0,30)");
  let found=null;for(const h of ids){await go(h,1500);if(await ev("!!document.querySelector('.desc-later')")){found=h;break;}}
  ok('t11 leírás nélküli termék: nem küld a kangaboo.hu-ra, segítséget ad',!!found&&!(await ev(leak))&&await ev("!!document.querySelector('.desc-later a[href^=\"tel:\"]')&&!!document.querySelector('.desc-later a[href=\"#/kapcsolat\"]')"),found);
  await go('#/torzsvasarlo');ok('t11 törzsvásárlói oldal: nincs „a kangaboo.hu-n”',!(await ev(leak)));
}
if(want('t12')){ // 1. szakasz: fejléc, élő kereső, ☰ menü, menühibák, süti-sáv, Outfit
  await size(1280);await go('#/',3000);
  ok('t12 egyetlen kereső',await ev("document.querySelectorAll('input[type=search]').length")===1,await ev("document.querySelectorAll('input[type=search]').length"));
  ok('t12 nincsenek gyorskereső gombok',!(await ev("!!document.querySelector('main .quick-search, main .chips a[href^=\"#/kereses\"]')")));
  const sq=v=>ev(`(()=>{const e=document.getElementById('q');e.focus();e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  await sq('ba');await sleep(1500);ok('t12 2 betűnél nem nyílik',await ev("document.getElementById('suggest').hidden"));
  await sq('babakocs');await sleep(2500);
  ok('t12 3 betűtől: termékek fotóval, árral',await ev("[...document.querySelectorAll('#suggest .sg-prod')].length>0&&!!document.querySelector('#suggest .sg-prod img')&&/Ft/.test(document.querySelector('#suggest .sg-prod').innerText)"));
  ok('t12 alul: Összes találat (N)',await ev("/^Összes találat \\(\\d+\\)$/.test(document.querySelector('#suggest a.all').innerText.trim())"),await ev("document.querySelector('#suggest a.all')?.innerText"));
  await sq('cybex');await sleep(1200);
  ok('t12 márka felül, logóval',await ev("(()=>{const f=document.querySelector('#suggest .sg-title');return f&&f.textContent==='Márkák'&&!!document.querySelector('#suggest .sg-brand img[src*=\"markak/\"]')})()"));
  await sq('');await ev("document.getElementById('q').blur()");
  const NSUB=(()=>{const w={};new Function('window',readFileSync(new URL('../data/home.js',import.meta.url),'utf8'))(w);return w.KB_HOME.tops.reduce((n,t)=>n+t.subs.length,0)})();
  ok('t12 ☰ menü: az összes alkategória link',await ev("new Set([...document.querySelectorAll('#mega a[href^=\"#/kategoria/\"]')].map(a=>a.getAttribute('href')).filter(h=>h.split('/').length===4)).size")===NSUB,await ev("document.querySelectorAll('#mega a').length+' / '+document.getElementById('mega').innerHTML.slice(0,200)"));
  ok('t12 kategóriasorrend a régi oldalé',await ev("document.querySelector('#mega .mega-tops a').textContent.trim()")==='Baba- és gyerekruha');
  await go('#/akciok');await go('#/markak',1200);
  const col=s=>ev(`getComputedStyle(document.querySelector('nav.main a[href="${s}"]')).color`);
  ok('t12 Akciók nem aktív más oldalon',!(await ev("document.querySelector('nav.main a[href=\"#/akciok\"]').classList.contains('active')"))&&(await col('#/akciok'))===(await col('#/ujdonsagok')),await col('#/akciok'));
  await ev("document.getElementById('mega').classList.remove('closed');document.body.classList.add('mega-open')");
  await ev("location.hash='#/uzleteink'");await sleep(50);
  ok('t12 fülcím azonnal vált',/Üzleteink/.test(await ev('document.title')),await ev('document.title'));
  ok('t12 lenyíló menü oldalváltáskor bezárul',await ev("document.getElementById('mega').classList.contains('closed')&&!document.body.classList.contains('mega-open')"));
  await sleep(1500);
  ok('t12 Outfit az egész oldalon',await ev("getComputedStyle(document.body).fontFamily.startsWith('Outfit')&&getComputedStyle(document.querySelector('h1')).fontFamily.startsWith('Outfit')"));
  ok('t12 betű helyben, Google Fonts nélkül',await ev("!document.querySelector('link[href*=\"googleapis\"]')&&[...document.styleSheets].some(s=>{try{return [...s.cssRules].some(r=>r.cssText.includes('fonts/outfit-latin'))}catch{return false}})"));
  ok('t12 címsor súlya 400–500',await ev("+getComputedStyle(document.querySelector('h1')).fontWeight<=500"));
  ok('t12 ragadós fejléc',await ev("getComputedStyle(document.getElementById('hdr')).position")==='sticky');
  ok('t12 felső lila sáv: szállítás, telefon, nyitvatartás',await ev("(()=>{const t=document.querySelector('.topbar').innerText;return /Ingyenes szállítás/.test(t)&&/\\+36 20 539 6930/.test(t)&&/8–15/.test(t)})()"));
  // süti-sáv
  await ev("localStorage.removeItem('kb_cookie')");await cmd('Page.reload');await sleep(3000);
  ok('t12 süti-sáv megjelenik',await ev("(()=>{const b=document.getElementById('cookie');return !!b&&!b.hidden&&['Elfogadás','Elutasítás','Testreszabás'].every(x=>b.innerText.includes(x))})()"));
  await ev("[...document.querySelectorAll('#cookie button')].find(b=>b.textContent.trim()==='Elutasítás').click()");
  await cmd('Page.reload');await sleep(3000);
  ok('t12 a döntés megmarad',await ev("(document.getElementById('cookie')?.hidden??true)&&JSON.parse(localStorage.getItem('kb_cookie')).stat===false"));
}
ok('nincs JS-hiba',!errs.length,errs.join(' | '));
ch.kill();process.exit(fail?1:0);
