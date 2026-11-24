# Végső fejlesztési prompt – Kangaboo új oldal (2026-11-25)

**Használat:**
1. Másold a `latvanyterv/fooldal-banner.html` fájlt a projekt `docs/latvanyterv/` mappájába (ha nincs ilyen mappa, hozd létre). Ez a jóváhagyott főoldal-minta, és minden kép benne van.
2. Indíts egy új Claude Code munkamenetet a `kangaboo-weboldal` mappában, és másold be az alábbi szöveget a vonaltól lefelé.

Forrás: MODOSITASOK-jegyzet.md (K1–K10 + elfogadott tételek) és MODOSITASI-TERV.md (végleges, 7 szakasz). Mindkettőt Brúnó jóváhagyta, a főoldalt 2026-11-25-én véglegesítette.

---

A `kangaboo-weboldal` mappában lévő Kangaboo webshop új frontendjén dolgozunk. Magyarul válaszolj. Kezdd a superpowers:brainstorming skillel, de a döntések már megszülettek: ne kérdezd újra őket, csak azt, ami ebben a leírásban tényleg nincs benne. Mielőtt bármihez nyúlsz, olvasd el a `PRODUCT.md`, a `DESIGN.md` és a `README.md` fájlt, a `docs/superpowers/` mappát, nyisd meg böngészőben a `docs/latvanyterv/fooldal-banner.html` mintát, és nézd meg az oldalt.

**Indítás:** `python3 -m http.server 8080 --bind 127.0.0.1` a mappában, utána http://localhost:8080/#/.
**Ellenőrzés:** `node tests/check.mjs` (headless Chrome, a szervernek futnia kell). Minden szakasz után futtasd, és minden új viselkedéshez írj tesztet ugyanebbe a fájlba.
**Munkamód:** a 7 szakaszt sorban csináld. Minden szakasz végén: tesztek zölden, rövid összefoglaló, képernyőkép asztali (1440 px) és mobil (390 px) nézetben, és vesd össze a régi https://kangaboo.hu/ megfelelő oldalával. Az alapkoncepció marad, csak módosul; ez nem újratervezés.

## Miért készül az oldal

A Kangaboo baba- és gyerekáruház vezetői ezen az oldalon nézik meg, mit kapnának. Jóval komolyabb, hibátlan oldal kell, amit a cég megvesz: jól átlátható, színes, erősen felhasználóbarát. Mindennek végig, valóban működőnek kell lennie, a rendelés a köszönőoldalig végigmegy. Valódi pénzmozgás és e-mail-küldés nincs; ami szerver nélkül nem mehet végbe, a böngészőben fejeződik be (localStorage), és úgy néz ki, mint egy élő boltban. Az élesítés (szerződések, szerver, `noindex`) később jön, azzal ne foglalkozz.

## Kötelező szabályok (ne sérüljenek)

1. **Semmi nem utalhat bemutatóra**, főleg a felső sávban: se „bemutató”, „demó”, „teszt”, „minta”, „prototípus”, „hamarosan”, adatdátum vagy fejlesztői megjegyzés. Nincs inaktív gomb. (A „Debreceni üzlet bemutató” valódi oldalnév, maradhat.) A `tests/check.mjs` `BANNED` listája ezt ellenőrzi. A mintafájl alján lévő „Van akció / Nincs akció” kapcsoló és a „valódi logók lesznek” megjegyzés csak a mintához tartozik, az oldalra nem kerülhet.
2. **Színek:** a logó öt színe (narancs, pink, napsárga, lime, kék) és a lila, a meglévő CSS-tokenekből. A lista-, termék-, kosár- és pénztároldal háttere fehér. Minden szöveg érje el a 4,5:1 kontrasztot.
3. **Nincsenek generált (AI-kinézetű) ikonok vagy illusztrációk.** Ahol kép kell, valódi fotó vagy tiszta színes blokk.
4. **A főoldali előnysáv** (Ingyenes szállítás / átvétel / 12 925 termék / tanácsadás) nem kerül vissza.
5. **Valós adatok:** értékelést, véleményt, csillagot soha ne találj ki. Törzsvásárlói szabály: 100 Ft után 2 pont, 1 pont = 1 Ft, a végösszeg max. 80%-a fizethető pontokkal. Ingyenes szállítás 30 000 Ft felett.
6. **Más webshopot soha ne másolj 1:1-ben** (design, szöveg, címke). A lényeget a Kangaboo saját arculatában valósítsd meg.
7. **Technika:** statikus oldal marad (`index.html`, `assets/app.js`, `assets/style.css`, `data/`), build-lépés és új függőség nélkül. Mobilon (375 px) se legyen vízszintes görgetés. A betűket és a képeket helyben tárold, ne a kangaboo.hu-ról töltsd.

