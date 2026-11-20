# Végső simítások – rövid terv

## Cél és miért
A Kangaboo vezetői ezen az oldalon döntik el, mit kapnak. Minden lépésnek végig, valóban működnie kell, bemutatóra utaló nyom nélkül. Ez az utolsó kör az átadás előtt.

## Célok (sorrendben)
1. **Csak ajándékutalványt tartalmazó kosár:** nincs szállítási díj és nincs címmező. A szállítási módok: „E-mailben küldjük” (alapértelmezett, ingyenes) és áruházi átvétel díszdobozban (ingyenes, áruház választásával). Fizetési módok e-mailnél: az online módok és az átutalás; utánvét és áruházi fizetés nem. Díszdobozos átvételnél: online módok, átutalás és fizetés az áruházban. Ha a kosárba más termék is kerül, a megszokott szállítási módok térnek vissza. A kosároldal szállítási sávja utalványnál nem ír „hiányzik az ingyenes szállításhoz” szöveget.
2. **Babakelengye (`#/babakelengye`):** a régi kangaboo.hu/babakelengye lista, a régi oldal csoportjaival (várandós kismamának; kórházi csomag – kismamának; kórházi csomag – újszülöttnek; babaruhák; szoptatás, etetés; alvás, altatás; fürdetés, pelenkázás, ápolás; séta, utazás; egyéb hasznos eszközök). Minden tétel kipipálható, a pipák localStorage-ben maradnak. Csoportonként és összesen látszik a haladás. „Lista nyomtatása” gomb (`window.print()`, nyomtatási stílussal) és „Pipák törlése”. Minden menüben és szövegben a régi oldalra mutató babakelengye-link erre az oldalra mutat.
3. **Űrlap-élmény:** a mező hibaüzenete gépelés közben eltűnik, amint a mező érvényes. A pénztár lépései (kosár, adatok, áttekintés, fizetés) tetején közös lépésjelző (Kosár → Adatok → Áttekintés → Fizetés), az aktuális lépés `aria-current="step"`. Lépésváltáskor a fókusz az új oldal címére (h1) kerül.
4. **Szűrők a címben:** kategória-, kereső-, akció-, újdonság- és márkaoldalon a szűrők és a rendezés a címbe kerülnek (`akcio`, `uj`, `marka`, `meret`, `min`, `max`, `rend`; a keresőnél a `q` mellett), `history.replaceState`-tel. Frissítés és megosztott link után ugyanaz a lista jelenik meg. Az alapértelmezett értékek nem kerülnek a címbe.
5. **Végső átnézés:** asztali (1280) és mobil (375) nézetben: főoldal, kategória, termékoldal, kosár, pénztár legalább három fizetési móddal (kártya, átutalás, utánvét), Fiókom, hírlevél, ajándékutalvány, információs oldalak. Ami üres, félkész, elcsúszott, angolul maradt vagy feleslegesen visz a régi oldalra, az javítva lesz vagy felsorolva.

## Nem cél
Valódi fizetés vagy e-mail, szerver, `noindex` levétele, valódi bankszámlaszám (a `BANK` ideiglenes marad, nyitott pontként szerepel).

## Anti-cél
Kitalált termék, értékelés vagy babakelengye-tétel; ikon a főoldali csempéken kívül; inaktív gomb; bemutatóra utaló szöveg; vízszintes görgetés 375 px-en.

## Megközelítések
- **Babakelengye-linkek:** (A, választva) vegyes. A tétel pontosan illő kategóriára mutat, ha van ilyen, különben a belső keresőre (`#/kereses?q=…`). Termék nélküli tételnél (pl. iratok) nincs link. (B, elvetve) csak kategóriák: sok tétel túl tág főkategóriára vinne.
- **Szűrők a címben:** (A, választva) `history.replaceState`, nincs új előzménybejegyzés. (B, elvetve) minden szűrő külön előzménybejegyzés: a Vissza gomb a pipákon lépkedne végig.

## A kivitelező döntései (Claude)
- A tétel–kategória párosítást a kivitelező állítja össze a meglévő kategóriafából. A teszt ellenőrzi, hogy minden kereső-link ad találatot.
- A régi lista ismétlődő tételei (pl. mellszívó, popsikrém) csoportonként megmaradnak, ahogy a régi oldalon is.
- Az utalványos kosár e-mailes szállítási módjának kulcsa `email`.
- Minden új viselkedés tesztet kap a `tests/check.mjs`-ben (t7–t10).
