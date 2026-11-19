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
- Display: Baloo 2, 700/800: rounded and heavy like the Kangaboo wordmark. Headings only.
- Text: Figtree 400/500/600/700.
- Scale: 14, 16, 18, 22, 28, 36, 48, 64. Body 16/1.6. Sentence case and no tracked capitals or eyebrows.

## Shape and depth
- Radius: 8 (inputs, chips), 14 (cards, photos), 24 (blocks and panels), pill for buttons.
- Shadow only on lifted things (menus, toast, hover lift): 0 10px 30px rgb(74 36 76 / .12).

## Signature
The category wall on the home page: ten solid colour blocks in a mosaic (the two largest categories take double tiles), big white line icons, product counts. This is the one loud element; every other section is quiet.

## Motion
The hero enters once on load. Hover: linked cards lift 2px, photos zoom 1.03 inside their frame, buttons darken and press, links draw their underline. No timed carousels, no scroll reveals. Everything rests under reduced motion.
