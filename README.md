# Keep + Kind home page, version 2

A second home page design for [keepandkind.com](https://www.keepandkind.com/). It takes layout and pacing ideas from
victoriabeckham.com (edge-to-edge photography, few words, one idea per screen) and keeps Keep + Kind's own logo,
Montserrat type, colours, products and photos. Nothing from the reference site is used in the page.

## View it

Open `index.html` in a browser, or run `npx serve` in this folder. There is no build step and there are no dependencies.

## Sections and how they map to Shopify Dawn

| Section | Motion | In Dawn |
|---|---|---|
| Announcement bar | Messages roll over every 4.5s, with a pause button | `announcement-bar` (built in) |
| Header | The large hero wordmark shrinks into the header logo on scroll | `header`, small edit |
| Three-photo hero | Photos open upwards one after another; the hovered photo widens | New section, 3 image blocks |
| This season's favourites | Drag, arrows or swipe; second photo wipes in on hover | `featured-collection` with a new card style |
| As seen in | None | `multicolumn` or a small new section |
| Bags, woolly things, home comforts | Panels slide over each other and their coloured tabs stack up | New section, 1 block per category |
| Gifts with character | The brand plus becomes a star, then grows to fill the screen | New section, 1 image |
| Small gifts, big smiles | Budget filter; the product picture changes with the row | New section, collection + product metafields |
| Stories (1 of 5) | Slide wipe with moving photo and rolling counter | New section, 1 block per story |
| Service points | None | `multicolumn` (built in) |
| Newsletter and footer | The wordmark rises letter by letter | `footer`, small edit |
| Bag drawer | Slides in, with a free-shipping bar to £60 | `cart-drawer` (built in) with a new bar |

This is a design prototype in HTML, CSS and JavaScript. No Liquid has been written. The bag and the newsletter form do
not connect to Shopify yet.

## Check before launch

- The Christmas delivery message must come off after Christmas.
- Confirm that the 10% first-order offer is still live.
- Prices were read from the live site on 22 December 2026.
- The green Andrea bag in the hero links to the hindbag collection, because that exact colour was not in the listing checked.
- The shop's photos are portrait and mostly about 1080px wide. Wider originals would look sharper on very large screens.

## Accessibility

Visitors who ask their device for reduced motion get a still version with the same content. All controls work by
keyboard, and the page has been checked for sideways scrolling from 320px to 1920px wide.
