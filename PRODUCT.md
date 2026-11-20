# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Parents, expecting parents and gift buyers in Hungary who shop for babies and young children: clothing, maternity wear, shoes, prams, car seats, feeding, bathing, safety, nursery furniture, toys. They often shop on a phone, compare prices and sizes, and want to know which of the six stores can show the item in person.

## Product Purpose
The new website of Kangaboo Kft. (commissioned by Kangaboo, 2026-11-18). Its primary job is online shopping: search, categories, sales, product pages, cart and checkout. The six stores, the loyalty programme, the free expert advice, gift cards, the newsletter and the blog support that job.

## Positioning
A Hungarian baby and children's chain that combines a 12 925-product webshop with six large stores (480–2 500 m²) and free personal expert advice: order online, collect free in any store in 1–3 working days.

## Capabilities and Constraints
- Static HTML/CSS/JS single-page app (hash routes), hosted on GitHub Pages; product catalogue is a snapshot (data/, as of 2026-11-13) loaded on demand.
- Images load from kangaboo.hu and need `referrer: no-referrer` (hotlink protection).
- Purpose now: the company's leaders evaluate the site, so every flow must work end to end with no sign of a demo. No backend yet: checkout (8 payment methods → review → payment step → thank-you), account (#/fiokom), newsletter (#/hirlevel), gift vouchers and the contact/callback forms all complete in the browser (localStorage). An order is also POSTed to `window.KB_ORDER_ENDPOINT` and forms to `window.KB_FORM_ENDPOINT` when set. Real payment contracts, a server and the real bank account (`BANK` in app.js) come before going live.
- Search engines stay blocked (noindex) until the site moves to the real domain.

## Brand Commitments
- Logo: kangaboo.hu logo image; logo colours are binding: orange #F05A28, pink #DF3C73, sun #F5B021, lime #CDD330, blue #34B2DD, purple #4A244C.
- Hungarian, informal "te" voice, as on kangaboo.hu.

## Evidence on Hand
- Old site content: six stores (addresses, phones, hours, sizes, photos, map images), loyalty rules (2 points per 100 Ft, 5 points per 100 Ft above 300 000 Ft in store, 1 point = 1 Ft, up to 80% of price, card lapses after 2 years without purchase), free delivery above 30 000 Ft, MilPay 0% THM 4 instalments, campaign banners and promo images with end dates, three blog posts with images, gift card, footer info pages.
- No customer reviews, ratings or testimonials exist: never invent them.

## Product Principles
1. Shopping first: search and categories are always one tap away.
2. Every button does what it says, or says plainly where it leads.
3. Only real Kangaboo content and images; nothing invented.
4. Phone-first usability for parents with one free hand.

## Accessibility & Inclusion
Keyboard-operable navigation, filters, cart and checkout; text contrast at least 4.5:1; reduced motion respected.
