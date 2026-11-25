# Design

World: **"Toy blocks"**: a bright shop interface built from the logo's five colours as solid toy-block colours. The colours carry meaning: each main category keeps its own colour everywhere. Colour runs through the frame (a rainbow stripe, the navigation, the footer) and through the home page sections. Product lists and product pages stay white so the photographs lead.

## Colour
- Ground #FFFFFF, soft surface #F7F4F8, hairline #E9E2EA.
- Ink #4A244C (logo purple) for text, the top bar and the footer; secondary text #6B5470.
- **Rainbow stripe** (`--rainbow`): orange, pink, sun, lime and blue in equal fifths, in the logo order. It runs 4px under the header and 6px on top of the footer.
- **Navigation:** the hover and active underlines cycle through the five colours, menu item by item. "Akciók" stays pink.
- **Home sections** alternate white with pale logo tints (`.band` with `--pink-t`, `--blue-t` or `--lime-t`). Inside a band, `--muted` maps to `--ink-2` and link hover uses `--sale`, because grey and orange small text falls below 4.5:1 on the tints.
- Strong colour panels: the newsletter card is `--sale` with white text; the footer is ink.
- Action: #D14412 for buttons (a white label passes 4.5:1) and for outline buttons and chip hover borders. The raw logo orange #F05A28 is used only as a fill with no text on it.
- Tags: sale `--sale`, new `--info`, both with white text.
- Product lists, the product page, the cart and checkout keep a white ground.
- Category colours cycle orange, pink, sun, lime, blue (the logo order).

## Type
- One family: **Outfit** (variable 300–600), stored locally in `assets/fonts/`. Headings 400–500, body 300–400, buttons and prices 500–600.
- Small uppercase eyebrows (pink, tracked) above home-page section titles, as in the approved home mock-up (`docs/latvanyterv/fooldal-banner.html`).

## Shape and depth
- Radius: 8 (inputs, chips), 14 (cards, photos), 24 (blocks and panels), pill for buttons.
- Shadow only on lifted things (menus, toast, hover lift): 0 10px 30px rgb(74 36 76 / .12).

## Signature
The home page follows the approved mock-up: a full-width campaign banner carousel, "A hét akciói" spotlight with a live countdown, and the "Most kedvezőbb áron" strip of sale cards on pale logo-tint image fields. Campaigns come from data (`CAMPAIGNS`, `BANNERS` in app.js) and disappear when they expire; with no running campaign the page starts at the featured brands.

## Motion
The banner slides every 3 s (0.6 s), the weekly spotlight changes every 4 s; both pause on hover and in a background tab. Hover: photos zoom 1.04, buttons darken. No scroll reveals. Under reduced motion nothing slides.
