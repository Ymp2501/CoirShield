# Coir-Shield brand notes

These rules keep the website consistent with the deck and the video.

## Name

Always **Coir-Shield**, with the hyphen and both capitals. The product is a **puck**.

## Logo

`public/logo-mark.svg` (and inline in `src/render/svg.js`).

- A shield outline: protection.
- Three bands inside it: the three zones of the puck, getting stronger from top to bottom, in flow order.
- A drop leaving the point of the shield: filtered water coming out.

The wordmark is live text, "Coir-Shield" in Syne 800, set to the right of the mark.
Keep clear space around the lockup equal to the height of one band group. Do not recolour the mark outside the palette, stretch it, or drop the hyphen.

## Typefaces (Google Fonts)

| Role | Typeface | Why |
| --- | --- | --- |
| Headings | Syne 600 | The brand face at its calmer weight. The very wide 800 is kept for the wordmark only. |
| Everything else, including numbers | Inter 400–600 | Clear on cheap phones. Syne's old-style numerals are hard to read in data, so figures are always Inter. |
| Hindi | Mukta 500 | Used only for Hindi lines, marked `lang="hi"`. |

## Hindi

- Product line: जाँच शील्ड
- Tagline: जाँच से भरोसा: Trust you can test.

Both are set in `site.nameHi` and `site.taglineHi` in `src/content.js`, written as `{{hi|…}}` so they are marked as Hindi for screen readers.

## Colour

Paper and deep teal. The 3D puck, with its sand, char and coir, supplies the rest of the colour.

| Token | Value | Use |
| --- | --- | --- |
| Paper | `#F1EDE4` | Page background |
| Tint | `#E7E1D4` | Alternate sections |
| Ink | `#15231F` | Text |
| Deep teal | `#0B5C4E` | The one accent: buttons, links, the key figure |
| Night teal | `#0C2A24` | The "inside the puck" scene, closing bands, footer |
| Coir | `#8A5A33` | Data only (dots, cost bars) |

## The puck

`src/puck.js` draws it live in WebGL with no library. The three materials are built to true scale: a real coir fibre is hair-thin and a sand grain under a millimetre, so keep them small. Bigger pieces look like toys.

`src/atoms.js` draws the magnified view. Oxygen is red, hydrogen white and carbon dark, as in a model kit; each metal has its own colour, listed in `COLOURS`. Always caption it as a model, not to scale.

The glasses are rendered images of real glass and water, not drawings. Keep it that way.

## Logo rules

No certification-seal, government-emblem or ISI/BIS-style shapes. The mark is a plain shield outline with three bands and a drop; it carries no tick, star, ring of text or laurel.

## Source marks

▲ our measurement, ● literature, ○ design figure or estimate. They live in `src/content.js` for the team and are stripped from the site. Because visitors cannot see them, any ○ number must say so in words: "designed for", "about", "we estimate", "planned".

## Voice

- Plain, short sentences. Say what a zone does, not how it is made.
- Honest about status: "designed to", "target", "pending". Never "safe", never "certified".
- Problem framing: human drinking-water exposure in the Indo-Gangetic Plain.
- For customers: no jargon, one action per step.
