/* Kangaboo webshop. Adatok: data/home.js (főoldal); igény szerint: data/facet/*.js (szűrőadat), data/cards/*.js (kártyák), data/brands.js, data/search.js, data/details/*.js */
(function(){
'use strict';
const KB = window.KB_HOME || {tops:[],topN:{},subN:{},popular:[],deals:[],news:[],mega:{},topBrands:[],total:0,saleCount:0,brandCount:0};
// a kategóriák sorrendje mindenhol a régi kangaboo.hu menüjéé
{const O=['500000','490000','510000','670000','560000','540000','520000','570000','550000','660000'],S={570000:['575000','574900'],660000:['664900','665500','666500','665100','665200','666600','665400','665300','665000','666800','665600','666700','666900']};
 const at=(l,x)=>{const i=l.indexOf(x);return i<0?99:i;};
 KB.tops.sort((a,b)=>at(O,a.id)-at(O,b.id)); KB.tops.forEach(t=>S[t.id]&&t.subs.sort((a,b)=>at(S[t.id],a.id)-at(S[t.id],b.id)));}
// <script> alapú betöltő: fájlból (file://) megnyitva is működik, ahol a fetch nem
const LOADS={};
function loadScript(src){
  return LOADS[src]||(LOADS[src]=new Promise((res,rej)=>{
    const s=document.createElement('script'); s.src=src; s.async=true;
    s.onload=()=>res(); s.onerror=()=>{ delete LOADS[src]; s.remove(); rej(new Error(src)); };
    document.head.appendChild(s);
  }));
}
const DET = {}; const DCH = {}; const NCH = 128;
window.KB_DET = (c,data) => { Object.assign(DET,data); (DCH[c]||{}).done=true; ((DCH[c]||{}).cbs||[]).forEach(f=>f()); };
function loadDetails(id){
  const c=(+id)%NCH;
  return new Promise(res=>{
    if(DCH[c]&&DCH[c].done) return res();
    if(DCH[c]){ DCH[c].cbs.push(res); return; }
    DCH[c]={cbs:[res]};
    const s=document.createElement('script'); s.src='data/details/'+c+'.js'; s.async=true;
    s.onerror=()=>{ DCH[c].done=true; DCH[c].cbs.forEach(f=>f()); };
    document.head.appendChild(s);
  });
}
const ORIGIN = 'https://kangaboo.hu/';
const IMGBASE = 'https://kangaboo.hu/image/cache/';
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const app = $('#app');

/* ---------- helpers ---------- */
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const ft = n => n==null ? '' : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' Ft';
const icon = (id,cls='') => `<svg class="icon ${cls}"><use href="#${id}"/></svg>`;
const store = {
  get(k,d){try{const v=localStorage.getItem('kb_'+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem('kb_'+k,JSON.stringify(v))}catch(e){}},
  del(k){try{localStorage.removeItem('kb_'+k)}catch(e){}}
};
window.go = h => { location.hash = h; };
// hiányzó kép helyett rendezett helykitöltő, ugyanazzal a mérettel és osztállyal
window.imgFail = el => {
  const ph=document.createElement('span');
  ph.className=(el.className?el.className+' ':'')+'ph ph-img'; ph.style.cssText=el.style.cssText;
  ph.setAttribute('role','img'); ph.setAttribute('aria-label',el.alt?el.alt+' – a kép nem érhető el':'A kép nem érhető el');
  ph.innerHTML='<svg class="icon" aria-hidden="true"><use href="#i-image"/></svg>';
  el.replaceWith(ph);
};

/* ---------- category metadata ---------- */
const TOPMETA = {
  '490000':{i:'c-mama',bg:'var(--soft-2)',fg:'var(--ink)',d:'Kényelmes ruházat, szoptatós fehérnemű és ápolás a várandósság idejére.'},
  '500000':{i:'c-onesie',bg:'var(--pink-t)',fg:'var(--sale)',d:'Rugdalózók, bodyk, felsők, kabátok és kiegészítők újszülött kortól.'},
  '510000':{i:'c-shoe',bg:'var(--sun-t)',fg:'var(--sun-d)',d:'Kocsicipők, első lépés cipők, szandálok és csizmák.'},
  '520000':{i:'c-bath',bg:'var(--blue-t)',fg:'var(--info)',d:'Pelenkázás, fürdetés, babakádak, bilik és babakozmetikumok.'},
  '540000':{i:'c-bottle',bg:'var(--pink-t)',fg:'var(--sale)',d:'Mellszívók, cumisüvegek, sterilizálók, etetőszékek és etetési kellékek.'},
  '550000':{i:'c-crib',bg:'var(--sun-t)',fg:'var(--sun-d)',d:'Kiságyak, matracok, komódok, járókák és ágyneműk a babaszobába.'},
  '560000':{i:'c-stroller',bg:'var(--lime-t)',fg:'var(--ok)',d:'Multifunkciós és sport babakocsik, mózesek és kiegészítők.'},
  '570000':{i:'c-shield',bg:'var(--lime-t)',fg:'var(--ok)',d:'Babaőrzők, légzésfigyelők és lakásbiztonsági eszközök.'},
  '660000':{i:'c-toy',bg:'var(--soft-2)',fg:'var(--ink)',d:'Bébijátékok, fajátékok, plüssök, társasjátékok, könyvek és ajándékok.'},
  '670000':{i:'c-seat',bg:'var(--blue-t)',fg:'var(--info)',d:'Autósülések, hordozók, kerékpárülések és kiegészítők.'}
};
// kategóriaszínek a logó sorrendjében: bg = tömör kocka, fg = felirat a kockán (nagy, félkövér: ≥3:1; kis szöveg fehér címkén),
// tint = világos árnyalat, deep = szöveg/ikon fehéren
const PALETTE=[
  {bg:'var(--orange)',fg:'#fff',tint:'var(--orange-t)',deep:'var(--action)'},
  {bg:'var(--pink)',fg:'#fff',tint:'var(--pink-t)',deep:'var(--sale)'},
  {bg:'var(--sun)',fg:'var(--ink)',tint:'var(--sun-t)',deep:'var(--sun-d)'},
  {bg:'var(--lime)',fg:'var(--ink)',tint:'var(--lime-t)',deep:'var(--ok)'},
  {bg:'var(--blue)',fg:'var(--ink)',tint:'var(--blue-t)',deep:'var(--info)'}];
const TOP = {}, SUB = {}, SUB2TOP = {};
// szín a kategória mérete szerinti sorrendben: a főoldali kategóriafalon így a szomszédos kockák színe eltér
const RANK=[...KB.tops].sort((a,b)=>(KB.topN[b.id]||0)-(KB.topN[a.id]||0)).map(t=>t.id);
KB.tops.forEach(t=>{ TOP[t.id]=t; t.meta={...(TOPMETA[t.id]||{d:''}),...PALETTE[RANK.indexOf(t.id)%PALETTE.length]}; t.subs.forEach(s=>{SUB[s.id]=s;SUB2TOP[s.id]=t.id;}); });

/* ---------- products (igény szerint betöltve) ---------- */
// Két adatfajta:
//  - kártya: a teljes termékrekord (név, kép, ár, méretek…), data/cards/<id%512>.js – csak a megjelenített termékekhez
//  - szűrőadat (facet): tömör sorok a szűréshez, rendezéshez, darabszámokhoz – data/facet/*.js, data/search.js
const BYID = {};
const GIFT_AMOUNTS=[5000,10000,20000,30000,50000];
const giftId=a=>String(900000000+a);            // id -> kártya (minden eddig betöltött)
const FACETS = {};          // kulcs -> szűrőadat-sorok, eredeti sorrendben
const NCARD = 512, SHARDS = {};
let SEARCH = null, BRANDS = null, NAMES = null;
// Futó kampányok (a kangaboo.hu-ról, 2026. 4. hét). Lejárat után maguktól eltűnnek; csere: ezt a két tömböt kell frissíteni.
// rule: pontos kedvezmény márkára (és opcionálisan névben szereplő szóra), csak teljes árú termékre; „akár” kampánynál nincs (az ár nem ismert).
const FI='assets/img/fooldal/';
const CAMPAIGNS=[
 {id:'AKC260331',name:'CYBEX Gold',brand:'CYBEX',title:'Stílus és biztonság felsőfokon',disc:'akár −20%',start:'2026-11-23',end:'2026-11-30',col:'var(--pink)',ct:'var(--pink-t)'},
 {id:'AKC260332',name:'Britax Römer',brand:'BRITAX RÖMER',title:'Abszolút védelem minden kilométeren',disc:'Black Friday',start:'2026-11-15',end:'2026-11-30',col:'var(--info)',ct:'var(--blue-t)'},
 {id:'AKC260333',name:'Joie',brand:'JOIE',title:'Praktikum minden napra',disc:'akár −25%',start:'2026-11-23',end:'2026-11-30',col:'var(--ink)',ct:'var(--lime-t)'},
 {id:'AKC260337',name:'Kanodia',brand:'KANODIA',title:'Édes álmok és otthonos melegség',disc:'−15%',start:'2026-11-23',end:'2026-11-25',col:'var(--action)',ct:'var(--sun-t)',rule:[{b:['KANODIA'],pct:15}],picks:['1131307']},
 {id:'AKC260339',name:'Huanger',brand:'HUANGER',title:'Készségfejlesztő csodák a gyerekszobában',disc:'−30%',start:'2026-11-23',end:'2026-11-29',col:'var(--action)',ct:'var(--orange-t)',rule:[{b:['HUANGER'],pct:30}],picks:['1327314','1249697']},
 {id:'AKC260338',name:'BabySyS · MalPlay',brand:'MALPLAY',title:'Száguldó verdák és odapörkölt árak',disc:'−20–30%',start:'2026-11-23',end:'2026-11-29',col:'var(--pink)',ct:'var(--pink-t)',rule:[{b:['MALPLAY','BABYSYS'],w:/konyha/,pct:20},{b:['MALPLAY','BABYSYS'],w:/\bauto(k|t|s)?\b|kotro|munkagep|traktor|kamion|dompe/,pct:30}],picks:['1201955','1177686','1350045']},
 {id:'AKC260340',name:'Name it · Geox',brand:'NAME IT',title:'Téli gardróbfrissítés tetőtől talpig',disc:'−20–30%',start:'2026-11-23',end:'2026-11-29',col:'var(--info)',ct:'var(--blue-t)',rule:[{b:['NAME IT'],pct:30},{b:['GEOX'],pct:20}],picks:['1327087','1337275','1359435','1359231']},
 {id:'AKC260341',name:'Coccodrillo',brand:'COCCODRILLO',title:'Eső, szél, hó? Mindenre kész!',disc:'−20% téli kabátokra',start:'2026-11-17',end:'2026-11-30',col:'var(--ink)',ct:'var(--lime-t)',rule:[{b:['COCCODRILLO'],w:/kabat|dzseki|overal/,pct:20}],picks:['1364034','1360916']},
];
const BANNERS=[
 {img:'banner-ajandek.jpg',alt:'Ajándék jár a rendelésed mellé: 2 db-os rolós napárnyékoló 10 000 Ft-tól',href:'#/akciok',start:'2026-11-23',end:'2026-11-29'},
 {img:'banner-coccodrillo.jpg',alt:'Coccodrillo Black Weeks: −20% teljes árú téli és átmeneti kabátokra',href:'#/marka/COCCODRILLO',start:'2026-11-17',end:'2026-11-30'},
 {img:'banner-babysys-malplay.jpg',alt:'BabySyS és MalPlay Black Friday: −20% játékkonyhákra, −30% játékautókra',href:'#/marka/MALPLAY',start:'2026-11-23',end:'2026-11-29'},
 {img:'banner-huanger.jpg',alt:'Huanger Black Friday: −30% minden Huanger játékra',href:'#/marka/HUANGER',start:'2026-11-23',end:'2026-11-29'},
];
const now=()=>window.KB_NOW?new Date(window.KB_NOW):new Date();
const running=x=>{const t=now();return new Date(x.start+'T00:00:00')<=t&&t<=new Date(x.end+'T23:59:59');};
const activeCampaigns=()=>CAMPAIGNS.filter(running);
const campaignHref=c=>'#/marka/'+encodeURIComponent(c.brand);
// kampányár: a futó kampány szabálya a teljes árra (egy helyen, így kártya, termékoldal, kosár és pénztár ugyanazt látja)
function campaignPrice(p){
  if(p.o||!p.p||!p.b) return;
  const b=p.b.toUpperCase(), n=norm(p.n);
  for(const c of activeCampaigns()) for(const r of c.rule||[]) if(r.b.includes(b)&&(!r.w||r.w.test(n))){
    p.o=p.p; p.p=Math.round(p.p*(100-r.pct)/100); p.d=r.pct; p.camp=c.id; return;
  }
}
// adathibák: vessző utáni szóköz (betűk között), nagy kezdőbetű; méretek helyes sorrendben (S, M, L, XL; számok növekvően)
const KEEPUP=new Set(['XXS','XS','XL','XXL','XXXL','LED','USB','UV','UPF','DWR','BPA']);
const nice=x=>{ x=String(x||'').replace(/(\p{L}),(?=\p{L})/gu,'$1, ').replace(/\s{2,}/g,' ').trim()
  .replace(/\p{Lu}[\p{Lu}\d&'.-]+/gu,w=>KEEPUP.has(w)||/\d/.test(w)||w.length<3?w:w[0]+w.slice(1).toLocaleLowerCase('hu')); return x&&x[0].toUpperCase()+x.slice(1); };
const SZ=['XXS','XS','S','M','L','XL','XXL','XXXL','2XL','3XL','4XL'];
const sizeKey=x=>{ const u=String(x).toUpperCase().trim(), i=SZ.indexOf(u.replace(/[\s/-].*$/,'')); if(i>=0) return i; const m=u.match(/\d+([.,]\d+)?/); return m?100+parseFloat(m[0].replace(',','.')):9999; };
const sizeSort=a=>[...a].sort((x,y)=>sizeKey(x)-sizeKey(y)||String(x).localeCompare(String(y),'hu'));
KB.tops.forEach(t=>{ t.name=nice(t.name); t.subs.forEach(x=>x.name=nice(x.name)); });
const LEAVES=window.KB_LEAVES||{}, LEAF={};
Object.entries(LEAVES).forEach(([sub,ls])=>ls.forEach(([id,name])=>LEAF[id]={id,name,sub}));
const leafToks=x=>norm(x).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!['es','vagy','egy','nem'].includes(w)).map(w=>w.length>5?w.slice(0,-2):w);
const leafAlts=name=>name.split(/,|\/|\+| és | vagy /).map(leafToks).filter(a=>a.length);
// a harmadik szint nincs az adatban: a termék akkor tartozik ide, ha a nevében benne van a szint nevének (bármelyik változatának) minden szava
const leafMatch=(p,lid)=>{ const n=norm(p.n); return leafAlts(LEAF[lid].name).some(a=>a.every(w=>n.includes(w))); };
const SUBS = KB.tops.flatMap(t=>t.subs.map(s=>s.id));
function reg(p){
  if(BYID[p.i]) return BYID[p.i];
  p.t=[...new Set((p.c||[]).map(c=>SUB2TOP[c]).filter(Boolean))];
  p.n=nice(p.n); if(Array.isArray(p.s)) p.s=sizeSort(p.s);
  campaignPrice(p);
  p.d=p.o&&p.p? Math.round((1-p.p/p.o)*100):0;
  p._s=norm(p.n);
  return BYID[p.i]=p;
}
// tömör sor -> ugyanazok a mezők, amelyekkel a lista eddig szűrt és rendezett
// szűrőfájl:  [id, sorrend, márka, ár, régi ár, újdonság, méretek, alkategóriák]
// keresőindex: [id, név, márka, ár, régi ár, újdonság, méretek, alkategóriák, sorrend]
function facetRow(r,bl,sl,withName){
  const o={i:r[0]}; let j=1;
  if(withName) o.n=nice(r[j++]); else o.k=r[j++];
  o.b=bl[r[j++]]; o.p=r[j++];
  const old=r[j++]; if(old) o.o=old;
  o.w=r[j++]||0;
  o.s=sizeSort(r[j++].map(x=>sl[x]));
  o.c=r[j++].map(x=>SUBS[x]);
  if(withName){ o.k=r[j++]; o._s=norm(o.n); }
  o.t=[...new Set(o.c.map(c=>SUB2TOP[c]).filter(Boolean))];
  o.d=o.o&&o.p? Math.round((1-o.p/o.o)*100):0;
  if(NAMES&&o.n==null&&NAMES[o.i]!=null) o.n=nice(NAMES[o.i]);
  return o;
}
['popular','deals','news'].forEach(k=>KB[k]=(KB[k]||[]).map(reg));
Object.keys(KB.mega||{}).forEach(t=>KB.mega[t]=KB.mega[t].map(reg));
window.KB_CARDS=(n,list)=>{ list.forEach(reg); SHARDS[n]=true; };
window.KB_FACET=(key,d)=>{ (d.cards||[]).forEach(reg); FACETS[key]=d.r.map(r=>facetRow(r,d.b,d.s,false)); };
window.KB_SEARCH=d=>{
  SEARCH=d.r.map(r=>facetRow(r,d.b,d.s,true));
  NAMES={}; SEARCH.forEach(x=>NAMES[x.i]=x.n);
  Object.values(FACETS).forEach(rows=>rows.forEach(x=>{ if(x.n==null) x.n=NAMES[x.i]; }));
};
window.KB_BRANDS=d=>{ BRANDS=d; };
const ensureFacet=key=>FACETS[key]?Promise.resolve():loadScript('data/facet/'+key+'.js');
const ensureSearch=()=>SEARCH?Promise.resolve():loadScript('data/search.js');
const ensureBrands=()=>BRANDS?Promise.resolve():loadScript('data/brands.js');
const shardOf=id=>(+id)%NCARD;
const ensureCards=ids=>Promise.all([...new Set(ids.filter(id=>!BYID[id]).map(shardOf))].map(n=>loadScript('data/cards/'+n+'.js')));
const cardsReady=ids=>ids.every(id=>BYID[id]||SHARDS[shardOf(id)]);
GIFT_AMOUNTS.forEach(a=>{BYID[giftId(a)]={i:giftId(a),gift:1,n:`Kangaboo ajándékutalvány – ${a.toLocaleString('hu-HU')} Ft`,b:'KANGABOO',m:'https://kangaboo.hu/image/data/xajandekutalvany.jpg.pagespeed.ic.jKPfQU2UyR.jpg',p:a,c:[],s:[]};});
const img = p => p && p.m ? (p.m.startsWith('http')?p.m:IMGBASE+p.m) : '';
const topCount = id => KB.topN[id]||0;
const subCount = KB.subN||{};

/* ---------- state: cart & favourites ---------- */
let cart = store.get('cart',[]).filter(x=>x&&x.id&&x.q>0);
let favs = new Set(store.get('favs',[]));
// betöltés után: a már nem létező termékek kiszűrése
function pruneState(){
  // a kártyafájl betöltése után ami nincs benne, az már nem létező termék
  const gone=id=>SHARDS[shardOf(id)]&&!BYID[id];
  const c=cart.filter(x=>!gone(x.id)); if(c.length!==cart.length){ cart=c; saveCart(); }
  const f=[...favs].filter(id=>!gone(id)); if(f.length!==favs.size){ favs=new Set(f); saveFavs(); }
}
function saveCart(){ store.set('cart',cart); badge(); }
function saveFavs(){ store.set('favs',[...favs]); badge(); }
function badge(){
  const n=cart.reduce((a,x)=>a+x.q,0);
  const cc=$('#cartCount'); cc.textContent=n; cc.hidden=!n;
  const fc=$('#favCount'); fc.textContent=favs.size; fc.hidden=!favs.size;
}
window.addCart = (id,size,q=1) => {
  const p=BYID[id]; if(!p) return;
  if(p.s && p.s.length && !size){ go('#/termek/'+id); return; } // méret kell: a termékoldalon választható
  const ex=cart.find(x=>x.id===id && (x.sz||'')===(size||''));
  if(ex) ex.q+=q; else cart.push({id,sz:size||'',q});
  saveCart(); // visszajelzés: csak a kosár-jelvény ugrik fel, rózsaszínben
  const cc=$('#cartCount'); if(cc){ cc.classList.remove('bump'); void cc.offsetWidth; cc.classList.add('bump'); }
};
// közös „Kosárba” gomb: méretes terméknél a termékoldalra visz, különben kosárba tesz, és 1,5 mp-ig „✓ Kosárban”
window.cartBtn=(b,id,size,q)=>{
  const p=BYID[id]; if(p&&p.s&&p.s.length&&!size){ go('#/termek/'+id); return; }
  addCart(id,size,q); if(!b) return;
  if(b._kb) clearTimeout(b._kb); else b._html=b.innerHTML;
  b.innerHTML=icon('i-check','sm')+'Kosárban'; b.classList.add('ok');
  b._kb=setTimeout(()=>{ b.innerHTML=b._html; b.classList.remove('ok'); b._kb=null; },1500);
};
window.toggleFav = (id,btn) => {
  if(favs.has(id)){favs.delete(id);} else {favs.add(id); toast('Hozzáadva a kedvencekhez');}
  saveFavs();
  $$(`[data-fav="${id}"]`).forEach(b=>b.classList.toggle('on',favs.has(id)));
  if(location.hash.startsWith('#/kedvencek')) route();
};
let tt;
function toast(msg,link,label){
  const t=$('#toast'); const s=t.querySelector('span');
  s.textContent=msg;
  const old=t.querySelector('a'); if(old) old.remove();
  if(link){ const a=document.createElement('a'); a.href=link; a.textContent=label; t.appendChild(a); }
  t.classList.add('show'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('show'),msg.length>60?6000:2800);
}
window.toast = toast;

/* ---------- product card ---------- */
function card(p){
  const isNew=p.w, sale=p.o&&p.o>p.p;
  return `<article class="prod">
    <div class="pv" style="color:${TOP[p.t[0]]?.meta.deep||'var(--muted)'}">
      ${p.m?`<img src="${esc(img(p))}" alt="${esc(p.n)}" loading="lazy" onload="this.parentNode.classList.add('ok')" onerror="this.remove()">`:''}
      <div class="tags">${isNew?'<span class="tag new">Újdonság</span>':''}${sale?`<span class="tag sale">−${p.d}%</span>`:''}</div>
      <button class="fav ${favs.has(p.i)?'on':''}" data-fav="${p.i}" aria-label="Kedvencekhez" onclick="event.stopPropagation();toggleFav('${p.i}')">${icon('i-heart')}</button>
      <div class="quick"><button class="btn btn-primary" onclick="event.stopPropagation();cartBtn(this,'${p.i}')">${icon('i-bag','sm')}${p.s&&p.s.length?'Méretválasztás':'Kosárba'}</button></div>
    </div>
    <div class="pi">
      <span class="pb">${esc(p.b)}</span>
      <h3><a href="#/termek/${p.i}">${esc(p.n)}</a></h3>
      ${p.s&&p.s.length?`<span class="sizes">Méret: ${esc(p.s[0])}${p.s.length>1?' – '+esc(p.s[p.s.length-1]):''}</span>`:''}
      <div class="price">${sale?`<b class="sale-p">${ft(p.p)}</b><s>${ft(p.o)}</s>`:`<b>${ft(p.p)}${p.f?'-tól':''}</b>`}</div>
    </div>
  </article>`;
}
const crumbs = list => `<nav class="crumbs" aria-label="Morzsamenü"><a href="#/">Főoldal</a>${list.map((c,i)=>icon('i-chev-r')+(i===list.length-1||!c[1]?`<b>${esc(c[0])}</b>`:`<a href="${c[1]}">${esc(c[0])}</a>`)).join('')}</nav>`;

/* ---------- header: mega menu, drawer, footer cats ---------- */
function buildNav(){
  const mega=$('#mega');
  mega.innerHTML=`<div class="mega-in"><div class="mega-tops">${KB.tops.map((t,i)=>`<a href="#/kategoria/${t.id}" data-top="${t.id}" class="${i?'':'on'}">${esc(t.name)}${icon('i-chev-r','sm chev')}</a>`).join('')}</div><div class="mega-pane" id="megaPane"></div></div>`;
  // a régi menühöz hasonlóan minden főkategória összes alkategóriája ott van linkként; egérrel/fókusszal váltunk
  $('#megaPane').innerHTML=KB.tops.map(t=>`<div class="mega-group" data-top="${t.id}"><h3>${esc(t.name)} <a href="#/kategoria/${t.id}">Összes termék (${topCount(t.id)})</a></h3>
      <div class="mega-cols">${t.subs.map(s=>`<div class="mg"><a class="mg-h" href="#/kategoria/${t.id}/${s.id}">${esc(s.name)}</a>${(LEAVES[s.id]||[]).map(([id,n])=>`<a href="#/kategoria/${t.id}/${s.id}/${id}">${esc(n)}</a>`).join('')}</div>`).join('')}</div></div>`).join('');
  const show=id=>{
    $$('.mega-tops a').forEach(a=>a.classList.toggle('on',a.dataset.top===id));
    $$('.mega-group').forEach(g=>g.hidden=g.dataset.top!==id);
  };
  $$('.mega-tops a').forEach(a=>{ a.addEventListener('mouseenter',()=>show(a.dataset.top)); a.addEventListener('focus',()=>show(a.dataset.top)); });
  $('.has-mega > a').addEventListener('focus',()=>$('#mega').classList.remove('closed'));
  if(KB.tops[0]) show(KB.tops[0].id);
  // nyitott menü: a mögötte lévő oldal elsötétül; a sötét rétegre kattintva bezárul
  const hm=$('.has-mega'), scrim=document.createElement('div');
  scrim.className='mega-scrim'; scrim.setAttribute('aria-hidden','true'); document.body.appendChild(scrim);
  const isOpen=()=>!mega.classList.contains('closed')&&(hm.matches(':hover')||hm.contains(document.activeElement));
  const sync=()=>document.body.classList.toggle('mega-open',isOpen());
  window.closeMega=()=>{ mega.classList.add('closed'); if(hm.contains(document.activeElement)) document.activeElement.blur(); sync(); };
  hm.addEventListener('mouseenter',()=>{ mega.classList.remove('closed'); sync(); });
  hm.addEventListener('mouseleave',()=>{ mega.classList.remove('closed'); setTimeout(sync,0); });
  hm.addEventListener('focusin',()=>setTimeout(sync,0));
  hm.addEventListener('focusout',()=>setTimeout(sync,0));
  scrim.addEventListener('click',closeMega);
  mega.addEventListener('click',e=>{ if(e.target.closest('a')){ mega.classList.add('closed'); setTimeout(sync,0); } });

  $('#drawerBody').innerHTML = KB.tops.map(t=>`<details><summary>${esc(t.name)}${icon('i-chev','sm chev')}</summary>
    <div class="dsubs"><a href="#/kategoria/${t.id}"><b>Összes ${esc(t.name.toLowerCase())}</b></a>${t.subs.map(s=>(LEAVES[s.id]||[]).length?`<details class="dsub"><summary>${esc(s.name)}${icon('i-chev','sm chev')}</summary><div class="dleaves"><a href="#/kategoria/${t.id}/${s.id}"><b>Összes</b></a>${LEAVES[s.id].map(([id,n])=>`<a href="#/kategoria/${t.id}/${s.id}/${id}">${esc(n)}</a>`).join('')}</div></details>`:`<a href="#/kategoria/${t.id}/${s.id}">${esc(s.name)}</a>`).join('')}</div></details>`).join('')
    + `<div class="dlinks"><a href="#/akciok" style="color:var(--sale)">Akciók${icon('i-chev-r','sm')}</a><a href="#/ujdonsagok">Újdonságok${icon('i-chev-r','sm')}</a><a href="#/markak">Márkák${icon('i-chev-r','sm')}</a><a href="#/babakelengye">Babakelengye${icon('i-chev-r','sm')}</a><a href="#/uzleteink">Üzleteink${icon('i-chev-r','sm')}</a><a href="#/torzsvasarlo">Törzsvásárlóknak${icon('i-chev-r','sm')}</a><a href="#/tanacsadas">Ingyenes tanácsadás${icon('i-chev-r','sm')}</a><a href="#/ajandekutalvany">Ajándékutalvány${icon('i-chev-r','sm')}</a><a href="#/hirlevel">Hírlevél${icon('i-chev-r','sm')}</a><a href="#/blog">Blog${icon('i-chev-r','sm')}</a><a href="#/szallitas">Szállítás és fizetés${icon('i-chev-r','sm')}</a><a href="#/kapcsolat">Kapcsolat${icon('i-chev-r','sm')}</a><a href="#/fiokom">Fiókom${icon('i-chev-r','sm')}</a></div>`;
  $('#drawerBody').addEventListener('click',e=>{ if(e.target.closest('a')) toggleDrawer(false); });
  $('#footCats').innerHTML = KB.tops.map(t=>`<li><a href="#/kategoria/${t.id}">${esc(t.name)}</a></li>`).join('');
}
const FOCUSABLE='a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';
const visible=el=>el.getClientRects().length>0;
let PANEL=null;
function openPanel(el,opener,close){
  if(PANEL) closePanel(true);
  PANEL={el,opener,close};
  // a megjelenési animáció alatt az elem még nem fókuszálható: rövid ideig újrapróbáljuk
  const target=[...el.querySelectorAll(FOCUSABLE)].find(visible)||el; let n=0;
  (function tryFocus(){ target.focus(); if(document.activeElement!==target&&PANEL&&PANEL.el===el&&n++<20) setTimeout(tryFocus,25); })();
}
function closePanel(silent){
  if(!PANEL) return; const p=PANEL; PANEL=null; p.close();
  if(!silent&&p.opener&&document.contains(p.opener)) p.opener.focus();
}
document.addEventListener('keydown',e=>{
  if(!PANEL) return;
  if(e.key==='Escape'){ e.preventDefault(); closePanel(); return; }
  if(e.key==='Tab'){
    const f=[...PANEL.el.querySelectorAll(FOCUSABLE)].filter(visible); if(!f.length) return;
    const a=f[0], z=f[f.length-1], cur=document.activeElement;
    if(!PANEL.el.contains(cur)){ e.preventDefault(); a.focus(); }
    else if(e.shiftKey&&cur===a){ e.preventDefault(); z.focus(); }
    else if(!e.shiftKey&&cur===z){ e.preventDefault(); a.focus(); }
  }
});
function drawerClose(){ const d=$('#drawer'); d.classList.remove('open'); d.setAttribute('aria-hidden','true'); document.body.style.overflow=''; $('.menu-toggle').setAttribute('aria-expanded','false'); }
window.toggleDrawer = o => {
  if(o){ const d=$('#drawer'); d.classList.add('open'); d.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; $('.menu-toggle').setAttribute('aria-expanded','true');
         openPanel($('#drawer .panel'),$('.menu-toggle'),drawerClose); }
  else if(PANEL&&PANEL.el.closest('#drawer')) closePanel(); else drawerClose();
};
window.openFilters = btn => {
  const f=$('#filters'); f.classList.add('open'); f.setAttribute('role','dialog'); f.setAttribute('aria-modal','true'); f.setAttribute('aria-label','Szűrők');
  document.body.style.overflow='hidden';
  openPanel(f,btn,()=>{ f.classList.remove('open'); f.removeAttribute('role'); f.removeAttribute('aria-modal'); f.removeAttribute('aria-label'); document.body.style.overflow=''; });
};
window.closeFilters = () => { if(PANEL&&PANEL.el.id==='filters') closePanel(); else { const f=$('#filters'); if(f) f.classList.remove('open'); } };

/* ---------- search ---------- */
function searchP(q){
  const toks=norm(q).split(/\s+/).filter(Boolean);
  if(!toks.length||!SEARCH) return [];
  return SEARCH.filter(p=>toks.every(t=>p._s.includes(t)||(SYN[t]&&p._s.includes(SYN[t]))));
}
const SYN={body:'kombidressz'}; // a kínálatban a bodyk „kombidressz” néven szerepelnek
let SBRANDS=null;
function searchBrands(){
  if(SBRANDS) return SBRANDS;
  const m={}; (SEARCH||[]).forEach(p=>{ if(!p.b) return; const k=p.b.toUpperCase(); (m[k]=m[k]||{name:p.b,n:0}).n++; });
  return SBRANDS=Object.values(m);
}
function hl(text,q){
  let out=esc(text);
  norm(q).split(/\s+/).filter(t=>t.length>1).forEach(t=>{
    const n=norm(text); const i=n.indexOf(t);
    if(i>=0){ out=esc(text.slice(0,i))+'<mark>'+esc(text.slice(i,i+t.length))+'</mark>'+esc(text.slice(i+t.length)); }
  });
  return out;
}
function buildSearch(){
  const f=$('#searchForm'), q=$('#q'), sg=$('#suggest');
  let sel=-1;
  const render=()=>{
    const v=q.value.trim();
    if(v.length<3){ sg.hidden=true; return; }
    if(!SEARCH){
      sg.innerHTML='<div class="sg-title" aria-live="polite">Keresés betöltése…</div>'; sg.hidden=false;
      ensureSearch().then(render,()=>{ sg.innerHTML='<div class="sg-title">A keresés most nem érhető el.</div>'; });
      return;
    }
    const res=searchP(v);
    const ids=res.slice(0,6).map(r=>r.i); // a fotóhoz a kártyaadat kell: betöltjük, majd újrarajzolunk, ha még ez a keresés
    if(!cardsReady(ids)) ensureCards(ids).then(()=>{ if(q.value.trim()===v) render(); },()=>{});
    sg.innerHTML=
      (res.length?`<div class="sg-title">Termékek</div>`+res.slice(0,6).map(r=>{const p=BYID[r.i]||r;return `<a class="sg-prod" href="#/termek/${p.i}">${p.m?`<img src="${esc(img(p))}" alt="" onerror="imgFail(this)">`:'<span class="ph"></span>'}<div><div class="sn">${hl(p.n,v)}</div><div class="sp">${esc(p.b)} · ${ft(p.p)}</div></div></a>`}).join(''):'')+
      `<a class="all" href="#/kereses?q=${encodeURIComponent(v)}">${res.length?`Összes találat (${res.length})`:'Nincs találat: keresés a teljes kínálatban'}</a>`;
    sg.hidden=false; sel=-1;
  };
  let deb; q.addEventListener('input',()=>{clearTimeout(deb);deb=setTimeout(render,120)});
  q.addEventListener('focus',()=>{ ensureSearch().catch(()=>{}); render(); });
  q.addEventListener('keydown',e=>{
    const links=$$('a',sg); if(sg.hidden||!links.length) return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); sel=(sel+(e.key==='ArrowDown'?1:-1)+links.length)%links.length; links.forEach((a,i)=>a.classList.toggle('on',i===sel)); }
    else if(e.key==='Enter'&&sel>=0){ e.preventDefault(); location.hash=links[sel].getAttribute('href'); sg.hidden=true; q.blur(); }
    else if(e.key==='Escape'){ sg.hidden=true; }
  });
  document.addEventListener('click',e=>{ if(!f.contains(e.target)) sg.hidden=true; else if(e.target.closest('#suggest a')) { sg.hidden=true; } });
  f.addEventListener('submit',e=>{ e.preventDefault(); const v=q.value.trim(); if(v){ go('#/kereses?q='+encodeURIComponent(v)); sg.hidden=true; q.blur(); } });
}

/* ---------- static content ---------- */
const IMG='https://kangaboo.hu/image/';
// [név, alapterület, cím, telefon, H–Szo nyitva, V nyitva, fotó, térképkép, galéria (kangaboo.hu információs oldal)]
const STORES=[
 ['Dunakeszi City Market','2 500 m²','2120 Dunakeszi, Nádas u. 8. (az Auchan mellett)','+36 30 565 2683',[10,20],[10,18],'xDunakeszi_ss.jpg.pagespeed.ic.X_NXubUuUI.jpg','dunakeszi',22],
 ['Törökbálint AUCHAN','1 400 m²','2045 Törökbálint, Torbágy u. 1.','+36 30 978 5146',[9,20],[9,19],'xTorokbalint-ss.jpg.pagespeed.ic.Gv8hx7pANs.jpg','torokbalint',14],
 ['Ferencváros ILLA Center','850 m²','1095 Budapest, Soroksári út 138–142.','+36 30 173 9854',[10,19],[10,18],'xilla_ss2_2.jpg.pagespeed.ic.t1rVVRhntK.jpg','ferencvaros',13],
 ['STOP.SHOP. Debrecen','820 m²','4031 Debrecen, Kishatár út 34.','+36 30 565 3173',[9,20],[9,18],'xdebrecen_s2.jpg.pagespeed.ic.AcoHvkUMX4.jpg','debrecen',16],
 ['STOP.SHOP. Óbuda','800 m²','1037 Budapest, Bécsi út 136.','+36 30 565 3147',[9,20],[9,18],'xObuda-ss.jpg.pagespeed.ic.D9qs2bPwul.jpg','obuda',15],
 ['Soroksár AUCHAN','480 m²','1239 Budapest, Bevásárló út 2.','+36 30 565 3538',[9,20],[9,19],'xSoroksar-ss_n.png.pagespeed.ic.D71g1ZZRHs.jpg','soroksar',17],
];
// Babakelengye: a régi kangaboo.hu/babakelengye lista. Tétel|cél, ahol cél „c<főkat>/<alkat>” kategória vagy „q<szó>” keresés.
const KELENGYE=[
 ["A várandós kismamának", ["Kismama alsó|#/kategoria/490000/494900", "Kismama melltartó|#/kategoria/490000/494900", "Nadrágösszehúzó, bővítő betét|#/kereses?q=Nadr%C3%A1g%C3%B6sszeh%C3%BAz%C3%B3%2C%20b%C5%91v%C3%ADt%C5%91%20bet%C3%A9t", "Mellápoló krém, vagy olaj|#/kategoria/540000/545100", "Stria elleni krém|#/kereses?q=stri%C3%A1k", "Biztonsági övterelő autóba|#/kategoria/490000/495500"]],
 ["A kórházi csomag - kismamának", ["Eldobható alsó|#/kategoria/490000/494900", "Hasleszorító bugyi, vagy hasleszorító pánt|#/kategoria/490000/494900", "3 db szoptatós melltartó|#/kategoria/490000/494900", "3 db szoptatós hálóing|#/kategoria/490000/495200", "Köntös", "Gyermekágyas betét / egészségügyi betét|#/kategoria/490000/495600", "Gátmasszázs olaj|#/kategoria/490000/495600", "Bimbókiemelő|#/kategoria/540000/545100", "Bimbóvédő krém|#/kategoria/540000/545100", "Melltartó betét|#/kategoria/540000/545100", "Mellszívó|#/kategoria/540000/544900", "Sterilizáló zacskó, sterilizáló tabletta, vagy folyadék|#/kategoria/540000/545400", "Kézfertőtlenítő|#/kereses?q=k%C3%A9zfert%C5%91tlen%C3%ADt%C5%91", "Tisztálkodó szerek", "2 db törölköző", "Wc-ülőke papír", "Papucs, és egy a tusoláshoz", "Meleg zokni", "Evőeszközök, pohár, szalvéta", "Iratok, leletek", "Kényelmes ruha a hazautazáshoz", "Pénz, telefon és töltő, könyv, újság", "Innivaló, ennivaló"]],
 ["A kórházi csomag – újszülöttnek", ["3-4 napi kombidressz|#/kategoria/500000/505000", "3-4 napi rugdalózó|#/kategoria/500000/504900", "Újszülött kesztyű|#/kereses?q=karmol%C3%A1s%20elleni", "Sapka|#/kategoria/500000/505700", "Babazoknik|#/kategoria/500000/506500", "Babatakaró|#/kategoria/550000/556900", "Autós babahordozó|#/kategoria/670000/674900", "Popsikrém|#/kategoria/520000/525300", "Eldobható pelenka|#/kategoria/520000/524900", "Pelenkázó alátét|#/kategoria/520000/524900", "Néhány textil pelenka|#/kategoria/520000/524900", "Nedves törlőkendő|#/kategoria/520000/524900", "Kocsikabát|#/kategoria/500000/505100", "Overál, télen bundazsák|#/kategoria/500000/505500"]],
 ["Babaruhák", ["6-8 db rugdalózó|#/kategoria/500000/504900", "2-3 db lábfejes babanadrág|#/kategoria/500000/505100", "6-8 db kombidressz|#/kategoria/500000/505000", "3-4 darab napozó (nyáron)|#/kategoria/500000/505100", "3 darab hálózsák -télen|#/kategoria/500000/505400", "3 darab hálóka - nyáron|#/kategoria/500000/505400", "3 darab vékony sapka (télen vastag is)|#/kereses?q=csecsem%C5%91%20sapka", "3-4 pár zokni|#/kategoria/500000/506500", "2-3 db harisnya - évszaktól függően|#/kategoria/500000/506500", "3 pár újszülött kesztyű|#/kategoria/500000/505700", "Kocsicipő|#/kategoria/510000/514900", "Kesztyű (télen)|#/kategoria/500000/505700", "3 db kocsikabát|#/kategoria/500000/505100", "Overál, télen bundazsák|#/kategoria/500000/505500", "Mosószer, öblítő a babának|#/kategoria/540000/545400", "Szekrény a babaruhák tárolásához|#/kategoria/550000/555300"]],
 ["Szoptatás, etetés", ["Textilpelenka|#/kategoria/520000/524900", "3-4 db szoptatós melltartó|#/kategoria/490000/494900", "3-4 db szoptatós hálóing, vagy pizsama|#/kategoria/490000/495200", "Szoptatós párna|#/kategoria/490000/495400", "Babamérleg|#/kategoria/540000/545200", "Bimbókiemelő|#/kategoria/540000/545100", "Bimbóvédő krém|#/kategoria/540000/545100", "Melltartó betét|#/kategoria/540000/545100", "Mellszívó|#/kategoria/540000/544900", "Sterilizáló tabletta vagy folyadék|#/kategoria/540000/545400", "5 db cumisüveg|#/kategoria/540000/545200", "Cumisüveg melegítő|#/kategoria/540000/545200", "Tápszertároló, tápszeradagoló|#/kereses?q=t%C3%A1pszer", "6-8 db előke|#/kategoria/540000/545600", "Cumisüvegmosó kefe|#/kategoria/540000/545400", "Sterilizáló készülék|#/kategoria/540000/545400"]],
 ["Alvás, altatás", ["/hálóka|#/kategoria/500000/505400", "Kiságy|#/kategoria/550000/555000", "Matrac a kiságyba|#/kategoria/550000/555200", "Rácsvédő vagy rácsvédő párna|#/kategoria/550000/556900", "Ágyneműgarnitúra|#/kategoria/550000/556800", "3 db lepedő|#/kategoria/550000/556900", "3 db matracvédő|#/kereses?q=matracv%C3%A9d%C5%91", "3 db babatakaró|#/kategoria/550000/556900", "Cumi|#/kategoria/540000/545200", "Bébiőr|#/kategoria/570000/574900", "Légzésfigyelő|#/kategoria/570000/574900"]],
 ["Fürdetés, pelenkázás, ápolás", ["Pelenkázó komód|#/kategoria/550000/555300", "Pelenkázó lap: merev vagy puha|#/kereses?q=pelenk%C3%A1z%C3%B3%20lap", "Pelenkázó alátét - eldobható vagy mosható|#/kereses?q=pelenk%C3%A1z%C3%B3%20al%C3%A1t%C3%A9t", "Fültisztító pálca|#/kereses?q=f%C3%BCltiszt%C3%ADt%C3%B3", "2 db fürdőlepedő|#/kategoria/520000/525000", "Fésű, hajkefe|#/kategoria/520000/525000", "Körömcsipesz vagy körömvágó olló|#/kategoria/520000/525000", "Lázmérő|#/kategoria/520000/525000", "Mosdókesztyű, mosdószivacs|#/kategoria/520000/525000", "Orrszívó|#/kategoria/520000/525000", "Vízhőmérő|#/kategoria/520000/525000", "Babakád, kádállvány|#/kategoria/520000/525100", "Fürdetőszer|#/kategoria/520000/525300", "Popsikrém|#/kategoria/520000/525300", "Babaolaj, testápoló|#/kategoria/520000/525300", "Eldobható pelenka|#/kategoria/520000/524900", "Pelenkatartó vödör és utántöltő zacskó|#/kategoria/520000/524900", "8-10 db textilpelenka|#/kategoria/520000/524900", "Nedves törlőkendő|#/kategoria/520000/525300", "Vatta, gézlap", "Alkohol a köldök ápolásához"]],
 ["Séta, utazás", ["Multifunkciós babakocsi|#/kategoria/560000/564900", "Babahordozó|#/kategoria/670000/674900", "Pelenkázó táska|#/kategoria/490000/495300", "Utazóágy|#/kategoria/550000/555000"]],
 ["Egyéb hasznos eszközök babának és mamának", ["Babakocsihoz esővédő, szúnyogháló|#/kategoria/560000/565000", "Babakocsihoz bundazsák, vagy lábzsák|#/kategoria/560000/565000", "Babakocsira napernyő, napellenző|#/kategoria/560000/565000", "Babakocsira mózeskosár|#/kategoria/560000/565100", "Pólya, angolpólya, kókuszpólya|#/kategoria/550000/556900", "Szúnyogháló kiságyra|#/kategoria/550000/556900", "Éjjeli fény|#/kategoria/570000/575000", "Légtisztító|#/kereses?q=l%C3%A9gtiszt%C3%ADt%C3%B3", "Párásító|#/kereses?q=p%C3%A1r%C3%A1s%C3%ADt%C3%B3", "Szakkönyv kismamáknak", "Baby on board matrica autóra|#/termek/1113531", "Babanapló|#/kategoria/660000/666700", "Szívhangfigyelő|#/kategoria/490000/495500", "Kismama harisnya|#/kategoria/490000/494900", "Kismama hastartó pánt, bandázs|#/kategoria/490000/494900", "Gátregeneráló permet|#/kategoria/490000/495600", "Cumitartó tok, cumilánc|#/kategoria/540000/545200", "Játszó vagy altatócumi|#/kategoria/540000/545200", "Tápszeradagoló|#/kategoria/540000/545200", "Tejtároló edények, tejtároló fagyasztózacskók|#/kategoria/540000/545200", "Tejgyűjtő kagyló|#/kereses?q=kagyl%C3%B3", "Bimbóvédő|#/kategoria/540000/545100", "Mellnyugtató párna|#/kategoria/540000/545100", "Tejserkentő italok, kapszulák, teák|#/kategoria/540000/545100", "Kismama pihenőpárna|#/kategoria/490000/495400", "Melltisztító törlőkendő|#/kategoria/540000/545100", "Hasfájásra: hascsikarás elleni készítmény vagy szélcső", "Elfordulásgátló párna|#/kategoria/550000/556900"]]
];
const kelHref=t=>!t?null:t[0]==='#'?t:t[0]==='c'?'#/kategoria/'+t.slice(1):'#/kereses?q='+encodeURIComponent(t.slice(1));
const BLOG=[
 ['https://b.kangaboo.hu/amit-a-baba-fogzasrol-tudni-erdemes-3-topik','https://kangaboo.hu/blog/wp-content/uploads/2025/04/baba-fogzas-jelei-tunetei-kangaboo-babablog.jpg','Babaápolás','Amit a baba fogzásáról tudni érdemes','A fogzás jelei és tünetei, és hogyan segíthetsz a kicsinek ebben az időszakban.'],
 ['https://b.kangaboo.hu/babaruha-mosasa-gyik-10-pontban','https://kangaboo.hu/blog/wp-content/uploads/2024/04/babaruha-szaritasa-szabadban.jpg','Babaruha','Babaruha mosása: GYIK 10 pontban','Hány fokon, milyen szerrel, és kell-e mosni az új ruhát az első viselés előtt?'],
 ['https://b.kangaboo.hu/biztonsag-otthon-es-tavol-3-temaban','https://kangaboo.hu/blog/wp-content/uploads/2024/03/gyermekbiztos-konnektorvedo-kangaboo.jpg','Biztonság','Biztonság otthon és távol, 3 témában','Konnektorvédőtől az autósülésig: így lesz biztonságos a környezet a gyerek körül.'],
];
const LOGO='assets/img/fooldal/logo.png';
const MAILTO='info@kangaboo.hu';
// a kangaboo.hu/markak oldalon logóval kiemelt márkák (név nagybetűvel → fájl az assets/img/markak/ mappában, adatbeli azonosító)
const BRAND_LOGOS={'COCCODRILLO':'coccodrillo.jpg','NAME IT':'nameit.jpg','D.D.STEP':'ddstep.jpg','LIONELO':'lionelo.jpg','KIKKA BOO':'kikkaboo.jpg','AVENT':'avent.png','CYBEX':'cybex.jpg','FISHER PRICE':'fisherprice.jpg'};
// a böngésző saját ellenőrzése + hibaüzenet a mező alatt
// gépelés közben: ha a mező már érvényes, a hibaüzenete eltűnik
function liveErrors(form){
  if(form.dataset.live) return; form.dataset.live='1';
  const fix=e=>{ const el=e.target; if(!el.checkValidity||!el.checkValidity()) return;
    const host=el.closest('.field')||el.closest('.consent'); const m=host&&host.querySelector('.err'); if(m) m.remove(); el.removeAttribute('aria-invalid');
    if(form.checkValidity()) $$('[data-live-clear]',form).forEach(x=>x.textContent=''); };
  form.addEventListener('input',fix); form.addEventListener('change',fix);
}
function validForm(form){
  liveErrors(form);
  $$('.err',form).forEach(e=>e.remove());
  const bad=$$('input,select,textarea',form).filter(el=>!el.checkValidity());
  bad.forEach(el=>{
    const host=el.closest('.field')||el.closest('.consent'); if(!host) return;
    const m=document.createElement('span'); m.className='err';
    m.textContent=el.validity.customError?el.validationMessage:el.type==='checkbox'?'A továbblépéshez fogadd el.':el.validity.valueMissing?'Kérjük, töltsd ki ezt a mezőt.':el.type==='email'?'Adj meg érvényes e-mail címet (pl. nev@pelda.hu).':el.type==='tel'?'Adj meg érvényes telefonszámot.':'Ellenőrizd a megadott értéket.';
    host.appendChild(m); el.setAttribute('aria-invalid','true');
  });
  $$('input,select,textarea',form).filter(el=>el.checkValidity()).forEach(el=>el.removeAttribute('aria-invalid'));
  if(bad.length){ bad[0].focus(); return false; }
  return true;
}
window.submitMailForm=(form,subject)=>{
  if(!validForm(form)) return false;
  const lines=$$('[data-l]',form).map(el=>el.value?`${el.dataset.l}: ${el.tagName==='SELECT'?el.options[el.selectedIndex].text:el.value}`:null);
  if(window.KB_FORM_ENDPOINT) fetch(window.KB_FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subject,lines})}).catch(()=>{});
  form.reset(); $$('.err',form).forEach(e=>e.remove());
  form.insertAdjacentHTML('beforeend','<p class="form-ok" role="status">Köszönjük, megkaptuk! Munkatársunk 1 munkanapon belül jelentkezik.</p>');
  toast('Köszönjük, megkaptuk az üzeneted!');
  return false;
};
// naptári napok a kampány utolsó napjáig (0 = ma az utolsó nap, negatív = lejárt)
const daysLeft=d=>{const t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(d+'T00:00:00')-t)/864e5);};
const MONTHS=['január','február','március','április','május','június','július','augusztus','szeptember','október','november','december'];
const huDate=iso=>{const [y,m,d]=iso.split('-').map(Number);return `${y}. ${MONTHS[m-1]} ${d}`;};
function storesHTML(withMap){
  const now=new Date(),h=now.getHours()+now.getMinutes()/60,sun=now.getDay()===0;
  return `<div class="stores">${STORES.map(s=>{const hrs=sun?s[5]:s[4],open=h>=hrs[0]&&h<hrs[1];
    const route=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Kangaboo '+s[2])}`;
    const gal=`#/info/galeria-${s[8]}`;
    return `<article class="store">
    <a class="simg" href="${gal}" aria-label="${esc(s[0])}: képek az áruházról"><img src="assets/img/regi/${s[6].replace('.pagespeed','').split('.ic.')[0]}" alt="A ${esc(s[0])} áruház belső tere" loading="lazy" onerror="imgFail(this)">
      <span class="open ${open?'':'closed'}"><i></i>${open?`Most nyitva, ${hrs[1]}:00-ig`:'Most zárva'}</span></a>
    <div class="sb"><h3>${esc(s[0])}<span class="size">${s[1]}</span></h3>
      <div class="line">${icon('i-pin')}<a href="${route}" target="_blank" rel="noopener">${esc(s[2])}</a></div>
      <div class="line">${icon('i-clock')}<span>Hétfő–szombat ${s[4][0]}–${s[4][1]}, vasárnap ${s[5][0]}–${s[5][1]}</span></div>
      <div class="line">${icon('i-phone')}<a href="tel:${s[3].replace(/\s/g,'')}">${s[3]}</a></div>
      ${withMap?`<a href="${route}" target="_blank" rel="noopener"><img class="store-map" src="assets/img/regi/${s[7]}.png" alt="Térkép: ${esc(s[0])}" loading="lazy" onerror="this.parentNode.remove()"></a>`:''}
      <div class="store-acts"><a class="btn btn-line btn-sm" href="${route}" target="_blank" rel="noopener">${icon('i-route','sm')}Útvonaltervezés</a><a class="btn btn-soft btn-sm" href="${gal}">${icon('i-photo','sm')}Képek</a></div>
    </div></article>`}).join('')}</div>`;
}
function adviceHTML(){
  return `<div class="advice">
    <div class="ad-l">
      <h2>Ingyenes tanácsadás a baba érkezése előtt</h2>
      <p>Szakértő kollégánk visszahív, és egyeztetünk egy időpontot, amikor személyesen, valamelyik áruházunkban végigvesszük a teendőket.</p>
      <ul>
        <li><span class="ck">${icon('i-check')}</span>Milyen szempontok alapján válassz babakocsit és autósülést?</li>
        <li><span class="ck">${icon('i-check')}</span>Mire lesz szükséged a születés utáni első hetekben?</li>
        <li><span class="ck">${icon('i-check')}</span>Mi kerüljön a babakelengyébe? <a href="#/babakelengye" class="link-arrow">Babakelengye-lista</a></li>
      </ul>
      <div class="ad-photo"><img src="assets/img/regi/xfree-support-img.png" alt="" width="64" height="64">Hívhatsz is: <a href="tel:+36205396930" class="link-arrow">+36 20 539 6930</a>, hétfőtől péntekig 8–15 óráig.</div>
    </div>
    <form class="form-card" novalidate onsubmit="return submitMailForm(this,'Visszahívást kérek – ingyenes tanácsadás')">
      <h3>Kérj visszahívást</h3>
      <div class="row2">
        <div class="field"><label for="an">Név</label><input id="an" data-l="Név" autocomplete="name" required></div>
        <div class="field"><label for="ap">Telefonszám</label><input id="ap" data-l="Telefonszám" type="tel" autocomplete="tel" required pattern="[+0-9 ()\\-]{7,}"></div>
      </div>
      <div class="field"><label for="ae">E-mail cím</label><input id="ae" data-l="E-mail" type="email" autocomplete="email" required></div>
      <div class="field"><label for="as">Melyik áruházban találkoznánk?</label><select id="as" data-l="Áruház">${STORES.map(s=>`<option>${esc(s[0])}</option>`).join('')}</select></div>
      <div class="field"><label for="am">Miben segíthetünk? (nem kötelező)</label><textarea id="am" data-l="Üzenet" rows="3" placeholder="Pl. a 32. hétben vagyok, babakocsit és autósülést keresek."></textarea></div>
      <label class="consent"><input type="checkbox" required><span>Elolvastam és elfogadom az <a href="#/info/adatvedelem">adatvédelmi tájékoztatót</a>.</span></label>
      <button class="btn btn-primary">Visszahívást kérek</button>
    </form>
  </div>`;
}
const railNav = id => `<div class="rail-nav"><button aria-label="Előző" onclick="document.getElementById('${id}').scrollBy({left:-document.getElementById('${id}').clientWidth,behavior:'smooth'})">${icon('i-arrow','sm flip')}</button><button aria-label="Következő" onclick="document.getElementById('${id}').scrollBy({left:document.getElementById('${id}').clientWidth,behavior:'smooth'})">${icon('i-arrow','sm')}</button></div>`;

/* ---------- pages ---------- */
const ARR_L='&#8249;', ARR_R='&#8250;';
const TINTS=['var(--orange-t)','var(--pink-t)','var(--sun-t)','var(--lime-t)','var(--blue-t)'];
// akciós kártya (főoldali sáv és „Ehhez ajánljuk”): képmező logószín-tónusban, kedvezmény, kedvenc, kosárba
function saleCard(p,i){
  return `<article class="ak">
    <a class="ak-img" href="#/termek/${p.i}" style="background:${TINTS[i%5]}"><img src="${esc(img(p))}" alt="${esc(p.n)}" loading="lazy" onerror="imgFail(this)"><span class="ak-off">−${p.d}%</span></a>
    <button class="ak-fav ${favs.has(p.i)?'on':''}" data-fav="${p.i}" aria-label="Kedvencekhez" onclick="toggleFav('${p.i}')">${icon('i-heart')}</button>
    <div class="ak-txt"><span class="ak-brand">${esc(p.b)}</span><a class="ak-name" href="#/termek/${p.i}">${esc(p.n)}</a>
      <div class="ak-price"><b>${ft(p.p)}</b><s>${ft(p.o)}</s></div><span class="ak-save">${ft(p.o-p.p)}-tal kedvezőbb</span></div>
    <button class="btn ak-add" onclick="cartBtn(this,'${p.i}')">Kosárba</button>
  </article>`;
}
// lapozható sáv: nyilak a végén letiltva, haladásjelző
function stripNav(row,prev,next,bar){
  const step=()=>(row.querySelector('.ak')?.offsetWidth||200)+22;
  prev.onclick=()=>row.scrollBy({left:-step()*2,behavior:'smooth'}); next.onclick=()=>row.scrollBy({left:step()*2,behavior:'smooth'});
  const upd=()=>{ const m=row.scrollWidth-row.clientWidth, w=row.clientWidth/row.scrollWidth*100; bar.style.width=w+'%'; bar.style.left=(m?row.scrollLeft/m*(100-w):0)+'%'; prev.disabled=row.scrollLeft<4; next.disabled=row.scrollLeft>m-4; };
  row.addEventListener('scroll',upd,{passive:true}); addEventListener('resize',upd); upd();
}
const pad2=n=>String(n).padStart(2,'0');
function countdown(end){ let s=Math.max(0,(new Date(end+'T23:59:59')-now())/1000|0); const d=s/86400|0; s%=86400; const h=s/3600|0; s%=3600; const m=s/60|0; s%=60;
  return [[d,'nap'],[h,'óra'],[m,'perc'],[s,'mp']].map(([v,l])=>`<div><b>${pad2(v)}</b><small>${l}</small></div>`).join(''); }
// a hét: hétfőtől vasárnapig, a hónap hányadik hete
function weekLabel(){ const t=now(), mo=new Date(t); mo.setDate(t.getDate()-((t.getDay()+6)%7)); const su=new Date(mo); su.setDate(mo.getDate()+6);
  const M=x=>MONTHS[x.getMonth()][0].toUpperCase()+MONTHS[x.getMonth()].slice(1);
  return `${Math.ceil(mo.getDate()/7)}. hét · ${M(mo)} ${mo.getDate()}–${su.getMonth()===mo.getMonth()?'':M(su)+' '}${su.getDate()}.`; }
function storeOpen(st){ const t=now(), h=t.getDay()===0?st[5]:st[4], x=t.getHours()+t.getMinutes()/60;
  return x>=h[0]&&x<h[1]?`Most nyitva, ${h[1]}:00-ig`:x<h[0]?`Ma ${h[0]}:00-tól nyit`:'Ma már zárva'; }
const nlBand=()=>`<div class="rainbow-bar" aria-hidden="true"></div><section class="news-band"><div class="wrap">
  <div><h2>Elsőként tudd meg a heti akciókat</h2><p>Hírlevél hetente egyszer, bármikor leiratkozhatsz.</p></div>
  <form novalidate onsubmit="return nlQuick(this)"><label class="sr-only" for="nlq">E-mail címed</label><input id="nlq" type="email" required placeholder="E-mail címed" autocomplete="email"><button class="btn btn-primary">Feliratkozom</button></form>
