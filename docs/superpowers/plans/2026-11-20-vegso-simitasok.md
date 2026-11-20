# Végső simítások – végrehajtási terv

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Cél:** az utolsó öt simítás elkészítése a Kangaboo webshopon, hogy a vezetők egy végig működő boltot lássanak.

**Felépítés:** minden változás az `assets/app.js`-be kerül (oldalfüggvények, `SHIP`, `listing()`, `validForm()`), kis CSS az `assets/style.css`-be, a linkcserék az `index.html`-be. Minden feladat a `tests/check.mjs`-ben kap egy saját tesztblokkot (`t7`–`t10`).

**Technika:** vanilla JS, hash-útválasztás, localStorage (`store.get/set`, `kb_` előtag), headless Chrome CDP-teszt.

**Spec:** `docs/superpowers/specs/2026-11-20-vegso-simitasok-design.md`

## Általános szabályok
- Statikus oldal, build-lépés és új függőség nélkül.
- A `BANNED` lista szavai sehol nem jelenhetnek meg. Nem lehet inaktív gomb, és nem nyílhat `mailto:`, kivéve a sima kapcsolati e-mail-címet.
- Csak a logó színtokenjei használhatók. A szöveg kontrasztja legalább 4,5:1. A lista-, termék-, kosár- és pénztároldal háttere fehér.
- Ikon csak a főoldali kategóriacsempéken lehet. Kitalált termék, értékelés vagy babakelengye-tétel nem kerülhet az oldalra.
- 375 px-en nem lehet vízszintes görgetés.
- Minden feladat után futni kell a `node tests/check.mjs`-nek (szerver: `python3 -m http.server 8080 --bind 127.0.0.1`), és minden tesztnek zöldnek kell lennie.

## Ellenőrzendő élhelyzetek
1. Ha a vegyes kosárból kikerül a nem utalvány termék, a tárolt `ship='gls'` érték utalványos kosárnál nem érvényes. Elvárt: automatikusan `email` lesz. Fordítva is: ha a tárolt `email` mellé termék kerül, `gls` lesz (t7).
2. Ha a régi tárolt `pay` értéke `cod`, az e-mailes utalványnál nem választható. Elvárt: az első érvényes mód lesz kiválasztva (t7).
3. Szűrős link olyan márkával, amely abban a listában nincs (pl. kézzel írt URL). Elvárt: nincs JS-hiba, a lista üres, és a szűrő-chip törölhető (t10).
4. Ha a kereső `q` paramétere mellé szűrő kerül, a `q` nem veszhet el. Frissítés után ugyanaz a keresés és ugyanaz a szűrés jelenik meg (t10).
5. Ha a babakelengye localStorage-ében már nem létező tétel kulcsa van (régi verzió), nincs hiba, és a számláló nem megy 100% fölé (t8).

---

### 1. feladat: Csak ajándékutalványt tartalmazó kosár

**Fájlok:**
- Módosítás: `assets/app.js`: `SHIP` (kb. 823. sor), `pageCart()`, `pageCheckout()`, `payOptsFor()`, `pageReview()`; a köszönőoldal szállítás-ikonsora.
- Teszt: `tests/check.mjs`, új `t7` blokk.

**Interfészek:**
- Létrehoz: `giftOnly(items) -> boolean`, igaz, ha minden tétel `p.gift`. `shipOpts(gift) -> string[]`: utalványnál `['email','pickup']`, egyébként a `SHIP` kulcsai `email` nélkül. `payOptsFor(ship)`: `ship==='email'` esetén minden mód, kivéve `cod` és `store`.
- `SHIP.email=['E-mailben küldjük',0]`. Utalványnál a `pickup` címkéje „Átvétel áruházban, díszdobozban”.

