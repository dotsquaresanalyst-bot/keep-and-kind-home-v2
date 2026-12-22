# Keep + Kind home page, version 2

A second home page design for [keepandkind.com](https://www.keepandkind.com/). The layout, section order, proportions and
mega menu follow victoriabeckham.com. The logo, Montserrat type, colours, text, products and photos are Keep + Kind's.

## View it

Open `index.html` in a browser, or run `npx serve` in this folder. There is no build step and there are no dependencies.

## Sections, in order, and how they map to Shopify Dawn

| Section | Behaviour | In Dawn |
|---|---|---|
| Announcement bar | Three messages fade every 5 seconds, with a pause button | `announcement-bar` |
| Header | Menu left, logo centred, search field and icons right; stays on screen | `header`, edited |
| Mega menu | New, Shop and Editorial open full-width panels with link columns and photo tiles; slide-in panels on phones | `header-mega-menu`, edited, with image blocks |
| Hero | Full-width photo with a short title and link | `image-banner`, edited |
| New season | Four products across; arrows, drag or swipe; second photo and quick add on hover | `featured-collection`, edited |
| Category tiles | Sale, hats + socks, bags, homeware; photos drift as you scroll | `collection-list`, edited |
| Gifts with character | Text left, large photo right; the photo opens through the brand star | `image-with-text`, edited |
| The world of Keep + Kind | Five story cards in a carousel | New section, 1 block per story |
| Footer | Four link columns, newsletter on the right | `footer`, edited |
| Bag drawer | Slides in, with a free-shipping bar to £60 | `cart-drawer`, with a new bar |

This is a design prototype in HTML, CSS and JavaScript. No Liquid has been written. The bag and the newsletter form do
not connect to Shopify yet. The search field and all menu links go to the live store.

## Check before launch

- The Christmas delivery message must come off after Christmas.
- Confirm that the 10% first-order offer is still live.
- Prices were read from the live site on 22 December 2026.
- The hero photo is the store's portrait photo with its plain backdrop widened to the sides. The person and the bag are
  not changed. A real landscape photo from the brand would be a good replacement.

## Accessibility

Visitors who ask their device for reduced motion get a still version with the same content. The menu works by mouse,
touch and keyboard (Enter opens, Escape closes).
