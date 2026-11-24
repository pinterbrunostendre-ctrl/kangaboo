# Új főoldal és 7 szakasz – terv

Forrás: `docs/PROMPT-vegso.md` (Brúnó jóváhagyta, 2026-11-25) és a `docs/latvanyterv/fooldal-banner.html` minta. Ez a dokumentum csak azt rögzíti, ami a promptban nincs benne, vagy ahol attól eltérünk. Minden más pontosan a prompt szerint készül.

## Cél és miért
A Kangaboo vezetői ezen az oldalon döntik el, hogy megveszik-e. Hibátlan, átlátható, színes, végig működő bolt kell, bemutatóra utaló nyom nélkül. Ez módosítás, nem újratervezés: a meglévő oldal szerkezete, útvonalai, kosara és pénztára marad.

**Anti-célok:** kitalált értékelés vagy ár; más webshop másolata; teljes fájlok újraírása ott, ahol egy-egy rész cseréje elég (a felhasználó kifejezett kérése: csak ott változtass, ahol a prompt kéri).

## Megközelítés
Egyetlen értelmes út van: a meglévő `index.html`, `assets/app.js` és `assets/style.css` célzott módosítása, szakaszonként, build-lépés és új függőség nélkül. A minta HTML-jének átvétele egészben nem jó, mert saját fejlécet, színt (#3B1E45) és statikus kártyákat használ. Keretrendszer pedig a prompt szerint tilos.

## Döntések a prompton túl (a felhasználóé)
1. **Kiemelt márkák:** a promptban felsorolt nyolc helyett a kangaboo.hu/markak oldalon logóval szereplő 8 márka, valódi logóval: Coccodrillo, Name it, D.D.Step, Lionelo, Kikka Boo, Philips Avent (adatban: AVENT), Cybex, Fisher Price. A logók letöltve: `assets/img/markak/`.
2. **Bankszámla:** a `BANK` konstans marad.
3. **Akciós árak (A változat):** a futó kampány szabályát alkalmazzuk az adatbeli teljes árra (pl. „−30% minden Huanger játékra” → `round(ár × 0,7)`). A kampány adatsora tartalmazza a márkát, az érintett kategóriát vagy kulcsszót és a százalékot. A sávba csak olyan termék kerül, amely az adatban megvan. A minta 4 hiányzó terméke (síoverál, zsiráfos takaró, kotrógép, pólóing) helyett ugyanazon kampányok más, adatban lévő termékei jönnek. Ha egy termék az adatban már akciós (`o` mező), a meglévő akciós ár marad. Az „akár −X%” kampányoknál (Cybex Gold, Britax Römer, Joie) a termékenkénti kedvezmény nem ismert, ezért ott nem számolunk árat (az kitalálás lenne): ezek a kampányok a bannerben és „A hét akciói” kiemelőben szerepelnek, a termékek sávjába viszont csak egyértelmű szabályú kampány (Huanger −30%, Kanodia −15%, BabySyS/MalPlay konyha −20% / autó −30%, Name it −30% / Geox −20%, Coccodrillo kabát −20%) termékei kerülnek, vagy olyan, ami az adatban már akciós. A kampányár ugyanígy jelenik meg a kártyán, a termékoldalon, a kosárban és a pénztárban (egy közös árfüggvény).

## Döntések, amiket én hoztam (javítható)
- **Színek:** a minta saját lila árnyalata helyett a meglévő `--ink` (#4A244C) és a meglévő tokenek. A minta sötét gombjai helyett az oldal meglévő gombstílusa (a prompt: „az oldal gombstílusában”).
- **Betű:** Outfit 300/400/500/600, woff2 helyben (`assets/fonts/`), a Google Fonts hivatkozás és a Baloo 2 / Figtree kikerül.
- **DESIGN.md frissül:** Outfit, karusszel engedélyezve (a prompt kéri), a kategóriacsempe mint „signature” kikerül, a nagybetűs kis felirat (eyebrow) a minta szerint megengedett.
- **Kampányadatok** (bannerek és a hét akciói) egy helyen, az `app.js` elején, adattömbként: kép, márka, cím, kedvezmény, kezdő és záró nap, cél-link, valamint az árszabály. A régi, lejárt `PROMOS` tömb helyére kerül. A „4. hét · November 23–29.” fejléc és az „Összes akció (N)” a futó kampányokból számolódik.
- **Kampány vége:** a záró nap 23:59:59-éig fut (a minta szerint). Lejárat után a kampány eltűnik; ha egy sem fut, „Nincs akció” állapot. Tesztben az időt a `?ma=` helyett egy `window.KB_NOW` felülírással állítjuk, ami csak a tesztből állítható, és látható nyomot nem hagy.
- **Képek kibontása:** egyszeri szkript (`scripts/minta-kepek.py`) a mintából az `assets/img/fooldal/` mappába; utána a minta nem kell a futáshoz.
- **Blog (6. szakasz):** a régi blog cikkei (b.kangaboo.hu) egyszer letöltve, szöveggel és képpel `data/blog.js`-be és `assets/img/blog/`-ba. Lassan, szünetekkel töltjük le, mert a régi oldal korábban letiltott minket.
- **Szakaszonkénti megállás:** minden szakasz után tesztek, képernyőképek (1440 és 390 px), összevetés a kangaboo.hu-val, majd jelentés a felhasználónak.

## Termékfotók (a felhasználó döntése, 2026-11-25)
A 7. szabály „képek helyben” része a betűkre, a főoldal képeire, a márkalogókra, a blog- és áruházképekre vonatkozik. A ~12 900 termék fotója továbbra is a kangaboo.hu-ról töltődik (no-referrer), mert az összes letöltése több GB, és a régi oldal letiltaná.

## Ami a builderre marad
- A szakaszok sorrendje és tartalma a prompt szerint.
- Tesztek: minden új viselkedéshez blokk a `tests/check.mjs`-ben (t12-től), köztük: „Van akció” / „Nincs akció” főoldal, karusszel (váltás, nyíl, billentyű, megállás), élő kereső 3 betűtől, menüzárás oldalváltáskor, „Akciók” aktív állapota, süti-sáv emlékezete, kangaboo.hu-ra mutató link tiltása, 375 px vízszintes görgetés nélkül.