- [ ] **1. lépés: a t7 teszt megírása.** Üres kosárba kerüljön a `giftId(10000)` utalvány (az `addCart(900010000)` hívással), és legyen `localStorage.kb_ship='gls'`. Elvárt eredmények:
  - `#/kosar` oldalon a `input[name=ship]` értékei pontosan `email,pickup`, a kijelölt az `email`. Szállítás: „Ingyenes”. Nincs „hiányzik az ingyenes szállításhoz” és nincs „Még … és ingyenes” szöveg.
  - `#/penztar` oldalon nincs `#fz`, `#fc`, `#fa`, `#fpt` mező. A fizetési módok pontosan `card,apple,google,barion,transfer,milpay`.
  - `pickup` választása után a fizetési módok `card,apple,google,barion,transfer,milpay,store`, és megjelenik a `#fs` áruházválasztó.
  - `email` mellett kitöltött név, telefon, e-mail és átutalás után az áttekintésen a „E-mailben küldjük” szöveg látszik. A „Megrendelés elküldése” gomb után a köszönőoldal jön.
  - Vegyes kosárban (utalvány és `1242948` méret `27`) nincs `input[name=ship][value=email]`, és a tárolt `email` helyett a `gls` a kijelölt.
- [ ] **2. lépés:** `node tests/check.mjs t7`. Elvárt: FAIL.
- [ ] **3. lépés: megvalósítás.** A tárolt `ship` értéket a kosár és a pénztár is a `shipOpts(gift)`-hez igazítja: ha nincs benne, `email`, illetve `gls` lesz. A szállítási sáv utalványnál ezt írja: „Az ajándékutalványt e-mailben, ingyenesen küldjük. Az áruházban díszdobozban is átveheted.” A pénztárban az `email` módhoz nem tartozik címmező, csak ez a sor: „Az utalványt a megadott e-mail címre küldjük, a fizetés után azonnal.” A rendelésben `shipping.address=null`.
- [ ] **4. lépés:** `node tests/check.mjs`. Elvárt: minden PASS.
- [ ] **5. lépés: commit** („Csak utalványos kosár: e-mailes kézbesítés, díszdobozos átvétel, szállítási díj nélkül; t7”).

### 2. feladat: Babakelengye-oldal

**Fájlok:**
- Módosítás: `assets/app.js`. Új `KELENGYE` konstans a `BLOG` mellé, új `pageKelengye()`, új `case 'babakelengye'` ág a `route()`-ban. A 226. és a 403. sor linkje `#/babakelengye` lesz.
- Módosítás: `index.html`, 111. és 155. sor: `href="#/babakelengye"`, `target` és `rel` nélkül.
- Módosítás: `assets/style.css`: `.kel-*` szabályok és egy `@media print` blokk (fejléc, lábléc, gombok rejtve; csak a lista látszik).
- Teszt: `tests/check.mjs`, új `t8` blokk.

**Interfészek:**
- `KELENGYE`: `[[csoportcím, [[tétel, href|null], …]], …]`. A kilenc csoport és a tételek szövege szó szerint a régi kangaboo.hu/babakelengye oldalról jön (a lista a scratchpadben van: `dl/kelengye.html`). A `href` vagy `#/kategoria/<főkat>/<alkat>` (pl. „6-8 db rugdalózó” → `#/kategoria/500000/504900`, „Kiságy” → `#/kategoria/550000/555000`, „Bébiőr” → `#/kategoria/570000/574900`), vagy `#/kereses?q=<szó>` (pl. „Lázmérő” → `q=lázmérő`), vagy `null`, ha nincs hozzá termék (pl. „Iratok, leletek”).
- Tárolás: `store.get('kelengye',{})` → `{ "<csoportindex>-<tételindex>": true }`.

- [ ] **1. lépés: a t8 teszt megírása.** Elvárt eredmények:
  - `#/babakelengye`: a h1 „Babakelengye”. 9 db `.kel-group` van, a `.kel-group h2` szövegei a régi csoportnevek.
  - Legalább 100 db `input[type=checkbox]`.
  - Az első pipa kattintása után a `kb_kelengye` tartalmaz egy `true` kulcsot. Oldalfrissítés (`location.reload()`) után a pipa megmarad.
  - A számláló (`#kelCount`) „1 / N” formájú.
  - Van `button#kelPrint`, a `window.print` csonkolva hívódik meg.
  - Van „Pipák törlése” gomb (`#kelClear`), amely kiüríti a pipákat.
  - Az oldalon egyetlen link sem mutat `kangaboo.hu/babakelengye`-re. Ugyanez igaz a `#/` oldalra is.
  - Minden `#/kereses?q=` link legalább egy `.prod` találatot ad (a teszt végigjárja őket).
  - Ha a `kb_kelengye` értéke `{"99-99":true}`, nincs JS-hiba, és a számláló „0 / N”.
