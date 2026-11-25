# Új főoldal és 7 szakasz – megvalósítási terv

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a `docs/PROMPT-vegso.md` 7 szakaszának megvalósítása a meglévő statikus Kangaboo oldalon, a főoldal a `docs/latvanyterv/fooldal-banner.html` minta szerint.

**Architecture:** célzott módosítás az `index.html`, `assets/app.js`, `assets/style.css` fájlokban; a kampányok egy adattömbben (`CAMPAIGNS`) élnek, az akciós árat egyetlen hook (`campaignPrice`) teszi rá a termékobjektumra betöltéskor, így kártya, termékoldal, kosár és pénztár ugyanazt az árat látja.

**Tech Stack:** sima HTML/CSS/JS, hash-router, `tests/check.mjs` (headless Chrome CDP), Python 3 egyszeri szkriptekhez.

**Spec:** `docs/superpowers/specs/2026-11-25-uj-fooldal-7-szakasz-design.md` + `docs/PROMPT-vegso.md` (a prompt minden szövege, mérete és viselkedése szó szerint érvényes).

## Global Constraints

- Csak ott változtass, ahol a prompt kéri; meglévő függvényt nem írunk újra, ha egy rész cseréje elég.
- Statikus oldal, build-lépés és új függőség nélkül. Nincs Google Fonts; Outfit woff2 az `assets/fonts/`-ban.
- Színek csak a meglévő CSS-tokenekből (`--ink` #4A244C, `--sale`, `--pink`, `-t` tónusok). Lista-, termék-, kosár-, pénztároldal háttere fehér. Minden szöveg ≥ 4,5:1.
- Tiltott szövegek: a `BANNED` lista; „Bomba ár”; „valódi logók lesznek”; a minta „Van akció / Nincs akció” kapcsolója.
- Nincs kitalált értékelés, csillag, ár. Törzsvásárlói: 100 Ft → 2 pont, 1 pont = 1 Ft, max. 80%. Ingyenes szállítás 30 000 Ft felett.
- Nincs generált ikon/illusztráció; kép = valódi fotó vagy színes blokk.
- 375 px-en nincs vízszintes görgetés. `prefers-reduced-motion` alatt nincs csúszó animáció.
- Kiemelt márkák: Coccodrillo, Name it, D.D.Step, Lionelo, Kikka Boo, Philips Avent (`avent-f44a7a`), Cybex, Fisher Price; logók: `assets/img/markak/{coccodrillo,nameit,ddstep,lionelo,kikkaboo,avent,cybex,fisherprice}.{jpg,png}`.
- Termékfotók maradnak a kangaboo.hu-n; minden más kép helyben.
- Minden szakasz végén: `node tests/check.mjs` zöld, képernyőkép 1440 és 390 px, összevetés a kangaboo.hu megfelelő oldalával, jelentés a felhasználónak, és **megállás jóváhagyásig**.

## Review Focus

1. Kampány a záró napján 23:59 után, illetve éjfélkor: a kiemelő és a sáv frissen eltűnik, nem marad üres keret (teszt: Task 3, `KB_NOW` a záró nap utáni percre).
2. Élő kereső gyors gépelésnél és ékezet nélkül („babakocs”): nem villan régi találat, 2 betűnél bezárul (teszt: Task 1).
3. Kampányáron kosárba tett termék: a kosár, a pénztár és a köszönőoldal végösszege ugyanazt a kampányárat használja (teszt: Task 3).
4. Banner billentyű-lapozása nem lapoz, ha a fókusz űrlapmezőben van (←/→ a keresőben) (teszt: Task 3).
5. Süti-sáv: elutasítás után újratöltéskor sem jelenik meg, és nem takarja el mobilon a pénztár gombját (teszt: Task 1).

---

### Task 1: 1. szakasz – fejléc és navigáció

**Files:**
- Create: `assets/fonts/outfit-{300,400,500,600}.woff2` (Google Fonts latin + latin-ext letöltve, egyszer)
- Modify: `index.html` (fejléc, ☰ menü, süti-sáv, `<link>` a Google Fonts helyett `@font-face`), `assets/style.css` (betűk, ragadós fejléc, süti-sáv, élő kereső), `assets/app.js` (`buildNav`, `buildSearch`, `route`)
- Test: `tests/check.mjs` blokk `t12`

**Interfaces:**
- Produces: `cookieChoice(): 'all'|'none'|{stat:bool,mkt:bool}|null` (localStorage `kb_cookie`); `.live` lenyíló a `#q` alatt; `route()` elején zárja a menüt (`closePanel()`), beállítja a `document.title`-t és az aktív menüpontot csak egyezésnél.

- [ ] **Step 1: Write failing tests `t12`**
```js
ok('t12 egy kereső', await ev("document.querySelectorAll('input[type=search]').length")===1);
// élő kereső
await type('#q','bab'); ok('t12 3 betűnél nyílik', await ev("!!document.querySelector('.live:not([hidden]) .live-prod')"));
await type('#q','ba');  ok('t12 2 betűnél zárva', await ev("!document.querySelector('.live:not([hidden])')"));
await type('#q','babakocs'); ok('t12 összes találat sor', /Összes találat \(\d+\)/.test(await ev("document.querySelector('.live').innerText")));
ok('t12 ☰ alkategóriák', await ev("document.querySelectorAll('.mega a[href^=\"#/kategoria/\"]').length")>=63+10);
await go('#/akciok'); await go('#/markak'); ok('t12 Akciók nem aktív', !await ev("document.querySelector('nav.main a[href=\"#/akciok\"]').classList.contains('active')"));
// menü nyitva + oldalváltás → zárva; cím azonnal vált
ok('t12 menü záródik', ...); ok('t12 fülcím', (await ev('document.title')).includes('Márkák'));
ok('t12 süti-sáv megjelenik', ...); /* Elutasítás → reload → nincs sáv */
ok('t12 Outfit', (await ev("getComputedStyle(document.body).fontFamily")).startsWith('Outfit'));
ok('t12 nincs Google Fonts', !await ev("!!document.querySelector('link[href*=googleapis]')"));
ok('t12 ragadós fejléc', await ev("getComputedStyle(document.getElementById('hdr')).position")==='sticky');
```
- [ ] **Step 2:** `node tests/check.mjs t12` → FAIL.
- [ ] **Step 3: Implement.** Kategóriasorrend a `data/home.js` fáé (a régi oldal menüjéből jön; ellenőrizd a kangaboo.hu menüjével). Élő kereső a meglévő `searchP`/`searchBrands`/`SBRANDS` fölé: márkák (logó, ha a márka a kiemelt 8 közt van), max. 6 termék négyzetes fotóval, név, márka, ár, „Összes találat (N)” → `#/kereses?q=`. Süti-sáv szövege saját (nem a régi oldal szó szerint), három gomb; „Testreszabás” két kapcsolót nyit (statisztika, marketing). Súlyok: címsor 400–500, szöveg 300–400, gomb/ár 500–600. A felső lila sáv: ingyenes szállítás, telefon, nyitvatartás.
- [ ] **Step 4:** `node tests/check.mjs` → mind PASS (a régi `t1` gyorskereső-tesztet a gyorsgombok kivezetése miatt át kell írni keresőoldal-tesztre, nem törölni).
- [ ] **Step 5:** Commit „1. szakasz: fejléc, élő kereső, ☰ menü, süti-sáv, Outfit”. Képernyőképek, jelentés, **megállás**.

### Task 2: Kampányadat és kampányár

**Files:**
- Create: `scripts/minta-kepek.py` (base64 → `assets/img/fooldal/`), `assets/img/fooldal/*`
- Modify: `assets/app.js` (`PROMOS` helyett `CAMPAIGNS`, `reg()` hívja `campaignPrice`-t, `activePromos` → `activeCampaigns`)
- Test: `tests/check.mjs` blokk `t13`

**Interfaces:**
- Produces:
  - `CAMPAIGNS: Array<{id, brand, title, disc, start:'YYYY-MM-DD', end:'YYYY-MM-DD', img, banner|null, href, col, rule:null|{brands:string[], pct:number, cats?:string[], words?:string[]}[]}>` — a minta 8 kampánya + 4 banner; `rule:null` az „akár” kampányoknál.
  - `now(): Date` — `window.KB_NOW ? new Date(KB_NOW) : new Date()`.
  - `activeCampaigns(): CAMPAIGNS[]` — `start ≤ now ≤ end 23:59:59`.
  - `campaignPrice(p)` — ha `p.o` üres és egy aktív kampány szabálya illik, `p.o=p.p; p.p=Math.round(p.p*(100-pct)/100); p.d=pct; p.camp=id`.
- A szkript a képeket beszédes néven menti (`banner-ajandek.jpg`, `kamp-AKC260331.jpg`, `babaszoba.jpg`, `blog-1.jpg`, `fiz-arukereso.png` …); a minta termékfotóit **nem** használjuk (azok a `data/`-ból jönnek).

- [ ] **Step 1: Write failing tests `t13`**
```js
await ev("window.KB_NOW='2026-11-26T12:00:00'"); await go('#/');
ok('t13 8 futó kampány', await ev("activeCampaigns().length")===8);
ok('t13 Huanger −30%', await ev("(()=>{const p=BYID['<Huanger rágóka id>'];return p.p===4193&&p.o===5990&&p.d===30})()"));
ok('t13 akár-kampány nem áraz', await ev("BYID['<Cybex Amya id>'].camp===undefined"));
await ev("window.KB_NOW='2026-12-01T00:00:01'"); /* reload */ ok('t13 lejárt után nincs', await ev("activeCampaigns().length")===0);
ok('t13 képek helyben', await ev("[...document.images].filter(i=>i.src.includes('/img/fooldal/')).every(i=>i.complete&&i.naturalWidth>0)"));
```
- [ ] **Step 2:** FAIL. **Step 3:** implement. **Step 4:** PASS. **Step 5:** commit (megállás nincs; a 2. szakasz Task 4 végén áll meg).

### Task 3: Főoldal – banner, a hét akciói, akciós sáv

**Files:** Modify `assets/app.js` (`pageHome` eleje, új `saleCard(p,i)`), `assets/style.css` (`.bnr`, `.show`, `.thumbs`, `.ak*` a minta méreteivel, tokenekre cserélt színekkel). Test: `t14`.

**Interfaces:**
- Consumes: `activeCampaigns()`, `campaignPrice`, `addCart(id)`, `toggleFav(id)`.
- Produces: `saleCard(p, i): string` (a minta `.ak` kártyája; háttér a `--orange-t,--pink-t,--sun-t,--lime-t,--blue-t` sorban `i%5`), `saleProducts(n=12): Promise<p[]>` — aktív kampányokból, kategóriánként váltakozva, 10–12 db. Az 5. szakasz is ezt használja.

- [ ] **Step 1: tests `t14`**
```js
ok('t14 banner carousel', await ev("document.querySelector('.bnr').getAttribute('aria-roledescription')")==='carousel');
ok('t14 4 dia', ...===4); // 3,2 mp múlva a 2. pötty aktív; jobbra nyíl → következő; ArrowRight → következő; #q fókuszban ArrowRight → nem lapoz
ok('t14 hover megáll', ...); ok('t14 nyíl és pötty felirat', ...);
ok('t14 fejléc', /4\. hét · November 23–29\./.test(...) && /Összes akció \(8\)/.test(...));
ok('t14 visszaszámláló 4 egység', ...===4); ok('t14 4 mp-enként vált', ...);
ok('t14 akciós sáv 10–12', n>=10&&n<=12); ok('t14 nincs Bomba ár/csillag', ...);
ok('t14 kedvezmény az árból', /* minden kártyán −X% === round((o-p)/o*100) */);
await click('.ak-add'); ok('t14 kosárba', cartCount===1 && btnText==='✓ A kosárban');
await go('#/kosar'); ok('t14 kosárban kampányár', /* a sor ára === kártya ára */);
ok('t14 mobil 1,7 kártya', /* 390 px: oszlopszélesség ≈ (w-14)/1.7 */);
ok('t14 mobil teljes banner', /* 390 px: kép arány 1905/400, pöttyök a kép alatt */);
```
- [ ] **Step 2–5:** FAIL → implement → PASS → commit.

### Task 4: Főoldal alja, lábléc, „Nincs akció”

**Files:** Modify `assets/app.js` (`pageHome` többi része, `pageSale` üres állapota), `index.html` (lábléc), `assets/style.css` (`.ft-grid` kifejezetten `display:grid`; régi `footer .wrap{display:flex}` ne hasson rá). Test: `t15`.

**Interfaces:** Consumes `STORES`, `BLOG`, `adviceHTML`, `validForm`, meglévő hírlevél-űrlap. A babakelengye-blokk, tanácsadás-űrlap, blog a meglévő adatokból.

- [ ] **Step 1: tests `t15`**
```js
// a főoldal sorrendje (Van akció)
ok('t15 sorrend', order.join()==='bnr,deals,ak,brands,kel,duo,blog,stores,news');
ok('t15 8 márkalogó helyben', imgs.length===8 && all local);
ok('t15 márka link', hrefs.includes('#/marka/avent-f44a7a'));
ok('t15 kikerült', !/Termékek, amiket most keresnek|Válogass kategóriák szerint/.test(text) && !document.querySelector('.hero, .cat-wall, .benefits'));
ok('t15 visszahívás', /* kitöltve, pipa → köszönő visszajelzés */);
ok('t15 lábléc grid', getComputedStyle(.ft-grid).display==='grid');
ok('t15 lábléc tartalom', /Hétfő–péntek 8–15 óra/ && /Írj nekünk/ && 3 fizetési logó && 5 jogi link);
await ev("window.KB_NOW='2026-12-01T00:00:01'"); await go('#/');
ok('t15 nincs akció: első szakasz a márkák', firstSection==='brands');
ok('t15 nincs üres hely', !document.querySelector('.bnr,.deals-sec,.ak-sec'));
await go('#/akciok'); ok('t15 akciók üres: üzenet + hírlevél', !!form && /akció/.test(text));
// 1000 px és 390 px: nincs vízszintes görgetés, a lábléc a terv szerint rendeződik
```
- [ ] **Step 2–5:** FAIL → implement → PASS → `DESIGN.md` frissítése (Outfit, karusszel, eyebrow, signature) → commit. Képernyőképek „Van akció” / „Nincs akció”, jelentés, **megállás**.

### Task 5: 3. szakasz – kategória- és akcióoldalak

**Files:** Modify `assets/app.js` (`catHero`, `listing` alapsorrend, `topChips`), `assets/style.css`; adathiba-javítás a megjelenítésnél (`fixName(s)`: vessző után szóköz, dupla szóköz). Test: `t16`.

- [ ] **Step 1: tests `t16`**: 1440×900 és 390×844 nézetben az első `.prod` teteje < viewport magasság; `#/akciok` első 8 terméke közt legfeljebb 2 kismama (`t[0]==='490000'`); egy kategória sem tartalmaz `/,\S/` mintát a menüben és a chipekben.
- [ ] **Step 2–5:** FAIL → implement (alapsorrend: kismama termékek a lista végén, a többi a meglévő `RANK` szerint) → PASS → commit, képernyőképek, **megállás**.

### Task 6: 4. szakasz – termékoldal

**Files:** Modify `assets/app.js` (`sizeSort(arr)`, `cap(s)` a `card`, `saleCard`, `pageProduct`, `pageCart`, `pageCheckout`, élő kereső névkiírásában), `assets/style.css` (`.pv`, galéria: `background:var(--soft)` helyőrző). Test: `t17`.

- [ ] **Step 1: tests `t17`**: `sizeSort(['XL','S','L','M'])` → `S,M,L,XL`; `sizeSort(['104','92','98'])` → `92,98,104`; vegyes (`'62/68','56'`) növekvő az első szám szerint; termékoldal méretgombjai és kártyák rendezettek; minden látható terméknév első betűje nagy; képdoboz háttere nem `rgba(0, 0, 0, 0)`/fehér betöltés előtt.
- [ ] **Step 2–5:** FAIL → implement → PASS → commit, képernyőképek, **megállás**.

### Task 7: 5. szakasz – kosár és pénztár

**Files:** Modify `assets/app.js` (`pageCart`: szállítási rádiók ki, csak díjjelzés és hátralévő összeg; `simpleHead`/pénztár-fejléc; „Ehhez ajánljuk” `saleCard`-dal), `index.html`/`style.css` (`body.checkout` egyszerű fejléc). Test: `t18`.

**Interfaces:** Consumes `saleProducts`, `saleCard`, `shipFor`. Az `kb_ship` választás csak a pénztárban él; a meglévő `t2`, `t7`, `t9` pénztár-tesztek zöldek maradnak.

- [ ] **Step 1: tests `t18`**: kosárban 0 db `input[name=ship]`; „30 000 Ft”-ig hátralévő szöveg helyes összeggel; pénztárban nincs `nav.main` és `#q` látható, van „Biztonságos fizetés” és telefonszám; „Ehhez ajánljuk” minden kártyája a kosártétel főkategóriájából és akciós (`o>p`).
- [ ] **Step 2–5:** FAIL → implement → PASS → commit, képernyőképek, **megállás**.

### Task 8: 6. szakasz – babakelengye, blog, linkek, ikonok

**Files:**
- Create: `scripts/blog.py` (b.kangaboo.hu cikkek: cím, kategória, kép, szöveg; 1,5 s szünet, 403-nál megáll) → `data/blog.js`, `assets/img/blog/`
- Modify: `assets/app.js` (`KELENGYE` átcsoportosítás ruházat/alvás/fürdetés/etetés/utazás/biztonság, a tétel szövege a link; `pageBlog(q)`, `pageArticle(slug)`, route `blog`; `BLOG` → `data/blog.js`), `index.html` (színes IG/FB ikonok a felső sávban és a láblécben; minden kangaboo.hu link belsőre)
- Test: `t19`

- [ ] **Step 1: tests `t19`**: minden oldalon (`#/`, menü, lábléc, `#/uzleteink`, `#/markak`, `#/blog`, egy cikk, info-oldalak, egy termékoldal) nincs `a[href*="kangaboo.hu"]`, kivéve `google.com/maps`, facebook, instagram, youtube; `#/blog?kat=` szűr; cikkoldalon cím, kép, ≥3 bekezdés; babakelengye 6 csoport, nincs „megnézem” ikon, minden tétel `a`; IG ikon háttere gradiens, FB `#1877F2`.
- [ ] **Step 2–5:** FAIL → implement → PASS → README „Külső oldalak maradnak” rész frissítése → commit, képernyőképek, **megállás**.

### Task 9: 7. szakasz – maradék oldalak, végső átnézés

**Files:** a talált hibák helye. Test: `t20`.

- [ ] **Step 1: tests `t20`**: 3 teljes rendelés a köszönőoldalig (bankkártya, átutalás, utánvét), mindegyiknél rendelésszám és helyes végösszeg; `#/fiokom`, `#/hirlevel`, `#/ajandekutalvany`, `#/penztar/fizetes`, `#/koszonjuk` 375 px-en vízszintes görgetés nélkül; nincs angol felirat (`/\b(Loading|Submit|Error|Add to cart)\b/`).
- [ ] **Step 2:** végigjárás 1440 és 390 px-en minden oldalon a kangaboo.hu mellett; hibalista → javítás.
- [ ] **Step 3:** `node tests/check.mjs` → mind PASS. Commit.
- [ ] **Step 4:** zárójelentés: szakaszonként változások, tesztek, nyitott tételek; főoldal képernyőképek (asztali/mobil × Van/Nincs akció).
