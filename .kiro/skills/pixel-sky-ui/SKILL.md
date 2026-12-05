---
name: pixel-sky-ui
description: Visual style for the Take Ownership web shop. Bright, airy pixel-art touches with drifting clouds and a small Kiro ghost, built on top of docs/BRAND.md. Use when building or restyling any frontend page, component, empty state, loading state or icon in frontend/.
---

# Pixel Sky UI

A light, cheerful look: a pale sky page, pixel clouds, crisp pixel details, and one small Kiro ghost as a signature. The pixel style decorates the brand. It never replaces it.

## Order of authority

1. `docs/BRAND.md` wins on colors, fonts, surfaces, tone and the "Avoid" list.
2. This skill adds decoration inside those limits.
3. If a pixel idea conflicts with BRAND.md, drop the idea.

## What stays from BRAND.md

- Fonts: Instrument Sans (headings, body), Instrument Serif (tagline), JetBrains Mono (numbers, codes). No pixel font.
- Palette only: Sea Green `#06D6A0`, Marigold `#FFC145`, Coral `#F78C6B`, Cerulean `#118AB2`, Raspberry `#EF476F`, Midnight `#073B4C`, Sea Mist `#CDD8DB`.
- Page background `#F0F4F5`, white panels, rounded, no outline. Light mode only.
- No border on one edge of a panel, no single line at the top of the page.
- Flat fills. No gradients. The sky is the flat page color with white clouds on it.
- Tone: plain, short labels, no exclamation marks. Money always has its currency.

## Where the pixel look goes

Pixel art lives in decoration and small controls, not in panels or text.

| Place | Treatment |
|---|---|
| Page background | A few white pixel clouds, placed behind content, low in number (3 to 5 per page) |
| Header | Small ghost beside the shop name. A 10x10 pixel icon beside each nav link (shop, search, box, cart). Cart count stays plain text |
| Battery bar | 10 square segments, filled by `Math.round(battery / 10)`. The number stays next to it |
| Grade badge | Brand colors with the right text color. Optional pixel-notched corners (see below) |
| Empty cart, no results, 404 | Ghost sitting on a cloud, one short line of text |
| Order confirmation | Ghost with a few small pixel stars, order code in JetBrains Mono |
| Loading | Cloud that bobs in steps |
| Home hero | Flat Sea Green panel with the tagline, one pixel icon chip per category, two clouds and the ghost |
| Product cards | A pixel category icon (laptop, phone, tablet, accessory) before the name, in Cerulean |
| Buttons | Rounded as usual. On hover, a 2px upward shift in one step, no glow |

Panels, cards, tables and inputs keep rounded corners with no outline. Do not make them stepped or pixel-bordered.

## Rendering rules

- Draw pixel art as inline SVG with `shape-rendering="crispEdges"`, one `<rect>` per run of pixels. No image files, so it works offline.
- Put each piece in its own short file in `frontend/src/components/pixel/`: `PixelCloud.tsx`, `KiroGhost.tsx`, `PixelStars.tsx`, `PixelBattery.tsx`.
- Add `aria-hidden="true"` to decorative SVGs. Add `role="img"` and a label only when the picture carries meaning.
- `image-rendering: pixelated` is for pixel art only. Never apply it to product photos from `seed/images/`.
- Scale pixel art by whole numbers so edges stay sharp. One art pixel is 4 screen pixels on pages, 2 on small icons.

## Pixel icons

User preference: pixel icons everywhere an icon fits, bright palette colors, clouds and the Kiro ghost on every main page.

- One component, `frontend/src/components/pixel/PixelIcon.tsx`. Icons are 10x10 string grids (`#` main color, `+` accent, `.` empty), drawn as SVG rects.
- Names: laptop, phone, tablet, accessory, cart, search, box, star, heart. Add new ones as new grids, never as image files.
- Main color Midnight or Cerulean, accent Marigold. Sizes 18 to 20 px so each art pixel stays whole.
- No emoji and no icon font.

## Cloud

White, `viewBox="0 0 22 7"`. Scale with `width`.

```tsx
export function PixelCloud({ width = 132 }: { width?: number }) {
  return (
    <svg viewBox="0 0 22 7" width={width} fill="#fff" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="6" y="0" width="4" height="1" />
      <rect x="13" y="0" width="4" height="1" />
      <rect x="5" y="1" width="6" height="1" />
      <rect x="12" y="1" width="6" height="1" />
      <rect x="2" y="2" width="18" height="1" />
      <rect x="1" y="3" width="20" height="1" />
      <rect x="0" y="4" width="22" height="1" />
      <rect x="1" y="5" width="20" height="1" />
      <rect x="3" y="6" width="16" height="1" />
    </svg>
  );
}
```