## 1. szakasz – Fejléc és navigáció (minden oldalt érint)

1. **Egyetlen kereső** a fejléc alapsorában. A főoldali nagy kereső és a gyorskereső gombok kikerülnek.
2. **Élő kereső** 3 betűtől (3 betű alatt semmi nem nyílik): felül a márkák logóval (ha van), alatta a termékek kis négyzetes fotóval, névvel, márkával, árral, alul „Összes találat (N)”.
3. **☰ Termékeink menü:** a főkategóriák mellett az összes alkategória kattintható linkként, mint a régi oldal menüjében. A kategóriák sorrendje mindenhol a régi oldalé.
4. **Menühibák:** az „Akciók” ne maradjon aktív más oldalakon; a lenyíló menü oldalváltáskor záródjon be; a böngészőfül címe azonnal váltson.
5. **Süti-tájékoztató sáv** a régi oldal mintájára (Elfogadás / Elutasítás / Testreszabás), a döntés megmarad.
6. **Outfit betűtípus az egész oldalon**, vékony súlyokkal: címsor 400–500, szöveg 300–400, gomb és ár 500–600. A betűfájlok (woff2) helyben, az `assets/fonts/` mappában.
7. **Fejléc:** mindig látszik (ragadós): felső lila sáv (ingyenes szállítás, telefonszám, nyitvatartás), logó, kereső, Fiókom / Kedvencek / Kosár, alatta a ☰ Termékeink és a menüpontok.

## 2. szakasz – Új főoldal (VÉGLEGES, a `docs/latvanyterv/fooldal-banner.html` szerint)

A minta pontosan mutatja a jóváhagyott kinézetet és működést. Ne találj ki mást; ahol a minta és ez a leírás eltér, kérdezz.

**Képek:** a mintában minden kép base64-ként van. Egy egyszeri szkripttel bontsd ki őket az `assets/img/fooldal/` mappába (bannerek 1905×400, kampányképek, akciós termékfotók, babaszoba, blogképek, fizetési logók), és onnan használd őket. A termékfotók és árak végleges forrása a `data/` mappa termékadata legyen.

**Felülről lefelé („Van akció” állapot, ez a fő irány):**

1. **Kampánybanner** a fejléc alatt, teljes képernyőszélességben.
   - Magasság asztalon: `max(170px, min(40vw, 64vh, 640px))`, a kép `object-fit: cover`, középre igazítva (a bannerek szélét vágja, a középső szöveg és termék látszik).
   - Mobilon (≤700 px) a teljes banner látszik vágás nélkül (1905×400 arány), a pöttyök a kép alatt.
   - Diák: a kangaboo.hu-n most futó 4 kampány bannere (ajándék a rendelés mellé, Coccodrillo Black Weeks, BabySyS/MalPlay Black Friday, Huanger Black Friday); mindegyik a saját akciós listájára visz. A diák listája adatból jöjjön, hogy később könnyen cserélhető legyen.
   - Működés: 3 másodpercenként vált (0,6 s csúszás), két oldalt 52 px-es fehér, kerek nyíl, alul pötty-kapszula (az aktív pötty széles), mobilon húzással, billentyűzettel ←/→ is lapozható. Ha az egér fölötte van, vagy a fül a háttérben van, megáll; kézi lapozás után újraindul a 3 mp. `prefers-reduced-motion` esetén nincs csúszó animáció. Akadálymentes: `aria-roledescription="carousel"`, a nyilaknak és pöttyöknek felirata van.
