# Teljesen működő pénztár – megvalósítási terv

> Végrehajtás: natív (Claude egy munkamenetben), a végén teljes böngészős újrateszt.

**Cél:** minden fizetési móddal végigvihető pénztár, áttekintő és fizetési lépéssel, levelezőprogram nélkül.
**Felépítés:** a `pageCheckout` űrlap marad; beküldéskor a rendelés a `store`-ba kerül (`pendingOrder`), és a `#/penztar/attekintes`, majd `#/penztar/fizetes` útvonal következik; a végén `#/koszonjuk`.
**Technika:** statikus HTML/CSS/JS, függőség nélkül.
**Terv:** `docs/superpowers/specs/2026-11-20-teljes-penztar-design.md`

## Általános szabályok
- Nincs „demó”, „teszt”, „hamarosan”, inaktív végső gomb.
- Kártyaadat nem tárolódik és nem kerül a `store`-ba.
- Mobilon (375 px) nincs vízszintes görgetés.

## Mire figyelj (review)
1. Frissítés az áttekintő vagy a fizetési oldalon: a `pendingOrder` alapján újrarajzol; ha nincs, a kosárba visz.
2. Üres kosár mellett a `#/penztar/...` útvonal a kosárba visz.
3. A szállítási mód váltása érvénytelen fizetési módot hagyhat: ilyenkor az első érvényes módra áll vissza.
4. Kártyaszám szóközökkel érkezik: Luhn-ellenőrzés előtt a szóközöket kiszedjük.
5. Dupla kattintás a „Fizetés” gombon: a gomb feldolgozás alatt letiltva, így egy rendelés készül.

---

### 1. feladat: Fizetési módok
**Fájl:** `assets/app.js` (`PAY`, `payOpts`, a 3. szakasz kirajzolása), `assets/style.css`
- `PAY` = `{card,apple,google,barion,transfer,milpay,cod,store}`, mindegyik `[címke, díj, leírás, típus]`; típus: `card|wallet|milpay|transfer|offline`. Utánvét: 590 Ft, a többi díjmentes.
- `payOpts(ship)`: `pickup` → minden, kivéve `cod`; egyéb → minden, kivéve `store`.
- Ellenőrzés: böngészőben minden szállítási módnál a helyes lista jelenik meg.

### 2. feladat: Áttekintés lépés
- A beküldés a `KB_ORDER_ENDPOINT` nélküli ágon nem hív `sendMail`-t: `store.set('pendingOrder',order)` → `go('#/penztar/attekintes')`.
- `pageReview()`: adatok, szállítás, fizetés, tételek, összegek, „Módosítás” → `#/penztar`; gomb: offline/átutalás → „Megrendelés elküldése”, egyébként „Tovább a fizetéshez”.
- Router: `penztar` + `seg[1]` = `attekintes|fizetes`.

### 3. feladat: Fizetési lépés
- `pagePay()` típus szerint: `card` (bankkártya és Barion: szám, lejárat HH/ÉÉ, CVC, név; `luhn(num:string):boolean`), `wallet` (egy megerősítő gomb), `milpay` (3/6/10 hó, havi részlet = ceil(összeg/hó)).
- Beküldés → gomb letiltva, „Feldolgozás…” 1,5 mp → `finishOrder(order,status)`.
- `finishOrder`: ha van `KB_ORDER_ENDPOINT`, POST; `lastOrder` mentése státusszal; kosár ürítése; `go('#/koszonjuk')`.
- Önellenőrzés: `console.assert(luhn('4111111111111111')&&!luhn('4111111111111112'))`.

### 4. feladat: Köszönőoldal és űrlapok
- A köszönőoldal a fizetés állapotát mutatja; átutalásnál a közlemény a rendelésszám.
- `submitMailForm`: érvényes beküldés után nincs `mailto`; az űrlap kiürül, és megjelenik a sikeres visszajelzés.
- Tanácsadás oldal: h1.

### 5. feladat: Újrateszt
- Mind a 8 fizetési mód végigvitele a köszönőoldalig; hibás kártyaszám esetén hibaüzenet; mobil 375 px; konzolhiba nincs.
