# Élesnek tűnő bolt: szín, bemutató-nyomok, keresés (rövid terv)

Jóváhagyva: 2026-11-19. A teljes feladatleírás: `PROMPT-kovetkezo-kor.md`.

## Cél és ok
A Kangaboo azt kérte, hogy az oldal élesben használt webshopnak hasson. A mostani változat túl fehér egy bababoltnak, és néhány szöveg elárulja, hogy nem igazi bolt.

**Anti-cél:** nem mutatunk „megkaptuk” üzenetet úgy, hogy a rendelés valójában nem jut el senkihez. Nem kínálunk olyan fizetési módot, amely nem működik.

## Megközelítések
Egyetlen értelmes út van: a meglévő tokenekre épülő CSS- és JS-módosítás a jelenlegi statikus oldalon, új függőség és build-lépés nélkül. Más megoldás nem fér bele: keretrendszert vagy szervert a feladatleírás kizár.

## Döntések
- **Színszint: „színes szakaszok”.**
  - Ötszínű szivárványcsík a fejléc alatt.
  - A menüpontok aláhúzása az öt színen forog.
  - A főoldal szakaszai halvány `-t` háttérsávokat kapnak.
  - A hírlevél és a lábléc erős színt kap.
  - Címkék, chipek és másodlagos gombok színesek.
  - A listák és a termékoldal világos marad.
  - Kontraszt legalább 4,5:1, új szín nincs. A `DESIGN.md` szín részét frissítjük.
- **Rendelés (felhasználó: 3. opció).** A `KB_ORDER_ENDPOINT` egy helyen beállítható. Ha nincs megadva, a rendelés e-mailben megy, de a látható szövegekben nincs levelezőprogramra utalás.
  - Köszönőoldal: „Köszönjük, megkaptuk a rendelésed…”, alatta egy kis sor a telefonszámmal és az e-mail-címmel.
  - A tanácsadás és a kapcsolat űrlap ugyanígy működik.
- **Fizetés (felhasználó: 1. opció).** Csak az utánvét és az áruházi fizetés marad.
  - A SimplePay és a MilPay kikerül a pénztárból, a MilPay-sávból, a lábléc logói közül és a szállítási szövegekből.
  - Az Árukereső logó marad.
- **Szövegek.** Nem marad adatdátum, sem demó- vagy fejlesztői szöveg. A „Debreceni üzlet bemutató” és a „Termék tesztek” marad, mert valódi kangaboo.hu oldalnevek.
- **Keresés.** Szinonima: `body` → `kombidressz`. Mind a 8 gyorskereső szó találatot ad.
- **Ikonok.**
  - Nem jönnek vissza.
  - A keresőjavaslatban a kategória mellett a legnépszerűbb termék fotója áll (a builder döntése).
  - Törlendő szabályok: `.block .bi`, `.cat-hero .hero-tile`, `.mi .icon`, `.ph-art`.

## Ellenőrzés
- Oldalak: főoldal, egy kategória, egy termékoldal, a kosár és a pénztár.
- Méretek: asztali és 375 px.
- Ne legyen vízszintes görgetés és konzolhiba.