2. **A hét akciói:** fejléc „4. hét · November 23–29.” és „Összes akció (8)”. Nagy kiemelő: balra a kampánykép, jobbra márka, cím, kedvezmény, élő visszaszámláló az akció végéig (nap / óra / perc / mp), „Megnézem az akciót” gomb. 4 másodpercenként vált a következő kampányra; alatta az összes kampány bélyegképe, az aktívon haladásjelző csík. Egér fölötte megáll, bélyegképre kattintva az a kampány jön. Mobilon a bélyegképek vízszintesen görgethetők. A kampányok (kép, márka, cím, kedvezmény, kezdő és záró dátum) adatból jönnek; a lejárt kampány magától eltűnik.
3. **„Most kedvezőbb áron” akciós termékek:**
   - Felette kis rózsaszín felirat: „A hét akcióiból válogattunk”, jobbra „Minden akciós termék” link (az Akciók oldalra visz) és két fehér, kerek nyíl.
   - Vízszintesen lapozható sáv: asztalon 4, tableten 3, mobilon kb. 1,7 kártya; alatta vékony rózsaszín haladásjelző. A nyilak a sáv végén letiltódnak.
   - Kártya: 28 px-es lekerekítésű képmező a logószínek halvány tónusában, sorban váltakozva; benne a termékfotó, bal alul rózsaszín kapszula a kedvezménnyel („−30%”, az árból számolva), jobb felül kerek kedvenc-szív (a meglévő kedvencekhez ad). Alatta márka (kis nagybetű), terméknév vékony Outfittal (max. 2 sor), akciós ár nagy rózsaszínnel, mellette áthúzott eredeti ár, alatta „… Ft-tal kedvezőbb”, legalul körvonalas „Kosárba” gomb az oldal gombstílusában, ami valóban kosárba tesz (visszajelzés: „✓ A kosárban”).
   - 10–12 valódi akciós termék a futó kampányokból, többféle kategóriából. Csillag, értékelés nincs. Tilos a „Bomba ár” felirat és bármilyen más webshop kártyafelépítése.
4. **Kiemelt márkák** valódi logóval (Cybex, Britax Römer, Joie, Name it, Geox, Coccodrillo, Kikka Boo, Ponte20), „Összes márka” linkkel.
5. **Babakelengye-blokk**, akciótól függetlenül mindig látszik: „Babavárás” felirat, „Készülsz a baba érkezésére?” cím, kártya babaszoba-fotóval, „Babakelengye-lista, lépésről lépésre”, rövid szöveg, „Megnézem a listát” (a babakelengye-oldalra) és „Ingyenes tanácsadás” gomb.
6. **Törzsvásárlói program és ingyenes tanácsadás** két halvány színű panelen egymás mellett (mobilon egymás alatt); a tanácsadásnál visszahívás-űrlap (név, telefonszám, áruház, adatvédelmi pipa), ami visszajelzéssel fejeződik be.
7. **Tanácsok szülőknek:** 3 friss blogcikk, az oldalon belüli cikkoldalakra.
8. **6 áruház, ingyenes átvétel** (nyitvatartással), majd **hírlevél** feliratkozás.
9. **Lábléc (K10):** lila, tetején színes csík.
   - Bal oszlop: logó fehér dobozban, rövid leírás, színes Instagram / Facebook / YouTube ikon (eredeti márkaszínekkel), és közvetlenül alattuk, vékony elválasztó után az **Ügyfélszolgálat**: telefonszám nagyobb betűvel, „Hétfő–péntek 8–15 óra”, e-mail, cégnév és cím, „Írj nekünk” gomb.
   - Mellette 3 linkoszlop: Termékeink, Vásárlás, Információk.
   - Alatta fehér sávon a régi oldal fizetési logói eredeti színben és formában (Árukereső, OTP SimplePay + kártyalogók, MilPay), legalul © és jogi linkek (ÁSZF, Adatvédelmi szabályzat, Elállási tájékoztató, CDRL és Clippasafe akció szabályzat).
   - Tableten (≤1000 px) a logó és az ügyfélszolgálat egymás mellett, alattuk a 3 oszlop; mobilon egymás alatt. Nagy üres rész sehol. Figyelj: egy régi `footer .wrap { display:flex }` szabály szétszedheti a rácsot, a lábléc rácsa legyen kifejezetten `display:grid`.

**„Nincs akció” állapot** (amikor az adatok szerint nincs futó kampány): a banner, „A hét akciói” és az akciós termékek sávja eltűnik, üres hely nem marad; a fejléc után a Kiemelt márkák, majd a babakelengye-blokk jön. Az Akciók oldal ilyenkor barátságos üzenetet és hírlevél-feliratkozást mutat. Írj tesztet mindkét állapotra.

