# Monotone Bento

A monochrome bento design direction: shades of white in light mode, shades of charcoal in dark mode, and no accent hue. Framework-free CSS plus a small script, so it drops into Astro, React, or plain HTML.

The principles live in [DIRECTION.md](DIRECTION.md). Open `index.html` for a demo.

## Files

| File | What it holds |
|---|---|
| `tokens.css` | Every color as `light-dark()`, plus radius, spacing, fonts |
| `bento.css` | Page base, bento grid, tiles, headline and stat tiles, segmented control, disclosure, density toggle |
| `theme.js` | Theme (system/light/dark) and density (simple/advanced), saved in `localStorage` |
| `tailwind.css` | The tokens as Tailwind v4 utilities |
| `scripts/check_contrast.py` | Checks every token pair in both themes and exits 1 on a failure |

## Use

### Tailwind v4

```css
@import 'tailwindcss';
@import './design/tokens.css';
@import './design/tailwind.css';
```

Every token becomes a utility: `bg-bg`, `bg-surface`, `bg-surface-2`, `text-text`, `text-muted`, `border-border`, `border-tile-border`, `bg-accent-soft`, `stroke-s1`…`stroke-s6`, `rounded-tile`, `p-tile`, `gap-bento`. Skip `dark:` variants; the tokens switch on their own. Add `bento.css` too if you want the ready-made grid and tile classes below.

### Plain HTML, Svelte, Astro, React

```html
<link rel="stylesheet" href="tokens.css" />
<link rel="stylesheet" href="bento.css" />
<script src="theme.js"></script>

<main class="page">
  <div class="bento">
    <article class="tile tile--span-2 tile--tall tile--headline">
      <p class="headline">Ready to ship. Builds are 18% faster.</p>
    </article>
    <article class="tile tile--stat">
      <p class="stat-label">Build time</p>
      <p class="stat-value">3:12</p>
      <p class="stat-sub">min · was 3:54</p>
    </article>
  </div>
</main>
```

### Tiles

| Class | Effect |
|---|---|
| `tile` | Base tile |
| `tile--span-2` | Half width on desktop, full on phones |
| `tile--span-4` | Always full width |
| `tile--tall` | Two rows on desktop |
| `tile--grow` | Full width in advanced density |
| `tile--headline` | One large statement, bottom-aligned, on `--surface-2` |
| `tile--stat` | `stat-label`, `stat-value`, `stat-sub` |

### Theme and density

Give buttons `data-set-theme="system|light|dark"` or `data-set-view="simple|advanced"` inside a `.segmented` group; `theme.js` keeps `aria-pressed` in sync. Elements with class `simple` show only in simple density, `advanced` only in advanced.

### Data colors

Use `--grid` and `--axis` for chart scaffolding and `--s1`…`--s6` for ordered series, faint to strong. Spread fewer series evenly across the ramp; a single series uses `--s6`.

## Changing tokens

Edit `tokens.css`, then run:

```sh
python3 scripts/check_contrast.py
```