- [ ] **2. lépés:** `node tests/check.mjs t8`. Elvárt: FAIL.
- [ ] **3. lépés: megvalósítás.** A `pageKelengye()` a `simpleHead('Babakelengye', …)` fejlécet használja. Rövid bevezető: „A kórházi csomagtól a babaszobáig: pipáld ki, ami már megvan. A lista ezen az eszközön megmarad.” Ezután a csoportok `<fieldset>`-ként, `<legend>`/h2 címmel és csoportonkénti számlálóval jönnek. Tételenként `<label><input type=checkbox> szöveg</label>`, mellette „Megnézem” link, ha van `href`. Ikon nem kerül az oldalra.
- [ ] **4. lépés:** `node tests/check.mjs`. Elvárt: minden PASS. A 375 px-es túlcsordulás-teszt (`t5`) listájába bekerül a `#/babakelengye`.
- [ ] **5. lépés: commit** („Belső babakelengye-lista: régi oldal tételei, pipák megmaradnak, nyomtatás; t8”).

### 3. feladat: Élő hibaüzenet, lépésjelző, fókusz

**Fájlok:**
- Módosítás: `assets/app.js`: `validForm()` (kb. 350. sor), `pageCheckout()` `form.onsubmit` (a saját `borderColor`-os jelölés helyett `validForm(form)`), `pageCart()`, `pageReview()`, `pagePay()`, a hashchange-kezelő.
- Módosítás: `assets/style.css`: `.steps` szabály.
- Teszt: `tests/check.mjs`, új `t9` blokk.

**Interfészek:**
- Létrehoz: `steps(n, withPay=true) -> string`, ahol n 0–3 (0 Kosár, 1 Adatok, 2 Áttekintés, 3 Fizetés). `<ol class="steps">`, az aktív `li` `aria-current="step"`, a korábbi lépések linkek (`#/kosar`, `#/penztar`, `#/penztar/attekintes`). Fizetés lépés csak akkor jelenik meg, ha a választott fizetési mód online. Ezt a hívó adja meg a `steps(n, withPay)` második paraméterével.
- `liveErrors(form)`: egyszer köti a form `input`/`change` eseményére. Ha a mező `checkValidity()` igaz, eltávolítja a hostjában lévő `.err` elemet és az `aria-invalid` attribútumot. Ezt a `validForm()` hívja meg a formon (idempotens, `form.dataset.live` jelzővel).

- [ ] **1. lépés: a t9 teszt megírása.** Elvárt eredmények:
  - `#/kapcsolat` űrlap üres beküldése után az e-mail mezőnél van `.err`. Az `anna@example.com` beírása (`input` esemény) után az e-mail mezőnél nincs `.err` és nincs `aria-invalid`, de a még üres mezők `.err`-je megmarad.
  - A pénztárban üres beküldés után a név mezőnél van `.err`. Kitöltés után eltűnik.
  - `#/kosar`, `#/penztar`, `#/penztar/attekintes` és `#/penztar/fizetes` (kártyás rendeléssel): az `.steps [aria-current=step]` szövege rendre „Kosár”, „Adatok”, „Áttekintés”, „Fizetés”.
  - Utánvétnél az áttekintésen nincs „Fizetés” lépés.
  - A pénztárból az áttekintésre lépve `document.activeElement` a `main h1`.
- [ ] **2. lépés:** `node tests/check.mjs t9`. Elvárt: FAIL.
- [ ] **3. lépés: megvalósítás.** A lépésjelző a `simpleHead` után, a `.wrap` elejére kerül. A hashchange-kezelőben az `app.focus()` helyett az első `main h1` kapja a fókuszt (`tabindex="-1"`), ha van ilyen. Ha nincs, marad az `app`.
- [ ] **4. lépés:** `node tests/check.mjs`. Elvárt: minden PASS. A korábbi `t2` teszt „Kérjük, töltsd ki…” elvárása, ha van ilyen, a `.err` megjelenésére vált át.
- [ ] **5. lépés: commit** („Űrlapok: a hiba gépelés közben eltűnik; pénztári lépésjelző; fókusz az oldal címére; t9”).