**Ami kikerül a főoldalról:** a szöveges nyitókép a véletlen termékképekkel, a „Termékek, amiket most keresnek” sor, a „Válogass kategóriák szerint” ikonos csempék (a kategóriákat a ☰ menü viszi, a helyükre nem kerül semmi), és minden korábbi nyitókép-változat.

## 3. szakasz – Kategória- és akcióoldalak

1. A termékek már az első képernyőn látszódjanak: tömörebb fejléc, a kampánykártya és a kategóriachipek kisebbek vagy összecsukhatók.
2. Az alapértelmezett sorrend ne kismama fehérneművel induljon: babatermékek elöl vagy vegyesen.
3. Adathibák javítása (pl. „Sapka, sál,kesztyű,kiegészítő” → „Sapka, sál, kesztyű, kiegészítő”).

## 4. szakasz – Termékoldal

1. Méretek helyes sorrendben (S, M, L, XL; számos méretek növekvően), mindenhol.
2. Terméknevek nagy kezdőbetűvel mindenhol (cím, kártya, kosár, pénztár, kereső).
3. Képek betöltése közben halvány helyőrző, ne üres fehér doboz.

## 5. szakasz – Kosár és pénztár

1. Szállítási módot csak egy helyen kelljen választani (a pénztárban); a kosárban csak a díjjelzés és az ingyenes szállításig hátralévő összeg.
2. A pénztárban egyszerűsített fejléc: logó, „Biztonságos fizetés”, telefonszám; menü és kereső nélkül.
3. A kosár alatt „Ehhez ajánljuk” sor: nem véletlen, hanem a kosárban lévő termék kategóriájából, akciós termékekkel, ugyanazzal a kártyával, mint a főoldali akciós sáv.

## 6. szakasz – Babakelengye, blog, linkek, ikonok

1. **Babakelengye:** a régi oldal babakelengye-listájának tartalma, áttekinthető csoportokban (ruházat, alvás, fürdetés, etetés, utazás, biztonság), a születés utáni időszak sorrendjében. A tétel szövege maga a link a megfelelő kategóriához; „megnézem” ikon nincs.
2. **Egy link se vigyen ki a kangaboo.hu-ra:** nézd végig az összes linket (menü, lábléc, blog, áruházak, márkák, információs oldalak), és írj automatikus tesztet, ami jelez, ha bármi a kangaboo.hu-ra mutat. Kivétel csak a valódi külső szolgáltatások (térkép-útvonaltervezés, közösségi oldalak).
3. **Blog az oldalon belül:** a régi blog cikkei (cím, kép, szöveg) belső oldalakon, az új arculattal: cikklista kategóriaszűrővel és cikkoldal.
4. **Színes Instagram és Facebook ikon** mindenhol, eredeti márkaszínekkel.

## 7. szakasz – Hátralévő oldalak és végső átnézés

1. Fiókom, hírlevél, ajándékutalvány, fizetés vége és köszönőoldal, valamint a mobil többi oldalának átnézése; az itt talált hibák javítása.
2. Végső végigjárás asztali és mobil nézetben a kangaboo.hu mellett, minden oldalon, vezetői szemmel: semmi üres, félkész, elcsúszott, angolul maradt vagy kifelé mutató. A teljes rendelést legalább három fizetési móddal vidd végig a köszönőoldalig.

## Amit kérdezz meg, mielőtt kitalálnád

- Mobilra szabott kampánybannerek: ha a cég ad ilyet, mobilon azokat használd. Addig mobilon a teljes széles banner látszik.
- A márkák hivatalos logófájljai, ha nincsenek a `data/` mappában.
- A valódi cégnév és bankszámlaszám az átutalásos fizetéshez, ha még ideiglenes adat van az `assets/app.js` `BANK` konstansában.

## A végén

Futtasd a `node tests/check.mjs`-t, és adj egy rövid listát: szakaszonként mit változtattál, milyen teszteket adtál hozzá, és mi maradt nyitva. Mellékelj képernyőképet a főoldalról asztali és mobil nézetben, „Van akció” és „Nincs akció” állapotban.