On the `#F0F4F5` page a white cloud is soft. A faint Sea Mist `#CDD8DB` underside row can give it depth. Keep it to one extra row.

## Kiro ghost

The signature. A small original pixel ghost, in the spirit of Kiro's mascot. It is not a copy of the official logo.

- Body: Kiro violet `#9046FF` (approximate). This is the only color outside the brand palette, and it is allowed only on the ghost.
- Eyes: white, two pixels tall.
- At most one ghost per page. It is a signature, not wallpaper.
- Size: 11 by 10 art pixels.

```tsx
export function KiroGhost({ size = 44 }: { size?: number }) {
  return (
    <svg viewBox="0 0 11 10" width={size} shapeRendering="crispEdges" aria-hidden="true">
      <g fill="#9046FF">
        <rect x="3" y="0" width="5" height="1" />
        <rect x="2" y="1" width="7" height="1" />
        <rect x="1" y="2" width="9" height="7" />
        <rect x="1" y="9" width="2" height="1" />
        <rect x="4" y="9" width="3" height="1" />
        <rect x="8" y="9" width="2" height="1" />
      </g>
      <g fill="#fff">
        <rect x="3" y="3" width="1" height="2" />
        <rect x="7" y="3" width="1" height="2" />
      </g>
    </svg>
  );
}
```

Put "Made with Kiro" in the footer in small Midnight text, with no extra decoration.

## Pixel-notched corners (small elements only)

For grade badges or tags, a notch can replace the round corner:

```css
.pixel-notch {
  clip-path: polygon(
    0 4px, 4px 4px, 4px 0,
    calc(100% - 4px) 0, calc(100% - 4px) 4px, 100% 4px,
    100% calc(100% - 4px), calc(100% - 4px) calc(100% - 4px), calc(100% - 4px) 100%,
    4px 100%, 4px calc(100% - 4px), 0 calc(100% - 4px)
  );
}
```

Use it only on elements under about 40px tall. Everything else stays rounded.

## Battery bar

```tsx
export function PixelBattery({ value }: { value: number }) {
  const filled = Math.round(value / 10);
  return (
    <span className="pixel-battery" role="img" aria-label={`Battery ${value} percent`}>
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} className={i < filled ? "on" : ""} />
      ))}
      <b>{value}%</b>
    </span>
  );
}
```

Segments are 8px squares with a 2px gap. Filled uses Sea Green at 70 or more, Marigold at 30 to 69, Raspberry below 30. Empty segments are Sea Mist `#CDD8DB`. The percentage uses JetBrains Mono. The number must always show.

## Motion

- Clouds drift sideways slowly with `animation-timing-function: steps(12)`, 60 to 120 seconds per loop. The ghost bobs 4px with `steps(2)`, 2.4 seconds.
- Wrap all motion in `@media (prefers-reduced-motion: no-preference)`. With reduced motion, everything is still.
- Animate `transform` only. Pause nothing the user needs, and never animate text.

## Contrast

- Text on Sea Green, Marigold, Coral: Midnight. Text on Cerulean, Raspberry: white.
- Sea Green and Marigold are too bright for small text on light backgrounds. Darken them for text.
- Clouds and stars are decoration. Never place text on a cloud unless contrast against the cloud is at least 4.5 to 1.

## Checklist before saying a page is done

- [ ] Fonts are Instrument Sans, Instrument Serif and JetBrains Mono only.
- [ ] Colors come from the palette. The only extra color is the ghost violet.
- [ ] No gradients, no one-edge borders, no outlines on panels.
- [ ] 3 to 5 clouds at most, one ghost at most.
- [ ] Product photos are crisp, with no pixelated rendering.
- [ ] Battery shows a number, not only the bar.
- [ ] Motion is disabled under `prefers-reduced-motion`.
- [ ] Works with no network. The only external resource is Google Fonts.
- [ ] Browser console shows no errors.


## Smooth motion (user preference)

- Cards lift 4px and photos zoom 4 percent on hover, with a 0.18 to 0.4 second ease-out. Pages and cards rise in over 0.3 seconds.
- Keep previous results on screen while a filter reloads (no blank flash). Use pixel-shaped skeleton cards for first load.
- All of it sits inside prefers-reduced-motion: no-preference.
- Buttons and chips: white on page-colored rows so they stay visible.