### 4. feladat: Szűrők és rendezés a címben

**Fájlok:**
- Módosítás: `assets/app.js`: `listing()` (504–640. sor).
- Teszt: `tests/check.mjs`, új `t10` blokk.

**Interfészek:**
- Paraméterek: `akcio=1`, `uj=1`, `marka=<név>` (többször is szerepelhet), `meret=<méret>` (többször is), `min=<Ft>`, `max=<Ft>`, `rend=<SORTS kulcs>`. A meglévő `q` és `k` paraméter megmarad.
- Létrehoz: `readF(L, params)`: új `L` létrehozásakor tölti be az állapotot a `location.hash` query-részéből. Ismeretlen `rend` értéket figyelmen kívül hagy. `writeF(L, opt)`: minden `draw()` végén `history.replaceState(null,'',<path>?<params>)`. Alapértelmezett érték (`L.sort===opt.defaultSort||'pop'`, üres szűrő) nem kerül a címbe. Ha a cím nem változik, nem hívja meg.

- [ ] **1. lépés: a t10 teszt megírása.** Elvárt eredmények:
  - `#/kategoria/500000` oldalon a rendezés `asc`-re, az akciós pipa be. Utána a `location.hash` tartalmazza a `rend=asc` és az `akcio=1` részt. `location.reload()` után a `#sort` értéke `asc`, és az `#activeF` „Akciós” chipet mutat.
  - `#/kereses?q=babakocsi&rend=desc` közvetlen megnyitásakor az első két `.prod` ára csökkenő sorrendű, és a hash még tartalmazza a `q=babakocsi` részt.
  - `#/kategoria/500000?marka=NINCSILYEN` megnyitásakor nincs JS-hiba, a találat 0, és a chip törlése után a lista újra tele van, a hashből pedig eltűnik a `marka`.
  - Szűrőváltás nem növeli a `history.length` értékét.
- [ ] **2. lépés:** `node tests/check.mjs t10`. Elvárt: FAIL.
- [ ] **3. lépés: megvalósítás.** A `replaceState` nem vált ki `hashchange`-et, ezért a `route()` nem fut újra.
- [ ] **4. lépés:** `node tests/check.mjs`. Elvárt: minden PASS.
- [ ] **5. lépés: commit** („Szűrők és rendezés a címben: frissítés és megosztott link megtartja; t10”).

### 5. feladat: Végső átnézés vezetői szemmel

**Fájlok:** amit az átnézés talál. `README.md` (útvonal-táblázat: `#/babakelengye`; a „Hírlevél, fiók, babakelengye … a hivatalos oldalakra visznek” sor javítása).

- [ ] **1. lépés: végigjárás.** 1280 és 375 px-en, Chrome-ban, képernyőképekkel: főoldal, egy kategória, egy termékoldal, kosár, pénztár kártyával, átutalással és utánvéttel, Fiókom, hírlevél, ajándékutalvány, babakelengye, és az információs oldalak (`#/uzleteink`, `#/szallitas`, `#/kapcsolat`, `#/tanacsadas`, `#/torzsvasarlo`). Listába kerül minden üres, félkész, elcsúszott vagy angol szöveg, és minden link, ami a kangaboo.hu-ra visz.
- [ ] **2. lépés: a hibák javítása.** Ami javítható, az kap tesztet a megfelelő meglévő blokkban. A tudatosan meghagyott külső linkek (ÁSZF, adatvédelem, elállás, blog) a záró listába kerülnek.
- [ ] **3. lépés:** `node tests/check.mjs`. Elvárt: minden PASS.
- [ ] **4. lépés: commit** („Végső átnézés javításai; README frissítve”). A végén a weboldal megnyílik Chrome-ban.