</div></section>`;
window.nlQuick=f=>{ const e=f.querySelector('input'); if(!e.checkValidity()){ e.setAttribute('aria-invalid','true'); e.focus(); toast('Adj meg egy érvényes e-mail címet'); return false; }
  f.outerHTML=`<p class="nl-ok" role="status">Köszönjük! Elküldtük a megerősítő levelet a(z) ${esc(e.value)} címre.</p>`; return false; };

// kiemelt márkák logóval (főoldal és Márkák oldal), a kangaboo.hu/markak sorrendjében
const BRAND_NAMES={'COCCODRILLO':'Coccodrillo','NAME IT':'Name it','D.D.STEP':'D.D.Step','LIONELO':'Lionelo','KIKKA BOO':'Kikka Boo','AVENT':'Philips Avent','CYBEX':'Cybex','FISHER PRICE':'Fisher-Price'};
const brandLogosHTML=()=>`<div class="brand-logos">${Object.entries(BRAND_LOGOS).map(([n,f])=>`<a href="#/marka/${encodeURIComponent(n)}"><img src="assets/img/markak/${f}" alt="${esc(BRAND_NAMES[n]||n)}" loading="lazy"></a>`).join('')}</div>`;
function pageHome(){
  const act=activeCampaigns(), banners=BANNERS.filter(running);
  const picks=act.flatMap(c=>c.picks||[]);
  app.innerHTML=`
  ${banners.length?`<section class="bnr" id="bnr" aria-roledescription="carousel" aria-label="Kiemelt ajánlatok">
    <div class="bn-track" id="bntrack">${banners.map((b,i)=>`<a class="bn-slide" href="${b.href}" role="group" aria-roledescription="dia" aria-label="${i+1} / ${banners.length}: ${esc(b.alt)}"><img src="${FI}${b.img}" alt="${esc(b.alt)}" width="1905" height="400" ${i?'loading="lazy"':''}></a>`).join('')}</div>
    <button class="bn-arr prev" aria-label="Előző ajánlat">${ARR_L}</button><button class="bn-arr next" aria-label="Következő ajánlat">${ARR_R}</button>
    <div class="bn-dots">${banners.map((_,i)=>`<button aria-label="${i+1}. ajánlat"></button>`).join('')}</div>
  </section>`:''}
  ${act.length?`<section class="sec deals-sec"><div class="wrap">
    <div class="show-wrap" id="showwrap">
      <div class="thumbs" role="tablist" aria-label="A hét akciói">${act.map((c,i)=>`<button class="thumb" role="tab" style="--c:${c.col}" data-i="${i}" aria-selected="${!i}" aria-current="${!i}"><img src="${FI}kamp-${c.id}.jpg" alt="" loading="lazy"><span>${esc(c.name)}</span><i class="bar"></i></button>`).join('')}</div>
    <div class="sec-h"><div><span class="eyebrow">${weekLabel()}</span><h2>A hét akciói</h2></div><a class="more" href="#/akciok">Összes akció (${act.length})</a></div>
      <a class="show" id="show" href="#/akciok"><div class="img"><img id="s-img" src="" alt=""></div>
        <div class="txt"><span class="brand" id="s-brand"></span><h3 id="s-h"></h3><span class="disc" id="s-d"></span><span class="count-l">Az akció vége:</span><div class="count" id="s-count" aria-live="off"></div><span><span class="btn btn-primary">Megnézem az akciót</span></span></div></a>
    </div></div></section>`:''}
  ${picks.length?`<section class="sec ak-sec" id="akSec"><div class="wrap">
    <div class="sec-h"><div><span class="eyebrow">A hét akcióiból válogattunk</span><h2>Most kedvezőbb áron</h2></div>
      <div class="ak-nav"><a class="more" href="#/akciok">Minden akciós termék</a><button class="ak-arr" id="pcprev" aria-label="Előző termékek">${ARR_L}</button><button class="ak-arr" id="pcnext" aria-label="Következő termékek">${ARR_R}</button></div></div>
    <div class="ak-row" id="pcrow"></div><div class="ak-bar"><i id="pcbar"></i></div>
  </div></section>`:''}
  <section class="sec"><div class="wrap">
    <div class="sec-h"><h2>Kiemelt márkák</h2><a class="more" href="#/markak">Összes márka</a></div>
    ${brandLogosHTML()}
  </div></section>
  <section class="sec kel-sec"><div class="wrap">
    <div class="sec-h"><div><span class="eyebrow">Babavárás</span><h2>Készülsz a baba érkezésére?</h2></div></div>
    <div class="noshow"><img src="${FI}babaszoba.jpg" alt="Berendezett babaszoba" loading="lazy">
      <div class="txt"><h3>Babakelengye-lista, lépésről lépésre</h3><p>Ruházat, alvás, fürdetés, etetés, utazás és biztonság: egy helyen látod, mire lesz szükség a születés utáni hetekben. Minden tétel a megfelelő termékekhez visz.</p>
        <div class="cta"><a class="btn btn-primary" href="#/babakelengye">Megnézem a listát</a><a class="btn btn-ghost" href="#tanacs" onclick="event.preventDefault();document.getElementById('tanacs').scrollIntoView({behavior:'smooth'})">Ingyenes tanácsadás</a></div></div></div>
  </div></section>
  <section class="sec duo-sec" id="tanacs"><div class="wrap duo">
    <div class="panel loyal-p"><span class="eyebrow">Törzsvásárlói program</span><h2>Minden vásárlással gyűjtesz.</h2><p>Online és az áruházakban is. A pontokat a következő vásárlásnál levonjuk.</p>
      <div class="nums"><div><b>2</b><span>pont / 100 Ft</span></div><div><b>1 Ft</b><span>egy pont értéke</span></div><div><b>80%</b><span>fizethető pontokkal</span></div></div>
      <a class="btn btn-primary" href="#/torzsvasarlo">Csatlakozom</a></div>
    <div class="panel advice-p"><span class="eyebrow">Ingyenes tanácsadás</span><h2>Babakocsi, autósülés, kelengye: segítünk választani.</h2><p>Kollégánk visszahív, és egyeztetünk egy személyes időpontot valamelyik áruházunkban.</p>
      <form novalidate onsubmit="return submitMailForm(this,'Visszahívást kérek – ingyenes tanácsadás')">
        <div class="row"><label class="sr-only" for="hn">Név</label><input id="hn" data-l="Név" placeholder="Név" autocomplete="name" required><label class="sr-only" for="hp">Telefonszám</label><input id="hp" data-l="Telefonszám" type="tel" placeholder="Telefonszám" autocomplete="tel" required pattern="[+0-9 ()\\-]{7,}"></div>
        <label class="sr-only" for="hs">Áruház</label><select id="hs" data-l="Áruház" required><option value="">Melyik áruházban találkoznánk?</option>${STORES.map(x=>`<option>${esc(x[0])}</option>`).join('')}</select>
        <label class="consent"><input type="checkbox" required><span>Elfogadom az <a href="#/info/adatvedelem">adatvédelmi tájékoztatót</a>.</span></label>
        <button class="btn btn-primary">Visszahívást kérek</button></form></div>
  </div></section>
  <section class="sec"><div class="wrap">
    <div class="sec-h"><h2>Tanácsok szülőknek</h2><a class="more" href="#/blog">Minden cikk</a></div>
    <div class="hposts">${BLOG.slice(0,3).map((b,i)=>`<a class="hpost" href="#/blog/${b[0].split("/").pop()}"><img src="${FI}blog-${i+1}.jpg" alt="" loading="lazy"><div class="t"><small>${esc(b[2])}</small><h3>${esc(b[3])}</h3></div></a>`).join('')}</div>
  </div></section>
  <section class="sec stores-sec"><div class="wrap">
    <div class="sec-h"><h2>6 áruház, ingyenes átvétel</h2><a class="more" href="#/uzleteink">Térképek, nyitvatartás</a></div>
    <div class="storelist">${STORES.map(st=>{const [city,...r]=st[0].split(' ');const a=city==='STOP.SHOP.'?[r.join(' '),city]:[city,r.join(' ')];return `<a class="hstore" href="#/uzleteink"><b>${esc(a[0])}</b>${esc(a[1])}<span class="open">${storeOpen(st)}</span></a>`}).join('')}</div>
  </div></section>
  ${nlBand()}`;
  homeBehaviour(act,picks);
}
function homeBehaviour(act,picks){
  const alive=el=>el&&document.contains(el);
  // banner: 3 mp, nyíl, pötty, húzás, ←/→; egér fölötte vagy háttérfül: áll
  const b=$('#bnr');
  if(b){ const tr=$('#bntrack'), n=tr.children.length, dots=[...$$('.bn-dots button',b)]; let i=0, t, hold=false;
    const go2=k=>{ i=(k+n)%n; tr.style.transform=`translateX(${-100*i}%)`; dots.forEach((d,j)=>d.setAttribute('aria-current',j===i)); [...tr.children].forEach((s,j)=>s.setAttribute('aria-hidden',j!==i)); };
    const loop=()=>{ clearInterval(t); t=setInterval(()=>{ if(!alive(b)) return clearInterval(t); if(!hold&&!document.hidden) go2(i+1); },3000); };
    $('.bn-arr.prev',b).onclick=()=>{go2(i-1);loop()}; $('.bn-arr.next',b).onclick=()=>{go2(i+1);loop()};
    dots.forEach((d,k)=>d.onclick=()=>{go2(k);loop()});
    b.onmouseenter=()=>hold=true; b.onmouseleave=()=>hold=false;
    let x0=null; b.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});
    b.addEventListener('touchend',e=>{ if(x0==null) return; const dx=e.changedTouches[0].clientX-x0; if(Math.abs(dx)>40){go2(i+(dx<0?1:-1));loop()} x0=null; });
    const key=e=>{ if(!alive(b)) return removeEventListener('keydown',key); if(e.target.closest('input,textarea,select,[contenteditable]')) return;
      if(e.key==='ArrowLeft'){go2(i-1);loop()} else if(e.key==='ArrowRight'){go2(i+1);loop()} };
    addEventListener('keydown',key); go2(0); loop(); }
  // a hét akciói: 4 mp-enként vált, visszaszámláló, bélyegkép
  const sw=$('#showwrap');
  if(sw){ let cur=0, paused=false, t; const s=$('#show');
    const show=k=>{ cur=k; const c=act[k]; s.classList.add('fade');
      setTimeout(()=>{ s.style.setProperty('--c',c.col); s.style.setProperty('--c-t',c.ct); s.href=campaignHref(c);
        $('#s-img').src=FI+'kamp-'+c.id+'.jpg'; $('#s-img').alt=c.name+' kampány'; $('#s-brand').textContent=c.name; $('#s-h').textContent=c.title; $('#s-d').textContent=c.disc;
        $('#s-count').innerHTML=countdown(c.end); s.classList.remove('fade'); },document.hidden?0:250);
      $$('.thumb',sw).forEach(x=>{ const on=+x.dataset.i===k; x.setAttribute('aria-current',on); x.setAttribute('aria-selected',on); if(on){ const bar=x.querySelector('.bar'); bar.style.animation='none'; bar.offsetWidth; bar.style.animation=''; } }); };
    const tick=setInterval(()=>{ if(!alive(sw)) return clearInterval(tick); $('#s-count').innerHTML=countdown(act[cur].end); },1000);
    const loop=()=>{ clearInterval(t); t=setInterval(()=>{ if(!alive(sw)) return clearInterval(t); if(!paused) show((cur+1)%act.length); },4000); };
    sw.onmouseenter=()=>{paused=true;sw.classList.add('paused')}; sw.onmouseleave=()=>{paused=false;sw.classList.remove('paused')};
    $('.thumbs',sw).onclick=e=>{ const x=e.target.closest('.thumb'); if(x){ show(+x.dataset.i); loop(); } };
    show(0); loop(); }
  // akciós termékek a futó kampányokból (valódi termékadat, kampányárral)
  const row=$('#pcrow');
  if(row) ensureCards(picks).then(()=>{ if(!alive(row)) return;
    const ps=picks.map(id=>BYID[id]).filter(p=>p&&p.m&&p.o>p.p);
    if(!ps.length){ $('#akSec').remove(); return; }
    row.innerHTML=ps.slice(0,12).map(saleCard).join(''); stripNav(row,$('#pcprev'),$('#pcnext'),$('#pcbar')); },()=>$('#akSec')?.remove());
}
function trioHTML(){
  return `<div class="wrap trio">
    <div class="loyal">
      <img class="card-img" src="assets/img/regi/xaffiliate-card.png" alt="Kangaboo törzsvásárlói kártya" width="142" height="94" loading="lazy">
      <h2>Törzsvásárlói program</h2>
      <div class="pts"><strong>2 pont</strong><span>minden elköltött 100 Ft után</span></div>
      <ul>
        <li>${icon('i-check')}<span>1 pont = 1 Ft kedvezmény a következő vásárlásnál</span></li>
        <li>${icon('i-check')}<span>A pontokkal a termék árának akár 80%-át kifizetheted</span></li>
        <li>${icon('i-check')}<span>Áruházban 300 000 Ft feletti számlánál 100 Ft-onként 5 pont</span></li>
      </ul>
      <a href="#/torzsvasarlo" class="btn btn-light">A program részletei</a>
    </div>
    <a class="side-card gift" href="#/ajandekutalvany"><div><h3>Ajándékutalvány</h3><p>Ha nem tudod, mire van szükség: a szülők maguk választhatnak a teljes kínálatból.</p><span class="link-arrow">Utalvány választása ${icon('i-arrow','sm')}</span></div><img src="assets/img/regi/xajandekutalvany.jpg" alt="Kangaboo ajándékutalvány" loading="lazy"></a>
    <a class="side-card news" href="#/hirlevel"><div><h3>Hírlevél</h3><p>Minden héten új akciók: értesülj elsőként a legújabb termékekről és ajánlatokról.</p><span class="link-arrow">Feliratkozás ${icon('i-arrow','xs')}</span></div><img src="assets/img/regi/xnewsletter-img.png" alt="" loading="lazy" style="object-fit:contain"></a>
  </div>`;
}
/* ---------- listing (category / brand / search / sale / new) ---------- */
const SORTS={latest:'Legújabb elöl',pop:'Népszerűség',new:'Újdonságok elöl',asc:'Ár szerint növekvő',desc:'Ár szerint csökkenő',disc:'Legnagyobb kedvezmény',name:'Név (A–Z)'};
const PAGE=24;
let L=null; // current listing state
// szűrők a címben: akcio, uj, marka*, meret*, min, max, rend (a q és k paraméter marad)
const FKEYS=['akcio','uj','marka','meret','min','max','rend'];
function readF(L,opt){
  const u=new URLSearchParams(location.hash.split('?')[1]||'');
  L.sale=u.get('akcio')==='1'; L.nw=u.get('uj')==='1';
  L.brands=new Set(u.getAll('marka'));
  const sz=new Map(opt.base.flatMap(p=>p.s||[]).map(x=>[String(x),x]));
  L.sizes=new Set(u.getAll('meret').map(x=>sz.has(x)?sz.get(x):x));
  L.min=/^\d+$/.test(u.get('min')||'')?u.get('min'):''; L.max=/^\d+$/.test(u.get('max')||'')?u.get('max'):'';
  const rd=u.get('rend'); if(rd&&SORTS[rd]&&(opt.sorts||Object.keys(SORTS)).includes(rd)) L.sort=rd;
}
function writeF(L,opt){
  const [path,qs]=location.hash.split('?'); const u=new URLSearchParams(qs||'');
  FKEYS.forEach(k=>u.delete(k));
  if(L.sale) u.set('akcio','1'); if(L.nw) u.set('uj','1');
  L.brands.forEach(b=>u.append('marka',b)); L.sizes.forEach(x=>u.append('meret',x));
  if(L.min) u.set('min',L.min); if(L.max) u.set('max',L.max);
  if(L.sort!==(opt.defaultSort||'pop')) u.set('rend',L.sort);
  const h=path+(u.toString()?'?'+u:'');
  if(h!==location.hash) history.replaceState(null,'',h);
  L.h=location.hash;
}
function listing(opt){
  // opt: {key, head, base[], chips:[{id,label,n,href,on}], defaultSort}
  if(!L||L.key!==opt.key||location.hash!==L.h){ L={key:opt.key,brands:new Set(),sizes:new Set(),min:'',max:'',sale:false,nw:false,sort:opt.defaultSort||'pop',shown:PAGE,bq:''}; readF(L,opt); }
  app.innerHTML=`${opt.head}${opt.pre||''}
  <div class="wrap">
    ${opt.chips&&opt.chips.length?`<div class="chips">${opt.chips.map(c=>`<a class="chip ${c.on?'on':''}" href="${c.href}">${esc(c.label)}${c.n!=null?` <span>${c.n}</span>`:''}</a>`).join('')}</div>`:''}
    <div class="listing">
      <aside class="filters" id="filters" aria-label="Szűrők"></aside>
      <div>
        <div class="toolbar">
          <button class="btn btn-soft filter-btn" onclick="openFilters(this)" aria-haspopup="dialog">${icon('i-filter','sm')}Szűrők</button>
          <div class="res" id="res"></div>
          <select id="sort" aria-label="Rendezés">${Object.entries(SORTS).filter(([k])=>(opt.sorts||Object.keys(SORTS).filter(x=>x!=='latest')).includes(k)).map(([k,v])=>`<option value="${k}" ${L.sort===k?'selected':''}>${v}</option>`).join('')}</select>
        </div>
        <div class="active-f" id="activeF"></div>
        <div class="products" id="grid"></div>
        <div class="loadmore" id="more"></div>
      </div>
    </div>
  </div>`;
  const base=opt.base;
  $('#sort').onchange=e=>{L.sort=e.target.value;L.shown=PAGE;draw();};
  function apply(skip){
    const mn=+L.min||0, mx=+L.max||Infinity;
    return base.filter(p=>
      (skip==='brand'||!L.brands.size||L.brands.has(p.b)) &&
      (skip==='size'||!L.sizes.size||(p.s||[]).some(s=>L.sizes.has(s))) &&
      (!L.sale||p.d>0) && (!L.nw||p.w) &&
      (p.p==null||(p.p>=mn&&p.p<=mx)));
  }
  const mixed=new Set(base.flatMap(p=>p.t||[])).size>1, mum=p=>mixed&&(p.t||[]).includes('490000')?1:0;
  function sorted(arr){
    const a=[...arr];
    switch(L.sort){
      case 'asc': a.sort((x,y)=>(x.p||0)-(y.p||0)); break;
      case 'desc': a.sort((x,y)=>(y.p||0)-(x.p||0)); break;
      case 'disc': a.sort((x,y)=>y.d-x.d||x.k-y.k); break;
      case 'name': a.sort((x,y)=>x.n.localeCompare(y.n,'hu')); break;
      case 'latest': a.sort((x,y)=>(+y.i)-(+x.i)); break;   // közelítés: a webshop sorban növekvő termékazonosítót ad
      case 'new': a.sort((x,y)=>(y.w|0)-(x.w|0)||x.k-y.k); break;
      default: a.sort((x,y)=>mum(x)-mum(y)||x.k-y.k); // vegyes listán a kismama termékek hátrébb kerülnek, babatermékek elöl
    }
    return a;
  }
  function focusKey(root){
    const ae=document.activeElement; if(!ae||!root||!root.contains(ae)) return null;
    if(ae.id) return '#'+CSS.escape(ae.id);
    if(ae.dataset.brand!=null) return `[data-brand="${CSS.escape(ae.dataset.brand)}"]`;
    if(ae.dataset.size!=null) return `[data-size="${CSS.escape(ae.dataset.size)}"]`;
    return null;
  }
  function drawFilters(){
    const fk=focusKey($('#filters'));
    const forBrands=apply('brand'), forSizes=apply('size');
    const bc={}; forBrands.forEach(p=>{if(p.b) bc[p.b]=(bc[p.b]||0)+1});
    const allBrands=new Set(base.map(p=>p.b).filter(Boolean));
    const brands=[...allBrands].map(b=>[b,bc[b]||0]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'hu'));
    const sc={}; forSizes.forEach(p=>(p.s||[]).forEach(s=>sc[s]=(sc[s]||0)+1));
    const allSizes=[...new Set(base.flatMap(p=>p.s||[]))];
    allSizes.sort((a,b)=>sizeKey(a)-sizeKey(b)||String(a).localeCompare(String(b)));
    const prices=base.map(p=>p.p).filter(Boolean);
    const pmin=prices.length?Math.min(...prices):0, pmax=prices.length?Math.max(...prices):0;
    const bq=norm(L.bq);
    $('#filters').innerHTML=`
      <div class="fsheet-head"><h3>Szűrők</h3><button class="icon-btn" onclick="closeFilters()" aria-label="Szűrők bezárása">${icon('i-close')}</button></div>
      <div class="fgroup"><h4>Gyors szűrők</h4>
        ${opt.hideSale?'':`<label class="toggle">Csak akciós termékek<input type="checkbox" id="fSale" ${L.sale?'checked':''}></label>`}
        ${opt.hideNew?'':`<label class="toggle">Csak újdonságok<input type="checkbox" id="fNew" ${L.nw?'checked':''}></label>`}
      </div>
      <div class="fgroup"><h4>Ár (Ft)</h4>
        <div class="prange"><input type="number" id="fMin" placeholder="${pmin}" value="${esc(L.min)}" min="0" inputmode="numeric" aria-label="Minimum ár"><span>–</span><input type="number" id="fMax" placeholder="${pmax}" value="${esc(L.max)}" min="0" inputmode="numeric" aria-label="Maximum ár"></div>
      </div>
      ${brands.length>1?`<div class="fgroup"><h4>Márka ${L.brands.size?`<button id="clrB">Törlés</button>`:''}</h4>
        ${brands.length>8?`<input class="fsearch" id="fbq" placeholder="Márka keresése…" value="${esc(L.bq)}">`:''}
        <div class="fbrands">${brands.filter(([b])=>!bq||norm(b).includes(bq)).map(([b,n])=>`<label class="fcheck"><input type="checkbox" data-brand="${esc(b)}" ${L.brands.has(b)?'checked':''}>${esc(b)}<span>${n}</span></label>`).join('')}</div>
      </div>`:''}
      ${allSizes.length>1?`<div class="fgroup"><h4>Méret ${L.sizes.size?`<button id="clrS">Törlés</button>`:''}</h4>
        <div class="sizes-pick">${allSizes.slice(0,60).map(s=>`<button type="button" data-size="${esc(s)}" class="${L.sizes.has(s)?'on':''}" ${sc[s]?'':'disabled style="opacity:.35"'}>${esc(s)}</button>`).join('')}</div>
      </div>`:''}
      <div class="fsheet-foot"><button class="btn btn-primary btn-block" onclick="closeFilters()">Találatok mutatása</button></div>`;
    const f=$('#filters');
    const fs=$('#fSale',f); if(fs) fs.onchange=e=>{L.sale=e.target.checked;L.shown=PAGE;draw();};
    const fn=$('#fNew',f); if(fn) fn.onchange=e=>{L.nw=e.target.checked;L.shown=PAGE;draw();};
    let pd; const pr=()=>{clearTimeout(pd);pd=setTimeout(()=>{L.min=$('#fMin').value;L.max=$('#fMax').value;L.shown=PAGE;draw(true);},400)};
    $('#fMin',f).oninput=pr; $('#fMax',f).oninput=pr;
    $$('[data-brand]',f).forEach(c=>c.onchange=()=>{const b=c.dataset.brand; c.checked?L.brands.add(b):L.brands.delete(b); L.shown=PAGE; draw();});
    $$('[data-size]',f).forEach(c=>c.onclick=()=>{const s=c.dataset.size; L.sizes.has(s)?L.sizes.delete(s):L.sizes.add(s); L.shown=PAGE; draw();});
    const cb=$('#clrB',f); if(cb) cb.onclick=()=>{L.brands.clear();draw();};
    const cs=$('#clrS',f); if(cs) cs.onclick=()=>{L.sizes.clear();draw();};
    if(fk){ const n=$(fk,f); if(n) n.focus(); }
    const fbq=$('#fbq',f); if(fbq) fbq.oninput=()=>{L.bq=fbq.value; drawFilters(); const n=$('#fbq'); n.focus(); n.setSelectionRange(n.value.length,n.value.length);};
  }
  let gver=0;
  const SKCARD='<div class="sk-card" aria-hidden="true"><div class="sk sk-img"></div><div class="sk sk-line"></div><div class="sk sk-line short"></div></div>';
  function renderGrid(shown,focusIdx){
    const my=++gver, grid=$('#grid'); if(!grid) return;
    const ids=shown.map(x=>x.i);
    const paint=()=>{
      if(my!==gver||!document.body.contains(grid)) return;
      grid.removeAttribute('aria-busy');
      grid.innerHTML=shown.length?shown.map(x=>BYID[x.i]).filter(Boolean).map(card).join(''):`<div class="empty" style="grid-column:1/-1">${icon('i-search')}<h3>Nincs a szűrésnek megfelelő termék</h3><p>Próbálj kevesebb szűrőt használni.</p><button class="btn btn-primary" onclick="document.querySelector('#activeF [data-clear]')?.click()||location.reload()">Szűrők törlése</button></div>`;
      if(focusIdx!=null){ const a=$$('#grid .prod h3 a')[focusIdx]; if(a) a.focus(); else { const m=$('#moreBtn')||$('#sort'); if(m) m.focus(); } }
    };
    if(cardsReady(ids)) return paint();
    grid.setAttribute('aria-busy','true');
    grid.innerHTML=shown.map(x=>BYID[x.i]?card(BYID[x.i]):SKCARD).join('');
    ensureCards(ids).then(paint,()=>{ if(my===gver&&document.body.contains(grid)) loadError(); });
  }
  function draw(keepFilters,focusIdx){
    if(L.sort==='name'&&base.some(x=>x.n==null)){
      // a névsorrendhez a nevek a keresőindexben vannak
      const g=$('#grid'); if(g){ g.setAttribute('aria-busy','true'); g.innerHTML=SKCARD.repeat(Math.min(PAGE,base.length)||1); }
      const key=L.key; ensureSearch().then(()=>{ base.forEach(x=>{ if(x.n==null) x.n=NAMES[x.i]; }); if(L.key===key) draw(keepFilters,focusIdx); },()=>loadError());
      return;
    }
    const res=sorted(apply());
    const shown=res.slice(0,L.shown);
    $('#res').innerHTML=`<b>${res.length}</b> termék${res.length!==base.length?` <span class="muted">(összesen ${base.length})</span>`:''}`;
    const act=[];
    if(L.sale) act.push(['Akciós',()=>L.sale=false]);
    if(L.nw) act.push(['Újdonság',()=>L.nw=false]);
    if(L.min||L.max) act.push([`${L.min||0} – ${L.max||'∞'} Ft`,()=>{L.min='';L.max='';}]);
    L.brands.forEach(b=>act.push([b,()=>L.brands.delete(b)]));
    L.sizes.forEach(s=>act.push(['Méret: '+s,()=>L.sizes.delete(s)]));
    $('#activeF').innerHTML=act.map((a,i)=>`<button class="chip on" data-i="${i}">${esc(a[0])} ${icon('i-close','xs')}</button>`).join('')+(act.length>1?`<button class="chip" data-clear>Összes törlése</button>`:'');
    const refocus=()=>{ const c=$('#activeF button'); (c||$('#sort')).focus(); };
    $$('#activeF [data-i]').forEach(b=>b.onclick=()=>{act[+b.dataset.i][1]();L.shown=PAGE;draw();refocus();});
    const cl=$('#activeF [data-clear]'); if(cl) cl.onclick=()=>{L.sale=L.nw=false;L.min=L.max='';L.brands.clear();L.sizes.clear();L.shown=PAGE;draw();refocus();};
    renderGrid(shown,focusIdx);
    $('#more').innerHTML=res.length>L.shown?`<span class="muted" style="font-size:.85rem">${shown.length} / ${res.length} termék megjelenítve</span><div class="progress"><i style="width:${shown.length/res.length*100}%"></i></div><button class="btn btn-ghost" id="moreBtn">Továbbiak betöltése</button>`:(res.length>PAGE?`<span class="muted" style="font-size:.85rem">Mind a ${res.length} termék megjelenítve</span>`:'');
    const mb=$('#moreBtn'); if(mb) mb.onclick=()=>{ const n=L.shown; L.shown+=PAGE; draw(true,n); };
    if(!keepFilters) drawFilters();
    writeF(L,opt);
  }
  draw();
}
function catHero(t,title,sub,n){
  return `<div class="wrap">${crumbs(sub?[[t.name,'#/kategoria/'+t.id],[title]]:[[t.name]])}
    <div class="cat-hero" style="background:${t.meta.fg==='#fff'?t.meta.deep:t.meta.bg};color:${t.meta.fg}">
      <div><h1>${esc(title)}</h1><p>${esc(sub?`${n} termék a(z) ${t.name} kategóriában.`:t.meta.d)}</p><span class="count">${n} termék</span></div>
    </div></div>`;
}
function pageCategory(tid,sid,lid){
  const t=TOP[tid]; if(!t) return page404();
  const s=sid?SUB[sid]:null; if(sid&&!s) return page404();
  const lf=lid?LEAF[lid]:null; if(lid&&(!lf||lf.sub!==sid)) return page404();
  const leafChips=(on,base)=>sid&&(LEAVES[sid]||[]).length?[{label:'Összes',n:subCount[sid]||0,href:`#/kategoria/${tid}/${sid}`,on:!on},...LEAVES[sid].map(([id,n])=>({label:n,n:SEARCH?SEARCH.filter(p=>(p.c||[]).includes(sid)&&leafMatch(p,id)).length:null,href:`#/kategoria/${tid}/${sid}/${id}`,on:id===on}))]:null;
  if(lf){
    if(!SEARCH) return need(ensureSearch,()=>pageCategory(tid,sid,lid),'list');
    const base=SEARCH.filter(p=>(p.c||[]).includes(sid)&&leafMatch(p,lid));
    document.title=lf.name+' – Kangaboo';
    return listing({key:'cat'+tid+'/'+sid+'/'+lid,head:catHero(t,lf.name,true,base.length),base,chips:leafChips(lid)});
  }
  const fkey=sid?'sub-'+sid:'top-'+tid;
  if(!FACETS[fkey]) return need(()=>ensureFacet(fkey),()=>pageCategory(tid,sid),'list');
  const base=FACETS[fkey];
  document.title=(s?s.name:t.name)+' – Kangaboo';
  const chips=[{label:'Összes',n:topCount(tid),href:'#/kategoria/'+tid,on:!sid},...t.subs.filter(x=>subCount[x.id]).map(x=>({label:x.name,n:subCount[x.id]||0,href:`#/kategoria/${tid}/${x.id}`,on:x.id===sid}))];
  listing({key:'cat'+tid+'/'+(sid||''),head:catHero(t,s?s.name:t.name,!!s,base.length),base,chips:leafChips(null)||chips});
}
function pageKelengye(){
  document.title='Babakelengye – Kangaboo';
  const COL=['var(--action)','var(--sale)','var(--sun-d)','var(--ok)','var(--info)'];
  app.innerHTML=simpleHead('Babakelengye ajánló','A régi, jól bevált lista: mire lesz szükséged a várandósság alatt, a kórházban és a baba első heteiben. Minden tétel a megfelelő termékekhez visz.',[['Babakelengye']])+`<div class="wrap kel">
    <div class="kel-bar"><button type="button" class="btn btn-primary" onclick="window.print()">Lista nyomtatása</button></div>
    <div class="kel-cols">${KELENGYE.map(([title,it],g)=>`<section class="kel-group"><h2 style="color:${COL[g%5]}">${esc(title)}</h2><ul>${it.map(x=>{ const [label,t]=x.split('|'),h=kelHref(t); return `<li>${h?`<a href="${h}">${esc(label)}</a>`:esc(label)}</li>`; }).join('')}</ul></section>`).join('')}</div></div>`;
}
// pénztári lépésjelző: 0 Kosár, 1 Adatok, 2 Áttekintés, 3 Fizetés (csak online fizetésnél)
const STEPS=[['Kosár','#/kosar'],['Adatok','#/penztar'],['Áttekintés','#/penztar/attekintes'],['Fizetés']];
const onlinePay=k=>!k||!PAY[k]||!['offline','transfer'].includes(PAY[k][3]);
function steps(n,withPay=true){
  return `<div class="wrap"><ol class="steps" aria-label="A rendelés lépései">${STEPS.slice(0,withPay?4:3).map(([t,h],i)=>`<li class="${i<n?'done':i===n?'on':''}" ${i===n?'aria-current="step"':''}>${i<n&&h?`<a href="${h}">${t}</a>`:`<span>${t}</span>`}</li>`).join('')}</ol></div>`;
}
function simpleHead(title,lead,cr){
  return `<div class="wrap">${crumbs(cr)}<div class="page-head"><h1>${esc(title)}</h1>${lead?`<p>${lead}</p>`:''}</div></div>`;
}
function topChips(base,href){
  const c={}; base.forEach(p=>p.t.forEach(t=>c[t]=(c[t]||0)+1));
  return KB.tops.filter(t=>c[t.id]).map(t=>({label:t.name,n:c[t.id],href:href(t.id),on:false}));
}
function campaignsHTML(){
  const act=activeCampaigns(); if(!act.length) return '';
  // tömör, vízszintesen görgethető kampánysor, hogy a termékek már az első képernyőn látszódjanak
  return `<div class="wrap camp-row" aria-label="Futó kampányok">${act.map(c=>`<a class="camp" href="${campaignHref(c)}"><img src="${FI}kamp-${c.id}.jpg" alt="" loading="lazy"><span><b>${esc(c.name)}</b><small>${esc(c.disc)} · ${c.end.slice(5).replace('-','.')}.-ig</small></span></a>`).join('')}</div>`;
}
function pageSale(q){
  if(!activeCampaigns().length){ // nincs futó kampány: barátságos üzenet és hírlevél
    document.title='Akciók – Kangaboo';
    app.innerHTML=simpleHead('Akciók','Most éppen nincs futó kampányunk. Iratkozz fel a hírlevélre, és a következő heti akciókról elsőként értesülsz.',[['Akciók']])+`<div class="wrap" style="padding-bottom:48px"><a class="btn btn-ghost" href="#/ujdonsagok">Újdonságok böngészése</a></div>`+nlBand();
    return;
  }
  if(!FACETS.sale) return need(()=>ensureFacet('sale'),()=>pageSale(q),'list');
  const tf=q.get('k'); let base=FACETS.sale;
  const all=base; if(tf) base=base.filter(p=>p.t.includes(tf));
  document.title='Akciók – Kangaboo';
  const chips=[{label:'Összes',n:all.length,href:'#/akciok',on:!tf},...topChips(all,id=>'#/akciok?k='+id).map(c=>({...c,on:c.href.endsWith('='+tf)}))];
  listing({key:'sale'+tf,head:simpleHead('Akciós termékek',`${all.length} termék kedvezményes áron, akár ${Math.max(0,...all.map(p=>p.d))}% kedvezménnyel. Az akciók a készlet erejéig érvényesek.`,[['Akciók']],'Akciók'),base,chips,hideSale:true,pre:campaignsHTML()});
}
function pageNew(q){
  if(!FACETS.new) return need(()=>ensureFacet('new'),()=>pageNew(q),'list');
  const tf=q.get('k'); let base=FACETS.new;
  const all=base; if(tf) base=base.filter(p=>p.t.includes(tf));
  document.title='Újdonságok – Kangaboo';
  const chips=[{label:'Összes',n:all.length,href:'#/ujdonsagok',on:!tf},...topChips(all,id=>'#/ujdonsagok?k='+id).map(c=>({...c,on:c.href.endsWith('='+tf)}))];
  listing({key:'new'+tf,head:simpleHead('Újdonságok',`${all.length} frissen érkezett termék a teljes kínálatból.`,[['Újdonságok']],'Frissen érkezett'),base,chips,hideNew:true,defaultSort:'latest',sorts:['latest','pop','asc','desc','disc','name']});
}
function pageBrand(name,q){
  if(!BRANDS) return need(ensureBrands,()=>pageBrand(name,q),'list');
  const k=name.toUpperCase(); const be=BRANDS.list.find(x=>x[0].toUpperCase()===k);
  if(be&&!FACETS['brand-'+be[2]]) return need(()=>ensureFacet('brand/'+be[2]),()=>pageBrand(name,q),'list');
  const all=be?FACETS['brand-'+be[2]]:[];
  if(!all.length) return page404('Ez a márka jelenleg nem elérhető.');
  const tf=q.get('k'); const base=tf?all.filter(p=>p.t.includes(tf)):all;
  const disp=be?be[0]:name;
  document.title=disp+' – Kangaboo';
  const chips=[{label:'Összes',n:all.length,href:'#/marka/'+encodeURIComponent(name),on:!tf},...topChips(all,id=>`#/marka/${encodeURIComponent(name)}?k=${id}`).map(c=>({...c,on:c.href.endsWith('='+tf)}))];
  const promo=activeCampaigns().find(c=>c.brand===k);
  listing({key:'brand'+k+tf,head:simpleHead(disp,promo?`<b>${esc(promo.title)}</b> – ${esc(promo.disc)}. Érvényes: ${promo.end.replaceAll('-','.')}.-ig.`:`${all.length} ${esc(disp)} termék a Kangaboo kínálatában.`,[['Márkák','#/markak'],[disp]],'Márka'),base,chips});
}
function pageSearch(q){
  const v=(q.get('q')||'').trim();
  document.title=(v?`„${v}” – `:'')+'Keresés – Kangaboo';
  if(!v){
    app.innerHTML=simpleHead('Keresés','',[['Keresés']])+`<div class="wrap" style="padding-bottom:90px"><form class="search" style="max-width:none" onsubmit="event.preventDefault();go('#/kereses?q='+encodeURIComponent(this.q.value))"><input type="search" name="q" placeholder="Mit keresel?" autofocus aria-label="Keresés"><button aria-label="Keresés">${icon('i-search')}</button></form>
    <div class="chips" style="margin-top:20px">${['babakocsi','autósülés','rugdalózó','etetőszék','mellszívó','kiságy','body','cipő'].map(w=>`<a class="chip" href="#/kereses?q=${encodeURIComponent(w)}">${w}</a>`).join('')}</div></div>`;
    return;
  }
  if(!SEARCH) return need(ensureSearch,()=>pageSearch(q),'list');
  const kat=q.get('kat')||'', all=searchP(v);
  const base=kat?all.filter(p=>TOP[kat]?p.t.includes(kat):(p.c||[]).includes(kat)):all;
  const katSel=`<label class="sr-only" for="katSel">Kategória</label><select id="katSel" class="kat-sel" onchange="go('#/kereses?q=${encodeURIComponent(v)}'+(this.value?'&kat='+this.value:''))"><option value="">Összes kategória</option>${KB.tops.map(t=>`<option value="${t.id}" ${kat===t.id?'selected':''}>${esc(t.name)}</option>${t.subs.map(x=>`<option value="${x.id}" ${kat===x.id?'selected':''}>\u00a0\u00a0\u00a0${esc(x.name)}</option>`).join('')}`).join('')}</select>`;
  const head=simpleHead(`„${v}”`,`${base.length} találat`,[['Keresés','#/kereses'],[v]],'Keresési eredmények')+
    `<div class="wrap"><form class="search" style="max-width:640px;margin-bottom:6px" onsubmit="event.preventDefault();go('#/kereses?q='+encodeURIComponent(this.q.value))"><input type="search" name="q" value="${esc(v)}" aria-label="Keresés"><button aria-label="Keresés">${icon('i-search')}</button></form></div>`;
  if(!base.length){ app.innerHTML=head+(kat?`<div class="wrap">${katSel}</div>`:"")+`<div class="wrap" style="padding:20px 0 90px"><div class="empty">${icon('i-search')}<h3>Nincs találat</h3><p>Próbálj általánosabb kifejezést, vagy böngéssz a kategóriák között.</p><a class="btn btn-primary" href="#/kategoriak">Kategóriák</a></div></div>`; return; }
  listing({key:'s'+v+kat,head,base,chips:[],pre:`<div class="wrap">${katSel}</div>`});
}
function pageAllCats(){
  document.title='Kategóriák – Kangaboo';
  app.innerHTML=simpleHead('Termékkategóriák',`${KB.total.toLocaleString('hu-HU')} termék ${KB.tops.length} főkategóriában.`,[['Kategóriák']],'Termékeink')+
  `<div class="wrap" style="padding-bottom:90px;display:grid;gap:22px">${KB.tops.map(t=>`<div class="info-card" style="grid-template-columns:1fr;gap:22px;align-items:start">
    <div><h3><a href="#/kategoria/${t.id}">${esc(t.name)}</a> <span class="muted" style="font-family:var(--text);font-size:.85rem;font-weight:500">${topCount(t.id)} termék</span></h3><p style="margin:4px 0 12px">${esc(t.meta.d)}</p>
    <div class="chips" style="margin:0">${t.subs.map(s=>`<a class="chip" href="#/kategoria/${t.id}/${s.id}">${esc(s.name)} <span>${subCount[s.id]||0}</span></a>`).join('')}</div></div></div>`).join('')}</div>`;
}
function pageBrands(){
  document.title='Márkák – Kangaboo';
  if(!BRANDS) return need(ensureBrands,pageBrands,'list');
  const all=BRANDS.list.map(x=>({name:x[0],n:x[1]}));
  const list=[...all].sort((a,b)=>a.name.localeCompare(b.name,'hu'));
  const groups={}; list.forEach(b=>{let L0=norm(b.name[0]).toUpperCase(); if(!/[A-Z]/.test(L0)) L0='#'; (groups[L0]=groups[L0]||[]).push(b);});
  app.innerHTML=simpleHead('Márkáink',`${list.length} márka a Kangaboo kínálatában – a legnépszerűbbektől a különlegességekig.`,[['Márkák']],'Márkák')+
  `<div class="wrap" style="padding-bottom:90px">
    <h2 class="brands-h">Kiemelt márkák</h2>${brandLogosHTML()}
    <nav class="az">${Object.keys(groups).sort().map(k=>`<a href="javascript:void 0" onclick="document.getElementById('bg-${k}').scrollIntoView({behavior:'smooth'})">${k}</a>`).join('')}</nav>
    ${Object.keys(groups).sort().map(k=>`<div class="bgroup" id="bg-${k}"><b>${k}</b><div class="blist">${groups[k].map(b=>`<a href="#/marka/${encodeURIComponent(b.name)}">${esc(b.name)}<span>${b.n}</span></a>`).join('')}</div></div>`).join('')}
  </div>`;
}

/* ---------- product page ---------- */
function pageProduct(id){
  if(BYID[id]&&BYID[id].gift){ go('#/ajandekutalvany'); return; }
  if(!cardsReady([id])) return need(()=>ensureCards([id]),()=>pageProduct(id),'product');
  const p=BYID[id]; if(!p) return page404('A keresett termék nem található.');
  // a hasonló termékek és a márka további termékei nem kötelezők: ha az adatuk nem töltődik be,
  // az oldal nélkülük jelenik meg (hibaüzenet csak akkor, ha maga a termék nem érhető el)
  const fl=SOFTFAIL.seq===SEQ?SOFTFAIL:{};
  const subKeys=(p.c||[]).filter(c=>SUB[c]).map(c=>'sub-'+c);
  const wantRel=!fl.rel&&!subKeys.every(k=>FACETS[k]), wantBrand=!fl.brand&&!BRANDS;
  if(wantRel||wantBrand) return need(()=>Promise.all([wantBrand?soft('brand',ensureBrands()):0,...(wantRel?subKeys.map(k=>soft('rel',ensureFacet(k))):[])]),()=>pageProduct(id),'product');
  const pool=fl.rel?[]:[...new Map(subKeys.flatMap(k=>FACETS[k]||[]).map(x=>[x.i,x])).values()].sort((a,b)=>a.k-b.k);
  const relIds=pool.filter(x=>x.i!==p.i&&(x.c||[]).some(c=>(p.c||[]).includes(c))).sort((a,b)=>((b.b===p.b)-(a.b===p.b))||a.k-b.k).slice(0,12).map(x=>x.i);
  const brandIds=fl.brand?[]:(BRANDS.first[p.b]||[]);
  const wantRelC=!cardsReady(relIds), wantBrandC=!cardsReady(brandIds);
  if(wantRelC||wantBrandC) return need(()=>Promise.all([wantRelC?soft('rel',ensureCards(relIds)):0,wantBrandC?soft('brand',ensureCards(brandIds)):0]),()=>pageProduct(id),'product');
  const c=(+id)%NCH;
  if(!(DCH[c]&&DCH[c].done)) return need(()=>loadDetails(id),()=>pageProduct(id),'product');
  const d=DET[id]||{};
  const t=TOP[p.t[0]], s=SUB[(p.c||[])[0]];
  document.title=p.n+' – Kangaboo';
  const gal=(d.g&&d.g.length)?d.g.map(g=>g.startsWith('http')?g:IMGBASE+g):[img(p)].filter(Boolean);
  const sale=p.o&&p.o>p.p;
  const related=fl.rel?[]:relIds.map(x=>BYID[x]).filter(Boolean);
  const sameBrand=fl.brand?[]:brandIds.map(x=>BYID[x]).filter(x=>x&&x.i!==p.i).slice(0,12);
  const hasDesc=!!(d.d&&d.d.length);
  const catLinks=[...new Set(p.c||[])].filter(c=>SUB[c]).map(c=>{const tt=TOP[SUB2TOP[c]];return `<a href="#/kategoria/${tt.id}">${esc(tt.name)}</a> › <a href="#/kategoria/${tt.id}/${c}">${esc(SUB[c].name)}</a>`;});
  app.innerHTML=`<div class="wrap">
  ${crumbs([...(t?[[t.name,'#/kategoria/'+t.id]]:[]),...(s?[[s.name,`#/kategoria/${t.id}/${s.id}`]]:[]),[p.n]])}
  <div class="pdp">
    <div class="gallery ${gal.length>1?'':'single'}">
      ${gal.length>1?`<div class="thumbs">${gal.map((g,i)=>`<button class="${i?'':'on'}" data-g="${i}" aria-label="${i+1}. kép"><img src="${esc(g)}" alt="" loading="lazy" onerror="this.parentNode.remove()"></button>`).join('')}</div>`:''}
      <div class="main" id="gmain" role="button" tabindex="0" aria-pressed="false" aria-label="Kép nagyítása" style="color:${t?.meta.deep||'var(--muted)'}">${gal[0]?`<img src="${esc(gal[0])}" alt="${esc(p.n)}" style="position:absolute;inset:0" onload="this.style.background='#fff'" onerror="imgFail(this)">`:''}
        <div class="tags">${p.w?'<span class="tag new">Újdonság</span>':''}${sale?`<span class="tag sale">−${p.d}%</span>`:''}</div></div>
    </div>
    <div class="pinfo">
      <span class="pb"><a href="#/marka/${encodeURIComponent(p.b)}">${esc(p.b)}</a></span>
      <h1>${esc(p.n)}</h1>
      ${d.sku?`<span class="sku">Cikkszám: ${esc(d.sku)}</span>`:''}
      <div class="price">${sale?`<b class="sale-p">${ft(p.p)}</b><s>${ft(p.o)}</s><span class="pct">−${p.d}%</span><span class="save">${ft(p.o-p.p)}-tal kedvezőbb</span>`:`<b>${ft(p.p)}${p.f?'-tól':''}</b>`}</div>
      ${p.s&&p.s.length?`<div class="opt-title"><span>Válassz méretet</span><span class="muted" id="szSel"></span></div><div class="sizes-pick" id="sizes">${p.s.map(x=>`<button type="button" data-s="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:''}
      <div class="buy">
        <div class="qty"><button type="button" id="qm" aria-label="Kevesebb">−</button><input id="qv" value="1" inputmode="numeric" aria-label="Mennyiség"><button type="button" id="qp" aria-label="Több">+</button></div>
        <button class="btn btn-primary" id="addBtn">${icon('i-bag','sm')}Kosárba</button>
        <button class="fav-big ${favs.has(p.i)?'on':''}" data-fav="${p.i}" onclick="toggleFav('${p.i}')" aria-label="Kedvencekhez">${icon('i-heart')}</button>
      </div>
      <div class="perks">
        <div>${icon('i-truck')}<div><b>${(p.p||0)>=30000?'Ingyenes házhozszállítás':`Szállítás ${ft(shipMin())}-tól`}</b><span>${(p.p||0)>=30000?'Ez a termék önmagában eléri a 30 000 Ft-os határt.':`Még ${ft(30000-(p.p||0))} és ingyenes a szállítás.`} 1–4 munkanap.</span></div></div>
        <div>${icon('i-store')}<div><b>Ingyenes átvétel áruházainkban</b><span>1–3 munkanapon belül, 6 áruházban.</span></div></div>
        <div>${icon('i-return')}<div><b>14 napos elállási jog</b><span><a href="#/info/elallas" style="text-decoration:underline">Elállási tájékoztató</a></span></div></div>
      </div>
      <section class="specs" aria-labelledby="specsTitle">
        <h2 id="specsTitle">Termékadatok</h2>
        <dl>
          <div><dt>Márka</dt><dd><a href="#/marka/${encodeURIComponent(p.b)}">${esc(p.b)}</a></dd></div>
          ${catLinks.length?`<div><dt>Kategória</dt><dd>${catLinks.join('<br>')}</dd></div>`:''}
          ${d.sku?`<div><dt>Cikkszám</dt><dd>${esc(d.sku)}</dd></div>`:''}
          ${p.w?`<div><dt>Jelölés</dt><dd>Újdonság</dd></div>`:''}
        </dl>
      </section>
      <div class="acc">
        <details open><summary>Termékleírás${icon('i-chev')}</summary><div class="acc-body">${hasDesc?`<ul>${d.d.map(x=>`<li>${esc(x.replace(/^[•\-–]\s*/,''))}</li>`).join('')}</ul>`:`<div class="desc-later"><p>Kérdésed van a termékről? Munkatársaink szívesen segítenek: hívd a <a href="tel:+36205396930">+36 20 539 6930</a> számot, vagy <a href="#/kapcsolat">írj nekünk</a>.</p></div>`}</div></details>
        <details><summary>Szállítás és fizetés${icon('i-chev')}</summary><div class="acc-body"><ul><li>Átvétel áruházban: ingyenes</li><li>GLS / MPL csomagpont: 1 190 / 1 290 Ft</li><li>Házhozszállítás GLS / MPL: 1 590 / 2 990 Ft</li><li>30 000 Ft felett a szállítás ingyenes</li><li>Fizetés: utánvéttel (+590 Ft) vagy az áruházban, átvételkor</li></ul></div></details>
        <details><summary>Elérhetőség áruházainkban${icon('i-chev')}</summary><div class="acc-body"><p style="margin-bottom:10px">Online rendelés után ezekben az áruházakban veheted át:</p><div class="avail">${STORES.map(st=>`<div><span>${esc(st[0])}</span></div>`).join('')}</div></div></details>
        <details><summary>Tanácsra van szükséged?${icon('i-chev')}</summary><div class="acc-body"><p>Hívd ügyfélszolgálatunkat (<a href="tel:+36205396930">+36 20 539 6930</a>, H–P 8–15h), vagy <a href="#/tanacsadas" style="text-decoration:underline">kérj ingyenes szakmai tanácsadást</a>.</p></div></details>
      </div>
    </div>
  </div>
  ${related.length?`<section style="padding:20px 0 60px"><div class="sec-head"><div><h2>Ezek is érdekelhetnek</h2></div>${railNav('railRel')}</div><div class="rail" id="railRel">${related.map(card).join('')}</div></section>`:''}
  ${sameBrand.length>3?`<section style="padding:0 0 80px"><div class="sec-head"><div><h2>További ${esc(p.b)} termékek</h2></div><a class="link-arrow" href="#/marka/${encodeURIComponent(p.b)}">Mind</a></div><div class="rail" id="railBrand">${sameBrand.map(card).join('')}</div></section>`:''}
  </div>`;
  // gallery
  const main=$('#gmain');
  $$('.thumbs button').forEach(b=>b.onclick=()=>{ $$('.thumbs button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); const im=main.querySelector('img'); if(im) im.src=gal[+b.dataset.g]; else main.insertAdjacentHTML('beforeend',`<img src="${esc(gal[+b.dataset.g])}" alt="" style="position:absolute;inset:0;background:#fff">`); });
  main.onclick=e=>{ const im=main.querySelector('img'); if(!im) return; const z=main.classList.toggle('zoom'); main.setAttribute('aria-pressed',z); };
  main.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); main.click(); } };
  main.onmousemove=e=>{ if(!main.classList.contains('zoom')) return; const r=main.getBoundingClientRect(); const im=main.querySelector('img'); im.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`; };
  // size + qty
  let size='';
  $$('#sizes button').forEach(b=>b.onclick=()=>{ $$('#sizes button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); size=b.dataset.s; $('#szSel').textContent='Kiválasztva: '+size; });
  // ha csak egy méret választható, az előre ki van jelölve
  if(p.s&&p.s.length===1) $('#sizes button').click();
  const qv=$('#qv'); const setQ=n=>qv.value=Math.max(1,Math.min(99,n|0||1));
  $('#qm').onclick=()=>setQ(+qv.value-1); $('#qp').onclick=()=>setQ(+qv.value+1); qv.onchange=()=>setQ(+qv.value);
  $('#addBtn').onclick=()=>{
    if(p.s&&p.s.length&&!size){ $('#szSel').textContent='Kérjük, válassz méretet!'; $('#sizes').animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:300}); return; }
    cartBtn($('#addBtn'),p.i,size,+qv.value);
  };
}

/* ---------- cart, favourites ---------- */
const shipMin=()=>Math.min(...Object.values(SHIP).map(x=>x[1]).filter(Boolean));
const SHIP={pickup:['Átvétel áruházban',0],gls_pt:['GLS csomagpont',1190],mpl_pt:['MPL csomagautomata / pont',1290],gls:['GLS házhozszállítás',1590],mpl:['MPL házhozszállítás',2990],email:['E-mailben küldjük',0]};
// csak ajándékutalvány a kosárban: e-mail vagy díszdobozos áruházi átvétel, díj nélkül
const giftOnly=items=>items.length>0&&items.every(x=>x.p.gift);
const shipOpts=gift=>gift?['email','pickup']:Object.keys(SHIP).filter(k=>k!=='email');
const shipFor=gift=>{ let s=store.get('ship','gls'); if(!shipOpts(gift).includes(s)){ s=gift?'email':'gls'; store.set('ship',s); } return s; };
const shipLabel=(k,gift)=>gift&&k==='pickup'?'Átvétel áruházban, díszdobozban':SHIP[k][0];
const shipRadios=(ship,gift,free)=>`<div class="ship-opt">${shipOpts(gift).map(k=>`<label><input type="radio" name="ship" value="${k}" ${k===ship?'checked':''}>${shipLabel(k,gift)}<span>${k==='pickup'||k==='email'||free?'Ingyenes':ft(SHIP[k][1])}</span></label>`).join('')}</div>`;
function pageCart(){
  document.title='Kosár – Kangaboo';
  if(!cardsReady(cart.map(x=>x.id))) return need(()=>ensureCards(cart.map(x=>x.id)).then(pruneState),pageCart,'list');
  pruneState();
  const items=cart.map(x=>({...x,p:BYID[x.id]})).filter(x=>x.p);
  if(!items.length){
    app.innerHTML=simpleHead('Kosár','',[['Kosár']])+`<div class="wrap" style="padding-bottom:90px"><div class="empty">${icon('i-bag')}<h3>A kosarad üres</h3><p>Nézz körül kategóriáink között, vagy válogass aktuális akcióinkból.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn btn-primary" href="#/kategoriak">Vásárlás</a><a class="btn btn-ghost" href="#/akciok">Akciók</a></div></div></div>`;
    return;
  }
  const gift=giftOnly(items);
  const sub=items.reduce((a,x)=>a+(x.p.p||0)*x.q,0);
  const free=sub>=30000;
  app.innerHTML=simpleHead('Kosár',`${items.reduce((a,x)=>a+x.q,0)} termék a kosaradban`,[['Kosár']])+steps(0,onlinePay(store.get('checkout',{}).pay))+`<div class="wrap"><div class="cart">
    <div class="citems">${items.map((x,i)=>`<div class="citem">
      <a href="#/termek/${x.p.i}">${x.p.m?`<img src="${esc(img(x.p))}" alt="" onerror="imgFail(this)">`:'<span class="ph"></span>'}</a>
      <div><span class="pb">${esc(x.p.b)}</span><h3><a href="#/termek/${x.p.i}">${esc(x.p.n)}</a></h3><div class="meta">${x.sz?'Méret: '+esc(x.sz)+' · ':''}Egységár: ${ft(x.p.p)}</div></div>
      <div class="right"><b>${ft((x.p.p||0)*x.q)}</b><div class="qty"><button data-q="${i}" data-d="-1" aria-label="Kevesebb">−</button><input value="${x.q}" readonly aria-label="Mennyiség"><button data-q="${i}" data-d="1" aria-label="Több">+</button></div><button class="rm" data-rm="${i}">${icon('i-trash','xs')}Törlés</button></div>
    </div>`).join('')}</div>
    <aside class="summary">
      <h3>Összesítés</h3>
      <div class="ship-bar">${gift?'Az ajándékutalványt e-mailben, ingyenesen küldjük. Az áruházban díszdobozban is átveheted.':free?'<b>Ingyenes szállítás</b>: a rendelésed elérte a 30 000 Ft-ot.':`Még <b>${ft(30000-sub)}</b> hiányzik az ingyenes szállításhoz. Az áruházi átvétel mindig ingyenes.`}</div>
      <div class="srow"><span>Részösszeg</span><span>${ft(sub)}</span></div>
      <div class="srow"><span>Szállítás</span><span>${gift||free?'Ingyenes':ft(shipMin())+'-tól'}</span></div>
      <div class="srow total"><span>Összesen</span><span>${ft(sub)}</span></div>
      <div class="muted" style="font-size:.8rem">A szállítási módot a pénztárban választod. Az árak az ÁFÁ-t tartalmazzák.</div>
      <a class="btn btn-coral btn-block" href="#/penztar">Tovább a pénztárhoz ${icon('i-arrow','sm')}</a>
      <a class="btn btn-soft btn-block" href="#/kategoriak">Vásárlás folytatása</a>
    </aside>
  </div></div>
  <section class="sec ak-sec" id="akSec" hidden><div class="wrap">
    <div class="sec-h"><div><span class="eyebrow">Akciós termékek a kosarad mellé</span><h2>Ehhez ajánljuk</h2></div>
      <div class="ak-nav"><button class="ak-arr" id="pcprev" aria-label="Előző termékek">${ARR_L}</button><button class="ak-arr" id="pcnext" aria-label="Következő termékek">${ARR_R}</button></div></div>
    <div class="ak-row" id="pcrow"></div><div class="ak-bar"><i id="pcbar"></i></div>
  </div></section>`;
  recommend(items);
  $$('[data-q]').forEach(b=>b.onclick=()=>{const it=cart[+b.dataset.q]; it.q=Math.max(1,Math.min(99,it.q+ +b.dataset.d)); saveCart(); pageCart(); const n=$(`[data-q="${b.dataset.q}"][data-d="${b.dataset.d}"]`); if(n) n.focus();});
  $$('[data-rm]').forEach(b=>b.onclick=()=>{const i=+b.dataset.rm; cart.splice(i,1); saveCart(); pageCart(); const n=$(`[data-rm="${Math.min(i,cart.length-1)}"]`)||$('#app h1'); if(n){ if(n.tagName==='H1') n.setAttribute('tabindex','-1'); n.focus(); } });
}
// „Ehhez ajánljuk”: a kosár első termékének főkategóriájából, akciós termékek, ugyanazzal a kártyával, mint a főoldalon
function recommend(items){
  const cat=(items.find(x=>x.p.t&&x.p.t.length)||{p:{t:[]}}).p.t[0]; if(!cat) return;
  const inCart=new Set(items.map(x=>x.id));
  ensureFacet('sale').then(()=>{
    const ids=FACETS.sale.filter(p=>p.t.includes(cat)&&!inCart.has(p.i)).sort((a,b)=>a.k-b.k).slice(0,10).map(p=>p.i);
    return ensureCards(ids).then(()=>ids);
  }).then(ids=>{
    const row=$('#pcrow'); if(!row) return;
    const ps=ids.map(id=>BYID[id]).filter(p=>p&&p.m&&p.o>p.p); if(!ps.length) return;
    row.innerHTML=ps.map(saleCard).join(''); $('#akSec').hidden=false; stripNav(row,$('#pcprev'),$('#pcnext'),$('#pcbar'));
  }).catch(()=>{});
}
function pageFavs(){
  document.title='Kedvencek – Kangaboo';
  if(!cardsReady([...favs])) return need(()=>ensureCards([...favs]).then(pruneState),pageFavs,'list');
  pruneState();
  const list=[...favs].map(id=>BYID[id]).filter(Boolean);
  app.innerHTML=simpleHead('Kedvenceim',list.length?`${list.length} mentett termék`:'',[['Kedvencek']])+`<div class="wrap" style="padding-bottom:90px">${list.length?`<div class="products">${list.map(card).join('')}</div>`:`<div class="empty">${icon('i-heart')}<h3>Még nincs kedvenced</h3><p>Kattints a szív ikonra bármelyik terméknél, hogy később könnyen megtaláld.</p><a class="btn btn-primary" href="#/kategoriak">Böngészés</a></div>`}</div>`;
}


/* ---------- checkout ---------- */
// Éles bekötés: állítsd be a window.KB_ORDER_ENDPOINT értékét a webshop rendelésfogadó API-jára (POST, JSON).
// [címke, díj, leírás, típus]; típus: card | wallet | milpay | transfer | offline
const PAY={
  card:['Bankkártya (SimplePay)',0,'Visa, Mastercard, Maestro, American Express: azonnali, biztonságos fizetés.','card'],
  apple:['Apple Pay',0,'Fizetés iPhone-nal, Apple Watch-csal vagy Mac-kel.','wallet'],
  google:['Google Pay',0,'Fizetés Android telefonnal vagy Chrome böngészőből.','wallet'],
  barion:['Barion',0,'Bankkártyával vagy Barion-egyenlegből.','card'],
  transfer:['Banki átutalás (előre utalás)',0,'A rendelést a jóváírás után adjuk fel.','transfer'],
  milpay:['MilPay részletfizetés',0,'0% THM, 4 kamatmentes részlet, azonnali online bírálattal.','milpay'],
  cod:['Utánvét',590,'Készpénzzel vagy bankkártyával a futárnál.','offline'],
  store:['Fizetés az áruházban',0,'Készpénzzel vagy bankkártyával átvételkor.','offline']
};
const payOptsFor=ship=>Object.keys(PAY).filter(k=>ship==='pickup'?k!=='cod':ship==='email'?k!=='cod'&&k!=='store':k!=='store');
const BANK={name:'Kangaboo Kft.',bank:'OTP Bank',acc:'11773016-01234567-00000000'};
// Luhn-ellenőrzés kártyaszámra (szóközök nélkül)
const luhn=n=>{n=String(n).replace(/\D/g,'');if(n.length<12||n.length>19)return false;let s=0;for(let i=0;i<n.length;i++){let d=+n[n.length-1-i];if(i%2){d*=2;if(d>9)d-=9}s+=d}return s%10===0;};
console.assert(luhn('4111 1111 1111 1111')&&!luhn('4111111111111112'),'luhn');
function pageCheckout(){
  document.title='Pénztár – Kangaboo';
  if(!cardsReady(cart.map(x=>x.id))) return need(()=>ensureCards(cart.map(x=>x.id)).then(pruneState),pageCheckout,'list');
  pruneState();
  const items=cart.map(x=>({...x,p:BYID[x.id]})).filter(x=>x.p);
  if(!items.length){ go('#/kosar'); return; }
  const f=store.get('checkout',{}); const u=store.get('user',null);
  if(u) ['name','email','phone','zip','city','addr'].forEach(k=>{ if(!f[k]&&u[k]) f[k]=u[k]; });
  const gift=giftOnly(items); let ship=store.get('ship',null); if(ship&&!shipOpts(gift).includes(ship)) ship=null; if(gift&&!ship) ship='email';
  const draw=()=>{
    const sub=items.reduce((a,x)=>a+(x.p.p||0)*x.q,0), free=sub>=30000;
    const shipCost=!ship||free?0:SHIP[ship][1];
    const payOpts=payOptsFor(ship);
    let pay=f.pay&&payOpts.includes(f.pay)?f.pay:payOpts[0];
    const payCost=PAY[pay][1];
    const v=k=>esc(f[k]||'');
    app.innerHTML=simpleHead('Pénztár','',[['Kosár','#/kosar'],['Pénztár']])+steps(1,onlinePay(pay))+`<div class="wrap"><form class="cart" id="co" novalidate>
      <div style="display:grid;gap:20px">
        <div class="form-card"><h3>1. Kapcsolattartási adatok</h3>
          <div class="row2"><div class="field"><label for="fn">Teljes név *</label><input id="fn" name="name" autocomplete="name" required value="${v('name')}"></div>
          <div class="field"><label for="fp">Telefonszám *</label><input id="fp" name="phone" type="tel" autocomplete="tel" required pattern="[+0-9 ()\\-]{7,}" value="${v('phone')}" placeholder="+36 30 123 4567"></div></div>
          <div class="field"><label for="fe">E-mail cím *</label><input id="fe" name="email" type="email" autocomplete="email" required value="${v('email')}"></div>
        </div>
        <div class="form-card"><h3>2. Szállítási mód</h3>
          ${shipRadios(ship,gift,free)}
          ${ship==='email'?'<p class="muted" style="font-size:.84rem">Az utalványt a megadott e-mail címre küldjük, a fizetés után azonnal.</p>':''}
          ${ship==='pickup'?`<div class="field"><label for="fs">Átvételi áruház *</label><select id="fs" name="store" required>${STORES.map(st=>`<option ${f.store===st[0]?'selected':''}>${esc(st[0])}</option>`).join('')}</select></div><p class="muted" style="font-size:.84rem">A csomag 1–3 munkanapon belül érkezik az áruházba, ahol 5 napig veheted át.</p>`:''}
          ${(ship||'').endsWith('_pt')?`<div class="field"><label for="fpt">Csomagpont neve / címe *</label><input id="fpt" name="point" required value="${v('point')}" placeholder="Pl. GLS CsomagPont – Budapest, Váci út 1."></div><p class="muted" style="font-size:.84rem">Nagy méretű vagy nehéz termékek csomagpontra nem kérhetők.</p>`:''}
          ${ship==='gls'||ship==='mpl'?`<div class="row2"><div class="field"><label for="fz">Irányítószám *</label><input id="fz" name="zip" inputmode="numeric" autocomplete="postal-code" required pattern="[0-9]{4}" value="${v('zip')}"></div><div class="field"><label for="fc">Település *</label><input id="fc" name="city" autocomplete="address-level2" required value="${v('city')}"></div></div>
          <div class="field"><label for="fa">Utca, házszám, emelet/ajtó *</label><input id="fa" name="addr" autocomplete="street-address" required value="${v('addr')}"></div>`:''}
        </div>
        <div class="form-card"><h3>3. Fizetési mód</h3>
          <div class="ship-opt pay-opt">${payOpts.map(k=>`<label><input type="radio" name="pay" value="${k}" ${k===pay?'checked':''}><div><b>${PAY[k][0]}</b><small>${PAY[k][2]}</small></div><span>${PAY[k][1]?'+'+ft(PAY[k][1]):''}</span></label>`).join('')}</div>
          <label class="consent" style="margin-top:6px"><input type="checkbox" name="company" ${f.company?'checked':''}><span>Céges számlát kérek</span></label>
          ${f.company?`<div class="row2"><div class="field"><label for="fcn">Cégnév *</label><input id="fcn" name="cname" required value="${v('cname')}"></div><div class="field"><label for="fvat">Adószám *</label><input id="fvat" name="vat" required pattern="[0-9]{8}-?[0-9]-?[0-9]{2}" value="${v('vat')}" placeholder="12345678-1-12"></div></div>`:''}
        </div>
        <div class="form-card"><h3>4. Megjegyzés</h3>
          <div class="field"><label for="fnote">Megjegyzés a rendeléshez (opcionális)</label><textarea id="fnote" name="note" rows="3">${v('note')}</textarea></div>
          <label class="consent"><input type="checkbox" name="news" ${f.news?'checked':''}><span>Feliratkozom a hírlevélre, és elsőként értesülök az akciókról.</span></label>
        </div>
      </div>
      <aside class="summary">
        <h3>Rendelés összesítése</h3>
        <div style="display:grid;gap:10px;max-height:300px;overflow:auto">${items.map(x=>`<div style="display:flex;gap:10px;align-items:center;font-size:.84rem">${x.p.m?`<img src="${esc(img(x.p))}" alt="" style="width:48px;height:48px;object-fit:contain;border:1px solid var(--line);border-radius:10px;background:#fff" onerror="imgFail(this)">`:''}<div style="flex:1;line-height:1.35">${esc(x.p.n)}<div class="muted">${x.q} db${x.sz?' · '+esc(x.sz):''}</div></div><b>${ft((x.p.p||0)*x.q)}</b></div>`).join('')}</div>
        <div class="srow"><span>Részösszeg</span><span>${ft(sub)}</span></div>
        <div class="srow"><span>Szállítás</span><span>${!ship?'Válassz szállítási módot':shipCost?ft(shipCost):'Ingyenes'}</span></div>
        ${payCost?`<div class="srow"><span>Utánvét díja</span><span>${ft(payCost)}</span></div>`:''}
        <div class="srow total"><span>Fizetendő</span><span>${ft(sub+shipCost+payCost)}</span></div>
        <label class="consent"><input type="checkbox" name="terms" required><span>Elolvastam és elfogadom az <a href="#/info/aszf">ÁSZF</a>-et és az <a href="#/info/adatvedelem">adatvédelmi tájékoztatót</a>. *</span></label>
        <div id="coErr" role="alert" data-live-clear style="color:var(--action);font-size:.85rem;font-weight:600"></div>
        <button class="btn btn-coral btn-block" id="coBtn">Tovább az áttekintéshez</button>
        <a href="#/kosar" class="btn btn-soft btn-block">Vissza a kosárhoz</a>
      </aside>
    </form></div>`;
    const form=$('#co');
    const save=()=>{ const fd=new FormData(form); ['name','phone','email','store','point','zip','city','addr','note','cname','vat'].forEach(k=>{ if(fd.has(k)) f[k]=fd.get(k); }); f.news=fd.has('news'); f.company=fd.has('company'); f.pay=fd.get('pay'); store.set('checkout',{...f}); };
    form.addEventListener('input',save);
    const refocus=sel=>{ const n=$(sel); if(n) n.focus(); };
    $$('input[name=ship]',form).forEach(r=>r.onchange=()=>{ save(); ship=r.value; store.set('ship',ship); draw(); refocus(`input[name=ship][value="${r.value}"]`); });
    $$('input[name=pay]',form).forEach(r=>r.onchange=()=>{ save(); draw(); refocus(`input[name=pay][value="${r.value}"]`); });
    $('input[name=company]',form).onchange=()=>{ save(); draw(); refocus('input[name=company]'); };
    form.onsubmit=async e=>{
      e.preventDefault(); save();
      if(!ship){ $('#coErr').textContent='Válassz szállítási módot.'; $('input[name=ship]',form)?.focus(); return; }
      const bad=$$('input,select,textarea',form).filter(el=>!el.checkValidity());
      if(!validForm(form)){ $('#coErr').textContent=bad.some(el=>el.name==='terms')&&bad.length===1?'Kérjük, fogadd el az ÁSZF-et.':'Kérjük, töltsd ki helyesen a megjelölt mezőket.'; return; }
      const order={id:'KB'+Date.now().toString().slice(-8),date:new Date().toISOString(),customer:{name:f.name,email:f.email,phone:f.phone,company:f.company?{name:f.cname,vat:f.vat}:null},
        shipping:{method:ship,label:shipLabel(ship,gift),cost:shipCost,store:ship==='pickup'?f.store:null,point:(ship||'').endsWith('_pt')?f.point:null,address:(ship==='gls'||ship==='mpl')?{zip:f.zip,city:f.city,addr:f.addr}:null},
        payment:{method:pay,label:PAY[pay][0],cost:payCost},note:f.note||'',newsletter:!!f.news,
        items:items.map(x=>({id:x.p.i,sku:(DET[x.p.i]||{}).sku||null,name:x.p.n,brand:x.p.b,size:x.sz||null,qty:x.q,price:x.p.p})),subtotal:sub,total:sub+shipCost+payCost};
      store.set('pendingOrder',order); go('#/penztar/attekintes');
    };
  };
  draw();
}
const payStatus=k=>({card:'Kifizetve',apple:'Kifizetve',google:'Kifizetve',barion:'Kifizetve',milpay:'Részletfizetés jóváhagyva',transfer:'Átutalásra vár',cod:'Fizetés átvételkor',store:'Fizetés az áruházban'})[k];
async function finishOrder(o,extra={}){
  if(window.KB_ORDER_ENDPOINT){ const r=await fetch(window.KB_ORDER_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...o,payment:{...o.payment,...extra}})}); if(!r.ok) throw new Error('HTTP '+r.status); }
  // személyes adatból csak az e-mail marad a köszönőoldalhoz
  store.set('lastOrder',{id:o.id,email:o.customer.email,shipping:{label:o.shipping.label},payment:{method:o.payment.method,label:o.payment.label,status:payStatus(o.payment.method),...extra},items:o.items.map(x=>({name:x.name,qty:x.qty})),total:o.total});
  const hist=store.get('orders',[]); hist.unshift({id:o.id,date:o.date,total:o.total,pay:o.payment.label,status:payStatus(o.payment.method),ship:o.shipping.label,items:o.items.map(x=>({name:x.name,qty:x.qty}))}); store.set('orders',hist.slice(0,20));
  store.del('pendingOrder'); store.del('checkout'); cart=[]; saveCart(); go('#/koszonjuk');
}
// gomb: letiltás + rövid feldolgozás, hibánál visszaáll
async function runPay(btn,label,fn){
  btn.disabled=true; btn.textContent='Feldolgozás…';
  try{ await new Promise(r=>setTimeout(r,1500)); await fn(); }
  catch(e){ btn.disabled=false; btn.textContent=label; const er=$('#payErr'); if(er) er.textContent='A tranzakció nem sikerült. Kérjük, próbáld újra, vagy hívd ügyfélszolgálatunkat: +36 20 539 6930.'; }
}
function orderSummary(o){
  return `<aside class="summary"><h3>Rendelés összesítése</h3>
    <div style="display:grid;gap:8px;font-size:.86rem">${o.items.map(x=>`<div style="display:flex;gap:10px"><span style="flex:1">${x.qty} × ${esc(x.name)}${x.size?' · '+esc(x.size):''}</span><b>${ft(x.price*x.qty)}</b></div>`).join('')}</div>
    <div class="srow"><span>Részösszeg</span><span>${ft(o.subtotal)}</span></div>
    <div class="srow"><span>Szállítás</span><span>${o.shipping.cost?ft(o.shipping.cost):'Ingyenes'}</span></div>
    ${o.payment.cost?`<div class="srow"><span>Utánvét díja</span><span>${ft(o.payment.cost)}</span></div>`:''}
    <div class="srow total"><span>Fizetendő</span><span>${ft(o.total)}</span></div></aside>`;
}
function pageReview(){
  document.title='Rendelés áttekintése – Kangaboo';
  const o=store.get('pendingOrder',null);
  if(!o||!cart.length){ go('#/kosar'); return; }
  const c=o.customer,sh=o.shipping,t=PAY[o.payment.method][3],direct=t==='offline'||t==='transfer';
  const where=sh.store?sh.store:sh.point?sh.point:sh.address?`${sh.address.zip} ${sh.address.city}, ${sh.address.addr}`:'';
  const btnLabel=direct?'Megrendelés elküldése':'Tovább a fizetéshez';
  app.innerHTML=simpleHead('Rendelés áttekintése','Ellenőrizd az adatokat, mielőtt elküldöd a rendelést.',[['Kosár','#/kosar'],['Pénztár','#/penztar'],['Áttekintés']])+steps(2,!direct)+`<div class="wrap"><div class="cart">
    <div style="display:grid;gap:20px">
      <div class="form-card"><h3>Kapcsolattartó <a href="#/penztar" class="link-arrow" style="float:right;font-size:.9rem">Módosítás</a></h3><p>${esc(c.name)}<br>${esc(c.phone)}<br>${esc(c.email)}${c.company?`<br>Számla: ${esc(c.company.name)}, ${esc(c.company.vat)}`:''}</p></div>
      <div class="form-card"><h3>Szállítás <a href="#/penztar" class="link-arrow" style="float:right;font-size:.9rem">Módosítás</a></h3><p><b>${esc(sh.label)}</b>${where?'<br>'+esc(where):''}</p></div>
      <div class="form-card"><h3>Fizetés <a href="#/penztar" class="link-arrow" style="float:right;font-size:.9rem">Módosítás</a></h3><p><b>${esc(o.payment.label)}</b><br><span class="muted">${PAY[o.payment.method][2]}</span></p></div>
      ${o.note?`<div class="form-card"><h3>Megjegyzés</h3><p>${esc(o.note)}</p></div>`:''}
    </div>
    <div>${orderSummary(o)}
      <div id="payErr" role="alert" style="color:var(--action);font-size:.85rem;font-weight:600;margin-top:10px"></div>
      <button class="btn btn-coral btn-block" id="revBtn" style="margin-top:12px">${btnLabel}</button>
      <p class="muted" style="font-size:.8rem;margin-top:8px">${direct?'A gomb megnyomásával a rendelés fizetési kötelezettséggel jár.':'A következő lépésben adod meg a fizetés adatait.'}</p></div>
  </div></div>`;
  $('#revBtn').onclick=e=>{ if(direct) runPay(e.currentTarget,btnLabel,()=>finishOrder(o)); else go('#/penztar/fizetes'); };
}
function pagePay(){
  document.title='Fizetés – Kangaboo';
  const o=store.get('pendingOrder',null);
  if(!o||!cart.length){ go('#/kosar'); return; }
  const k=o.payment.method,t=PAY[k][3];
  if(t==='offline'||t==='transfer'){ go('#/penztar/attekintes'); return; }
  const label=`Fizetés: ${ft(o.total)}`;
  let body='';
  if(t==='card') body=`<form id="payF" class="form-card" novalidate><h3>${k==='barion'?'Fizetés Barionnal':'Bankkártyás fizetés'}</h3>
      <p class="muted" style="font-size:.86rem;margin-bottom:12px">Titkosított kapcsolaton keresztül fizetsz. A kártyaadataidat nem tároljuk.</p>
      <div class="field"><label for="cn">Kártyaszám *</label><input id="cn" name="cn" inputmode="numeric" autocomplete="cc-number" required placeholder="1234 5678 9012 3456" maxlength="23"></div>
      <div class="row2"><div class="field"><label for="ce">Lejárat (HH/ÉÉ) *</label><input id="ce" name="ce" inputmode="numeric" autocomplete="cc-exp" required pattern="(0[1-9]|1[0-2])\/[0-9]{2}" placeholder="12/28" maxlength="5"></div>
      <div class="field"><label for="cv">CVC *</label><input id="cv" name="cv" inputmode="numeric" autocomplete="cc-csc" required pattern="[0-9]{3,4}" maxlength="4" placeholder="123"></div></div>
      <div class="field"><label for="ch">Kártyabirtokos neve *</label><input id="ch" name="ch" autocomplete="cc-name" required value="${esc(o.customer.name)}"></div>
      <button class="btn btn-coral btn-block" id="payBtn">${label}</button></form>`;
  if(t==='wallet') body=`<div class="form-card" style="text-align:center"><h3>${PAY[k][0]}</h3><p class="muted" style="margin:6px 0 18px">Erősítsd meg a fizetést a készülékeden.</p>
      <button class="btn btn-block btn-wallet" id="payBtn">${k==='apple'?'Fizetés Apple Pay-jel':'Fizetés Google Pay-jel'} · ${ft(o.total)}</button></div>`;
  if(t==='milpay') body=`<form id="payF" class="form-card" novalidate><h3>MilPay részletfizetés</h3><p class="muted" style="font-size:.86rem;margin-bottom:12px">0% THM, kamat- és kezelési költség nélkül.</p>
      <div class="ship-opt"><label><input type="radio" name="mo" value="4" checked><div><b>4 kamatmentes részlet</b><small>4 × ${ft(Math.ceil(o.total/4))}, az első részlet a rendeléskor esedékes</small></div></label></div>
      <label class="consent" style="margin-top:12px"><input type="checkbox" name="ok" required><span>Hozzájárulok, hogy a MilPay a hitelbírálathoz kezelje az adataimat. *</span></label>
      <button class="btn btn-coral btn-block" id="payBtn" style="margin-top:12px">Részletfizetés igénylése</button></form>`;
  app.innerHTML=simpleHead('Fizetés',`Rendelésszám: ${esc(o.id)}`,[['Kosár','#/kosar'],['Áttekintés','#/penztar/attekintes'],['Fizetés']])+steps(3)+`<div class="wrap"><div class="cart"><div>${body}<div id="payErr" role="alert" style="color:var(--action);font-size:.85rem;font-weight:600;margin-top:10px"></div><a href="#/penztar/attekintes" class="btn btn-soft" style="margin-top:12px">Vissza az áttekintéshez</a></div>${orderSummary(o)}</div></div>`;
  const btn=$('#payBtn'),f=$('#payF');
  if(t==='card'){
    const cn=$('#cn'),ce=$('#ce');
    cn.oninput=()=>{ cn.value=cn.value.replace(/\D/g,'').slice(0,19).replace(/(.{4})(?=.)/g,'$1 '); cn.setCustomValidity(''); };
    ce.oninput=()=>{ let v=ce.value.replace(/\D/g,'').slice(0,4); ce.value=v.length>2?v.slice(0,2)+'/'+v.slice(2):v; };
  }
  const go_=()=>runPay(btn,btn.textContent,()=>finishOrder(o,t==='card'?{card:'•••• '+$('#cn').value.replace(/\D/g,'').slice(-4)}:t==='milpay'?{months:+new FormData(f).get('mo')}:{}));
  if(f) f.onsubmit=e=>{ e.preventDefault();
    if(t==='card'){ const cn=$('#cn'); cn.setCustomValidity(cn.value&&!luhn(cn.value)?'Érvénytelen kártyaszám.':'');
      const [mm,yy]=($('#ce').value||'').split('/').map(Number); $('#ce').setCustomValidity(mm&&yy!=null&&new Date(2000+yy,mm)<new Date()?'Lejárt kártya.':''); }
    if(!validForm(f)) return; go_(); };
  else btn.onclick=go_;
}
const localDay=d=>{const x=new Date(d);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;};
function pageAccount(){
  document.title='Fiókom – Kangaboo';
  const u=store.get('user',null);
  if(!u){
    const tab=new URLSearchParams(location.hash.split('?')[1]||'').get('t')==='reg'?'reg':'login';
    app.innerHTML=simpleHead('Fiókom','Lépj be, vagy regisztrálj, és kövesd a rendeléseidet, mentsd el a címedet, gyűjtsd a törzsvásárlói pontokat.',[['Fiókom']])+`<div class="wrap" style="padding-bottom:90px"><div class="acc-grid">
      <form class="form-card" id="accLogin" novalidate><h3>Belépés</h3>
        <div class="field"><label for="le">E-mail cím *</label><input id="le" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="lp">Jelszó *</label><input id="lp" name="pw" type="password" autocomplete="current-password" required minlength="8"></div>
        <button class="btn btn-primary btn-block">Belépés</button>
        <p class="muted" style="font-size:.85rem;margin-top:10px"><a href="#/fiokom?t=reg" class="link-arrow" id="toReg">Még nincs fiókod? Regisztrálj</a></p></form>
      <form class="form-card" id="accReg" novalidate ${tab==='reg'?'':'style="opacity:.92"'}><h3>Regisztráció</h3>
        <div class="field"><label for="rn">Teljes név *</label><input id="rn" name="name" autocomplete="name" required></div>
        <div class="row2"><div class="field"><label for="re">E-mail cím *</label><input id="re" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="rp">Telefonszám</label><input id="rp" name="phone" type="tel" autocomplete="tel" pattern="[+0-9 ()\-]{7,}" placeholder="+36 30 123 4567"></div></div>
        <div class="field"><label for="rw">Jelszó (legalább 8 karakter) *</label><input id="rw" name="pw" type="password" autocomplete="new-password" required minlength="8"></div>
        <label class="consent"><input type="checkbox" name="news"><span>Feliratkozom a hírlevélre.</span></label>
        <label class="consent"><input type="checkbox" name="terms" required><span>Elfogadom az <a href="#/info/aszf">ÁSZF</a>-et és az <a href="#/info/adatvedelem">adatvédelmi tájékoztatót</a>. *</span></label>
        <button class="btn btn-coral btn-block">Regisztráció</button></form>
    </div></div>`;
    if(tab==='reg') $('#rn').focus();
    $('#accLogin').onsubmit=e=>{ e.preventDefault(); const f=e.target; if(!validForm(f)) return;
      const known=store.get('account',null), em=f.email.value.trim().toLowerCase();
      if(!known||known.email!==em){ f.email.setCustomValidity('Ezzel az e-mail címmel még nincs fiókunk. Regisztrálj a jobb oldalon.'); validForm(f); f.email.setCustomValidity(''); return; }
      store.set('user',known); toast('Sikeres belépés. Üdv újra, '+known.name.split(' ').slice(-1)[0]+'!'); route(); };
    $('#accReg').onsubmit=e=>{ e.preventDefault(); const f=e.target; if(!validForm(f)) return;
      // jelszót nem tárolunk; a fiókadat csak ebben a böngészőben marad
      const acc={name:f.name.value.trim(),email:f.email.value.trim().toLowerCase(),phone:f.phone.value.trim(),since:localDay(new Date()),points:0,news:f.news.checked};
      store.set('account',acc); store.set('user',acc); toast('Sikeres regisztráció! Üdvözlünk a Kangaboo-nál.'); route(); };
    return;
  }
  const orders=store.get('orders',[]);
  const pts=orders.reduce((a,o)=>a+Math.floor(o.total/100)*2,0); // 100 Ft után 2 pont (törzsvásárlói szabály)
  app.innerHTML=simpleHead(`Szia, ${esc(u.name.split(' ').slice(-1)[0])}!`,`${esc(u.email)} · Vásárlónk ${huDate(u.since)} óta`,[['Fiókom']])+`<div class="wrap" style="padding-bottom:90px"><div class="acc-grid">
    <div style="display:grid;gap:20px;align-content:start">
      <div class="form-card"><h3>Rendeléseim</h3>${orders.length?`<div class="orders">${orders.map(o=>`<div class="order-row"><div><b>${esc(o.id)}</b><span class="muted"> · ${huDate(localDay(o.date))}</span><div class="muted" style="font-size:.85rem">${o.items.reduce((a,x)=>a+x.qty,0)} termék · ${esc(o.ship)} · ${esc(o.pay)}</div></div><div style="text-align:right"><b>${ft(o.total)}</b><div class="pill">${esc(o.status)}</div></div></div>`).join('')}</div>`:`<p class="muted">Még nincs rendelésed. <a href="#/akciok" class="link-arrow">Nézd meg az akciókat</a></p>`}</div>
      <form class="form-card" id="accData" novalidate><h3>Személyes adatok és szállítási cím</h3>
        <div class="row2"><div class="field"><label for="dn">Teljes név *</label><input id="dn" name="name" required value="${esc(u.name)}"></div><div class="field"><label for="dp">Telefonszám</label><input id="dp" name="phone" type="tel" pattern="[+0-9 ()\-]{7,}" value="${esc(u.phone||'')}"></div></div>
        <div class="row2"><div class="field"><label for="dz">Irányítószám</label><input id="dz" name="zip" inputmode="numeric" pattern="[0-9]{4}" value="${esc(u.zip||'')}"></div><div class="field"><label for="dc">Település</label><input id="dc" name="city" value="${esc(u.city||'')}"></div></div>
        <div class="field"><label for="da">Utca, házszám</label><input id="da" name="addr" value="${esc(u.addr||'')}"></div>
        <button class="btn btn-primary">Mentés</button></form>
    </div>
    <aside style="display:grid;gap:20px;align-content:start">
      <div class="form-card pts-card"><h3>Törzsvásárlói pontjaim</h3><p class="pts">${pts.toLocaleString('hu-HU')} <span>pont</span></p><p class="muted" style="font-size:.85rem">Minden 100 Ft után 2 pont jár, 1 pont = 1 Ft. <a href="#/torzsvasarlo" class="link-arrow">A program részletei</a></p></div>
      <div class="form-card"><h3>Gyors elérés</h3><div style="display:grid;gap:8px"><a class="btn btn-line btn-block" href="#/kedvencek">Kedvenceim (${favs.size})</a><a class="btn btn-line btn-block" href="#/kosar">Kosár</a><button class="btn btn-soft btn-block" id="logout">Kilépés</button></div></div>
    </aside></div></div>`;
  $('#accData').onsubmit=e=>{ e.preventDefault(); const f=e.target; if(!validForm(f)) return;
    const nu={...u,name:f.name.value.trim(),phone:f.phone.value.trim(),zip:f.zip.value.trim(),city:f.city.value.trim(),addr:f.addr.value.trim()};
    store.set('user',nu); store.set('account',nu); toast('Az adataidat elmentettük.'); };
  $('#logout').onclick=()=>{ store.del('user'); toast('Sikeresen kiléptél.'); route(); };
}
/* ---------- blog: a régi blog cikkei az oldalon belül (data/blog.js) ---------- */
const blogReady=()=>window.KB_BLOG?Promise.resolve():loadScript('data/blog.js');
const blogImg=b=>b.img?'assets/img/blog/'+b.img:'';
function pageBlog(q){
  if(!window.KB_BLOG) return need(blogReady,()=>pageBlog(q),'list');
  const all=window.KB_BLOG, cats=[...new Set(all.map(b=>b.cat))], k=q.get('kat');
  const list=k?all.filter(b=>b.cat===k):all;
  document.title='Blog – Kangaboo';
  app.innerHTML=simpleHead('Tanácsok szülőknek','Cikkeink a babavárástól az óvodakezdésig: praktikus tanácsok, amelyeket a Kangaboo áruházak szakértői állítottak össze.',[['Blog']])+`<div class="wrap" style="padding-bottom:72px">
    <div class="chips">${[['Összes',''],...cats.map(c=>[c,c])].map(([l,v])=>`<a class="chip ${v===(k||'')?'on':''}" href="#/blog${v?'?kat='+encodeURIComponent(v):''}">${esc(l)} <span>${v?all.filter(b=>b.cat===v).length:all.length}</span></a>`).join('')}</div>
    <div class="hposts blog-list">${list.map(b=>`<a class="hpost" href="#/blog/${b.slug}">${b.img?`<img src="${blogImg(b)}" alt="" loading="lazy">`:''}<div class="t"><small>${esc(b.cat)}</small><h3>${esc(b.title)}</h3></div></a>`).join('')}</div></div>`;
}
function pageArticle(slug){
  if(!window.KB_BLOG) return need(blogReady,()=>pageArticle(slug),'list');
  const b=window.KB_BLOG.find(x=>x.slug===slug); if(!b) return page404();
  document.title=b.title+' – Kangaboo';
  const more=window.KB_BLOG.filter(x=>x!==b&&x.cat===b.cat).concat(window.KB_BLOG.filter(x=>x.cat!==b.cat)).slice(0,3);
  let html='', ul=false;
  b.body.forEach(([t,v])=>{ if(t==='li'){ if(!ul){ html+='<ul>'; ul=true; } html+=`<li>${esc(v)}</li>`; return; } if(ul){ html+='</ul>'; ul=false; } html+=`<${t}>${esc(v)}</${t}>`; });
  if(ul) html+='</ul>';
  app.innerHTML=`<div class="wrap">${crumbs([['Blog','#/blog'],[b.title]])}</div><article class="wrap article">
    <a class="eyebrow" href="#/blog?kat=${encodeURIComponent(b.cat)}">${esc(b.cat)}</a><h1>${esc(b.title)}</h1>${b.date?`<p class="muted">${huDate(b.date)}.</p>`:''}
    ${b.img?`<img class="art-img" src="${blogImg(b)}" alt="">`:''}<div class="art-body">${html}</div></article>
    <section class="sec"><div class="wrap"><div class="sec-h"><h2>További cikkek</h2><a class="more" href="#/blog">Minden cikk</a></div>
    <div class="hposts">${more.map(x=>`<a class="hpost" href="#/blog/${x.slug}">${x.img?`<img src="${blogImg(x)}" alt="" loading="lazy">`:''}<div class="t"><small>${esc(x.cat)}</small><h3>${esc(x.title)}</h3></div></a>`).join('')}</div></div></section>`;
}
/* ---------- információs oldalak (a régi oldal szövegei és képei: data/info.js) ---------- */
function pageInfo(key){
  if(!window.KB_INFO) return need(()=>loadScript('data/info.js'),()=>pageInfo(key),'list');
  const d=window.KB_INFO[key]; if(!d) return page404();
  document.title=d.title+' – Kangaboo';
  let html='', ul=false;
  d.body.forEach(([t,v])=>{ if(t==='li'){ if(!ul){ html+='<ul>'; ul=true; } html+=`<li>${esc(v)}</li>`; return; } if(ul){ html+='</ul>'; ul=false; }
    html+= t==='img'?`<img src="assets/img/info/${esc(v)}" alt="" loading="lazy">`: t==='doc'?`<iframe src="${esc(v)}" title="${esc(d.title)}" loading="lazy"></iframe>`: `<${t}>${esc(v)}</${t}>`; });
  if(ul) html+='</ul>';
  app.innerHTML=`<div class="wrap">${crumbs([[d.title]])}</div><article class="wrap article info-page"><h1>${esc(d.title)}</h1><div class="art-body">${html}</div></article>`;
}
function pageNewsletter(){
  document.title='Hírlevél – Kangaboo';
  app.innerHTML=simpleHead('Hírlevél','Minden héten új akciók és újdonságok: iratkozz fel, és értesülj elsőként a kedvezményekről.',[['Hírlevél']])+`<div class="wrap" style="padding-bottom:90px;max-width:720px">
    <form class="form-card" id="nlF" novalidate><h3>Feliratkozás</h3>
      <div class="row2"><div class="field"><label for="nn">Keresztnév *</label><input id="nn" name="name" autocomplete="given-name" required></div><div class="field"><label for="ne">E-mail cím *</label><input id="ne" name="email" type="email" autocomplete="email" required></div></div>
      <div class="field"><label for="nk">A baba születése / életkora (opcionális)</label><select id="nk" name="kid"><option value="">Nem adom meg</option><option>Babát várunk</option><option>0–12 hónapos</option><option>1–3 éves</option><option>3 év feletti</option></select></div>
      <label class="consent"><input type="checkbox" name="terms" required><span>Hozzájárulok, hogy a Kangaboo hírlevelet küldjön az e-mail címemre. A feliratkozás bármikor lemondható. *</span></label>
      <button class="btn btn-coral">Feliratkozom</button></form></div>`;
  $('#nlF').onsubmit=e=>{ e.preventDefault(); const f=e.target; if(!validForm(f)) return;
    const nm=f.name.value.trim(); f.outerHTML=`<div class="form-card" style="text-align:center"><h3>Köszönjük, ${esc(nm)}!</h3><p class="muted" style="margin:.5rem 0 1rem">Elküldtük a megerősítő levelet. Kattints a benne lévő linkre, és már a következő heti akciókról is értesülsz.</p><a class="btn btn-primary" href="#/akciok">Akciók böngészése</a></div>`; };
}
function pageThanks(){
  document.title='Köszönjük a rendelést – Kangaboo';
  const o=store.get('lastOrder',null);
  if(!o){ go('#/'); return; }
  app.innerHTML=`<div class="wrap" style="padding:56px 0 96px;max-width:760px">
    <div class="form-card" style="text-align:center;padding:44px 32px">
      <div class="ck" style="width:64px;height:64px;margin:0 auto 18px"><svg class="icon" style="width:32px;height:32px"><use href="#i-check"/></svg></div>
      <h1 style="font-size:2.2rem">Köszönjük a rendelésed!</h1>
      <p style="color:var(--ink-2);margin-top:.6rem">Megkaptuk a rendelésed, a visszaigazolást elküldtük e-mailben${o.email?' a(z) <b>'+esc(o.email)+'</b> címre':''}.</p>
      <p style="margin-top:.6rem">Rendelésszám: <b>${esc(o.id)}</b></p>
      ${o.payment.method==='transfer'?`<div class="info-card" style="text-align:left;margin-top:22px;background:var(--sun-t);border:0"><h3>Utalási adatok</h3><p>Kedvezményezett: <b>${BANK.name}</b><br>Bank: ${BANK.bank}<br>Számlaszám: <b>${BANK.acc}</b><br>Összeg: <b>${ft(o.total)}</b><br>Közlemény: <b>${esc(o.id)}</b></p><p class="muted" style="font-size:.85rem;margin-top:6px">A rendelést a jóváírás után adjuk fel. Az utalási adatokat e-mailben is elküldtük.</p></div>`:''}
      <div class="perks" style="text-align:left;margin:26px 0">
        <div>${icon('i-truck')}<div><b>${esc(o.shipping.label)}</b><span>Választott szállítási mód</span></div></div>
        <div>${icon('i-card')}<div><b>${esc(o.payment.label)}</b><span>${esc(o.payment.status||'')} · ${ft(o.total)}</span></div></div>
        <div>${icon('i-bag')}<div><b>${o.items.reduce((a,x)=>a+x.qty,0)} termék</b><span>${o.items.slice(0,3).map(x=>esc(x.name)).join(', ')}${o.items.length>3?'…':''}</span></div></div>
      </div>
      <p class="note" style="margin-bottom:18px">Kérdésed van a rendeléssel kapcsolatban? Írj az <a href="mailto:${MAILTO}" class="link-arrow">${MAILTO}</a> címre, vagy hívj minket: <a href="tel:+36205396930" class="link-arrow">+36 20 539 6930</a>.</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn btn-primary" href="#/">Vissza a főoldalra</a><a class="btn btn-line" href="#/akciok">Akciók böngészése</a></div>
    </div></div>`;
}
/* ---------- info pages ---------- */
function pageStores(){
  document.title='Üzleteink – Kangaboo';
  app.innerHTML=simpleHead('Üzleteink','Hat áruházunkban babaruhával, kismamaruhával, gyerekcipőkkel, játékokkal, babaápolási kellékekkel, légzésfigyelőkkel, mellszívókkal, cumikkal, babakocsikkal, etetőszékekkel, autósülésekkel és bútorokkal várunk. Az online rendelést mindegyikben ingyen átveheted.',[['Üzleteink']])+`<div class="wrap" style="padding-bottom:40px">${storesHTML(true)}</div>
  <div class="wrap" style="padding-bottom:96px"><div class="info-card" style="background:var(--soft);border:0"><h3>Debreceni áruházunk bemutatója</h3><p>Nézz körül a STOP.SHOP. Debrecen áruházunkban, mielőtt ellátogatsz. <a href="#/info/debrecen">Bemutató megnyitása</a></p></div></div>`;
}
function pageShipping(){
  document.title='Szállítás és fizetés – Kangaboo';
  app.innerHTML=simpleHead('Szállítás és fizetés','30 000 Ft feletti rendelés esetén a kiszállítás ingyenes Magyarország területén.',[['Szállítás és fizetés']],'Vásárlási információk')+`<div class="wrap" style="padding-bottom:90px">
  <div class="info-grid">
    <div class="info-card"><div class="ui" style="background:var(--lime-t);color:var(--ok)">${icon('i-store')}</div><h3>Átvétel áruházban</h3><p><b>Ingyenes.</b> A termék 1–3 munkanap alatt érkezik a választott áruházba, ahol 5 napig veheted át. Fizetés bankkártyával vagy készpénzzel.</p></div>
    <div class="info-card"><div class="ui" style="background:var(--blue-t);color:var(--info)">${icon('i-pin')}</div><h3>Csomagpont / automata</h3><p>GLS 1 190 Ft (1–4 munkanap), MPL 1 290 Ft (2–5 munkanap). 30 000 Ft felett ingyenes. Nagy méretű vagy nehéz termékeknél nem választható.</p></div>
    <div class="info-card"><div class="ui" style="background:var(--pink-t);color:var(--action)">${icon('i-truck')}</div><h3>Házhozszállítás</h3><p>GLS 1 590 Ft (1–4 munkanap), MPL 2 990 Ft (2–5 munkanap). 30 000 Ft felett ingyenes. A futár e-mailben vagy SMS-ben értesít.</p></div>
  </div>
  <table class="table"><thead><tr><th>Mód</th><th>Díj</th><th>30 000 Ft felett</th><th>Várható idő</th></tr></thead><tbody>
    <tr><td>Átvétel áruházban</td><td>Ingyenes</td><td>Ingyenes</td><td>1–3 munkanap</td></tr>
    <tr><td>GLS csomagpont</td><td>1 190 Ft</td><td>Ingyenes</td><td>1–4 munkanap</td></tr>
    <tr><td>MPL csomagpont / automata</td><td>1 290 Ft</td><td>Ingyenes</td><td>2–5 munkanap</td></tr>
    <tr><td>GLS házhozszállítás</td><td>1 590 Ft</td><td>Ingyenes</td><td>1–4 munkanap</td></tr>
    <tr><td>MPL házhozszállítás</td><td>2 990 Ft</td><td>Ingyenes</td><td>2–5 munkanap</td></tr>
  </tbody></table>
  <div class="info-grid" style="margin-top:28px">
    <div class="info-card"><div class="ui" style="background:var(--lime-t);color:var(--ok)">${icon('i-pin')}</div><h3>Fizetés az áruházban</h3><p>Áruházi átvételnél a rendelést a helyszínen, átvételkor fizeted ki.</p></div>
    <div class="info-card"><div class="ui" style="background:var(--soft);color:var(--ink)">${icon('i-bag')}</div><h3>Utánvét</h3><p>Házhozszállításnál készpénz vagy kártya, csomagpontnál csak kártya. Utánvét díja: 590 Ft.</p></div>
    <div class="info-card"><div class="ui" style="background:var(--blue-t);color:var(--info)">${icon('i-card')}</div><h3>Online fizetés</h3><p>${['card','apple','google','barion','transfer','milpay'].map(k=>`<b>${PAY[k][0]}:</b> ${PAY[k][2]}`).join('<br>')}</p></div>
  </div></div>`;
}
function pageContact(){
  document.title='Kapcsolat – Kangaboo';
  app.innerHTML=simpleHead('Kapcsolat','Kérdésed van egy termékről vagy egy rendelésről? Hívd ügyfélszolgálatunkat, vagy írj nekünk.',[['Kapcsolat']])+`<div class="wrap"><div class="contact-grid">
    <div style="display:grid;gap:18px;align-content:start">
      <div class="info-card">
        <div class="line">${icon('i-phone')}<div><a href="tel:+36205396930"><b>+36 20 539 6930</b></a><br>Hétfő–péntek 8–15 óra</div></div>
        <div class="line">${icon('i-mail')}<div><a href="mailto:${MAILTO}"><b>${MAILTO}</b></a><br>Ügyfélszolgálat</div></div>
        <div class="line">${icon('i-pin')}<div><b>Kangaboo Kft.</b><br>1097 Budapest, Soroksári út 164. (levelezési cím)</div></div>
      </div>
      <div class="info-card" style="background:var(--lime-t);border:0"><h3>Inkább személyesen?</h3><p>Hat áruházunk hétvégén is nyitva van. <a href="#/uzleteink">Címek és nyitvatartás</a></p></div>
      <div class="info-card"><h3>Kövess minket</h3><p class="muted">Akciók, újdonságok és tippek a közösségi oldalainkon.</p>${($('.site-foot .soc')||{outerHTML:''}).outerHTML}</div><div class="info-card"><h3>Hasznos oldalak</h3><ul><li><a href="#/szallitas">Kiszállítás és fizetés</a></li><li><a href="#/info/elallas">Elállási tájékoztató</a></li><li><a href="#/info/termek-visszahivas">Termék visszahívás</a></li><li><a href="#/info/aszf">ÁSZF</a></li></ul></div>
    </div>
    <form class="form-card" novalidate onsubmit="return submitMailForm(this,'Üzenet a weboldalról – '+this.querySelector('#ct').value)">
      <h3>Írj nekünk</h3>
      <div class="row2"><div class="field"><label for="cn">Név</label><input id="cn" data-l="Név" autocomplete="name" required></div><div class="field"><label for="ce">E-mail cím</label><input id="ce" data-l="E-mail" type="email" autocomplete="email" required></div></div>
      <div class="field"><label for="ct">Téma</label><select id="ct" data-l="Téma"><option>Termékkel kapcsolatos kérdés</option><option>Rendelés állapota</option><option>Elállás, csere</option><option>Törzsvásárlói kártya</option><option>Egyéb</option></select></div>
      <div class="field"><label for="co">Rendelésszám (ha van)</label><input id="co" data-l="Rendelésszám"></div>
      <div class="field"><label for="cm">Üzenet</label><textarea id="cm" data-l="Üzenet" rows="6" required></textarea></div>
      <label class="consent"><input type="checkbox" required><span>Elfogadom az <a href="#/info/adatvedelem">adatvédelmi tájékoztatót</a>.</span></label>
      <button class="btn btn-primary">Üzenet küldése</button>
    </form>
  </div></div>`;
}
function pageAdvice(){
  document.title='Ingyenes tanácsadás – Kangaboo';
  app.innerHTML=`<div class="wrap">${crumbs([['Ingyenes tanácsadás']])}<div style="padding:28px 0 96px">${adviceHTML().replace(/<h2>(.*?)<\/h2>/,'<h1>$1</h1>')}</div></div>`;
}
function pageLoyal(){
  document.title='Törzsvásárlói program – Kangaboo';
  // a kangaboo.hu/torzsvasarlok szabályai
  app.innerHTML=simpleHead('Törzsvásárlói program','Gyűjts pontokat minden vásárlással, és váltsd be őket kedvezményre a következő alkalommal.',[['Törzsvásárlói program']])+`
  <div class="wrap" style="padding-bottom:40px">${trioHTML().replace('<div class="wrap trio">','<div class="trio">').replace(/<a href="#\/torzsvasarlo" class="btn btn-light">[^<]*<\/a>/,'<a href="https://kangaboo.hu/torzsvasarlok" target="_blank" rel="noopener" class="btn btn-light">Részletes szabályzat</a>')}</div>
  <div class="wrap" style="padding-bottom:96px"><div class="info-card"><h3>A program szabályai</h3>
    <ol class="rules">
      <li>Minden 100 Ft vásárlás után 2 pontot írunk jóvá a törzsvásárlói kártyádon.</li>
      <li>Áruházainkban, ha a bruttó számlaérték eléri a 300 000 Ft-ot, 100 Ft-onként 5 pont jár.</li>
      <li>Egy pont egy forint árengedménynek felel meg.</li>
      <li>A pontokkal a termék árának legfeljebb 80%-a fizethető ki.</li>
      <li>Ha két évig nem vásárolsz a kártyával, a kártya érvényét veszti.</li>
      <li>A program megszűnése után a pontok 90 napig válthatók be.</li>
    </ol></div></div>`;
}
function pageGift(){
  document.title='Ajándékutalvány – Kangaboo';
  app.innerHTML=simpleHead('Ajándékutalvány','Babaváróra, születésnapra, keresztelőre: a szülők maguk választhatnak a teljes kínálatból.',[['Ajándékutalvány']])+`
  <div class="wrap"><div class="gift-page">
    <img src="assets/img/regi/xajandekutalvany.jpg" alt="Kangaboo ajándékutalvány" width="350" height="350">
    <div><h2>Ajándék, ami biztosan jó helyre kerül</h2>
      <p>Válaszd ki a címletet, és tedd a kosárba. Az utalványt e-mailben küldjük, de bármelyik áruházunkban díszdobozos, nyomtatott formában is átveheted. Egy évig érvényes, a webshopban és mind a hat áruházunkban beváltható.</p>
      <div class="sizes-pick" id="giftAmt">${GIFT_AMOUNTS.map((a,i)=>`<button type="button" data-a="${a}" class="${i===1?'on':''}">${a.toLocaleString('hu-HU')} Ft</button>`).join('')}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><button class="btn btn-primary" id="giftAdd">${icon('i-bag','sm')}Kosárba</button><a class="btn btn-line" href="tel:+36205396930">Kérdésed van? +36 20 539 6930</a></div>
    </div>
  </div></div>`;
  let amt=GIFT_AMOUNTS[1];
  $$('#giftAmt button').forEach(b=>b.onclick=()=>{ amt=+b.dataset.a; $$('#giftAmt button').forEach(x=>x.classList.toggle('on',x===b)); });
  $('#giftAdd').onclick=e=>cartBtn(e.currentTarget,giftId(amt));
}
function page404(msg){
  document.title='Nem található – Kangaboo';
  app.innerHTML=`<div class="wrap" style="padding:80px 0 100px"><div class="empty">${icon('i-search')}<h3>Az oldal nem található</h3><p>${esc(msg||'A keresett oldal nem létezik vagy áthelyeztük.')}</p><a class="btn btn-primary" href="#/">Vissza a főoldalra</a></div></div>`;
}

/* ---------- betöltés: váz és hibaállapot ---------- */
let SEQ=0;
// nem kötelező blokkok betöltési hibája az aktuális oldalmegjelenítésre (SEQ) vonatkozóan
let SOFTFAIL={seq:-1};
function soft(key,pr){
  const my=SEQ;
  return pr.catch(()=>{ if(SOFTFAIL.seq!==my) SOFTFAIL={seq:my}; SOFTFAIL[key]=true; });
}
function need(load,render,kind){
  const my=SEQ; app.innerHTML=skeleton(kind); app.setAttribute('aria-busy','true');
  load().then(()=>{ if(my===SEQ){ app.removeAttribute('aria-busy'); render(); } },
              ()=>{ if(my===SEQ){ app.removeAttribute('aria-busy'); loadError(); } });
}
function skeleton(kind){
  const card='<div class="sk-card"><div class="sk sk-img"></div><div class="sk sk-line"></div><div class="sk sk-line short"></div></div>';
  if(kind==='product') return `<div class="wrap" aria-busy="true"><span class="sr-only">Betöltés…</span><div class="sk sk-crumb"></div><div class="pdp"><div class="sk" style="aspect-ratio:1/1;border-radius:24px"></div><div><div class="sk sk-line short"></div><div class="sk sk-title"></div><div class="sk sk-title" style="width:60%"></div><div class="sk sk-line" style="width:40%;height:28px;margin-top:22px"></div><div class="sk" style="height:52px;border-radius:999px;margin-top:26px"></div></div></div></div>`;
  return `<div class="wrap" aria-busy="true"><span class="sr-only">Betöltés…</span><div class="sk sk-crumb"></div><div class="sk sk-hero"></div><div class="products" style="margin:28px 0 90px">${card.repeat(8)}</div></div>`;
}
function loadError(){
  app.innerHTML=`<div class="wrap" style="padding:80px 0 100px"><div class="empty" role="alert">${icon('i-search')}<h3>Az adatok betöltése nem sikerült</h3><p>Ellenőrizd az internetkapcsolatot, majd próbáld újra.</p><button class="btn btn-primary" onclick="location.reload()">Újrapróbálás</button></div></div>`;
}

/* ---------- router ---------- */
function route(){
  SEQ++; app.removeAttribute('aria-busy');
  const h=location.hash.replace(/^#\/?/,'');
  const [path,qs]=h.split('?');
  const q=new URLSearchParams(qs||'');
  const seg=path.split('/').filter(Boolean).map(decodeURIComponent);
  document.title='Kangaboo – Baba- és gyermekáruház';
  document.body.classList.toggle('checkout',seg[0]==='penztar'); // pénztár: egyszerűsített fejléc
  if(window.closeMega) closeMega(); // oldalváltáskor a lenyíló menü bezárul
  $$('nav.main > .wrap > ul > li > a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#/'+seg[0]));
  switch(seg[0]){
    case undefined: case '': pageHome(); break;
    case 'kategoriak': pageAllCats(); break;
    case 'kategoria': pageCategory(seg[1],seg[2],seg[3]); break;
    case 'termek': pageProduct(seg[1]); break;
    case 'akciok': pageSale(q); break;
    case 'ujdonsagok': pageNew(q); break;
    case 'markak': pageBrands(); break;
    case 'marka': pageBrand(seg[1]||'',q); break;
    case 'kereses': pageSearch(q); break;
    case 'kosar': pageCart(); break;
    case 'kedvencek': pageFavs(); break;
    case 'penztar': seg[1]==='attekintes'?pageReview():seg[1]==='fizetes'?pagePay():pageCheckout(); break;
    case 'koszonjuk': pageThanks(); break;
    case 'uzleteink': pageStores(); break;
    case 'szallitas': pageShipping(); break;
    case 'kapcsolat': pageContact(); break;
    case 'tanacsadas': pageAdvice(); break;
    case 'torzsvasarlo': pageLoyal(); break;
    case 'ajandekutalvany': pageGift(); break;
    case 'babakelengye': pageKelengye(); break;
    case 'fiokom': pageAccount(); break;
    case 'hirlevel': pageNewsletter(); break;
    case 'info': pageInfo(seg[1]); break;
    case 'blog': seg[1]?pageArticle(seg[1]):pageBlog(q); break;
    default: page404();
  }
}
let lastPath='';
window.addEventListener('hashchange',()=>{
  const p=location.hash.split('?')[0];
  const samePage=p===lastPath; lastPath=p;
  route();
  if(!samePage){ window.scrollTo({top:0,behavior:'instant'}); const h1=$('#app h1'); if(h1){ h1.setAttribute('tabindex','-1'); h1.focus({preventScroll:true}); } else app.focus({preventScroll:true}); }
});
window.addEventListener('scroll',()=>$('#hdr').classList.toggle('scrolled',scrollY>10),{passive:true});
// Esc a lenyíló menüben: bezárja, és a fókusz a „Termékeink” linkre kerül
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||PANEL) return;
  const mega=$('#mega'); if(mega.contains(document.activeElement)){ $('.has-mega > a').focus(); mega.classList.add('closed'); document.body.classList.remove('mega-open'); }
});

buildNav(); buildSearch(); badge();
// süti-tájékoztató: a döntés a kb_cookie kulcsban marad ({stat,mkt})
(function cookieBar(){
  const b=$('#cookie'); if(!b||store.get('cookie',null)) return;
  b.hidden=false; const opts=b.querySelector('.cookie-opts');
  const save=v=>{ store.set('cookie',v); b.hidden=true; };
  b.addEventListener('click',e=>{ const k=e.target.closest('[data-ck]')?.dataset.ck; if(!k) return;
    if(k==='all') save({stat:true,mkt:true});
    else if(k==='none') save({stat:false,mkt:false});
    else if(opts.hidden){ opts.hidden=false; e.target.textContent='Kiválasztottak mentése'; }
    else save({stat:$('#ckStat').checked,mkt:$('#ckMkt').checked});
  });
})();
(function(){const h=$('#hdr'),set=()=>document.documentElement.style.setProperty('--hdr-h',h.offsetHeight+'px');set();if(window.ResizeObserver)new ResizeObserver(set).observe(h);})();
if(KB.asof){
}
lastPath=location.hash.split('?')[0];
route();
})();
