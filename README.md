# Designs

Mix-and-match design directions. Pick a **style**, a **color** theme, and a **font**, then tune the **knobs**. Every part follows one token contract, so any combination works, in any stack.

Live at [design.monosodiums.com](https://design.monosodiums.com): a mixer with a live preview for people, and [`/llms.txt`](https://design.monosodiums.com/llms.txt) with every rule and token for agents.

| Part | Options | Decides |
|---|---|---|
| [Style](styles/) | bento, brutal | Layout, shape, borders, shadows, and default knobs |
| [Color](colors/) | monotone, sand, ocean | Surfaces, ink, accent, light and dark |
| [Font](fonts/) | system, serif, mono | Families, heading weight, tracking |
| Knobs | radius, gap, pad, border width | Overrides on top of the style |

[Presets](presets/) name combinations worth keeping, like `monotone-bento`.

## Token contract

[`contract.json`](contract.json) lists the names every part agrees on.

- **Color roles:** `--bg`, `--surface`, `--surface-2`, `--border`, `--outline`, `--text`, `--muted`, `--accent`, `--on-accent`. A color theme maps each role to a shade for light and dark, and may define any number of palette shades beside them (monotone has 13).
- **Font roles:** heading (`--font-heading`, `--heading-weight`, `--heading-tracking`), body (`--font-body`), interface (`--font-ui`), and code (`--font-mono`). Values are literal, so any role can come from another font.
- **Knobs:** `--radius-container`, `--radius-control`, `--border-width`, `--gap`, `--pad` (set by the style), and `--text-base`, `--scale-ratio` (set by the font). Headings grow from the base by the ratio.

Styles use only these names, never literal colors or font families. That's what lets any color and font drop into any style.

## Every combination

- **No explainer text.** A heading, label, or button says it all. If it needs a second line to make sense, rewrite it instead of adding a tagline, subtitle, or description.
- **Readable before beautiful.** Text and muted ink pass 4.5:1 on every surface, in light and dark.

## Adding a part

| Part | Folder | Files |
|---|---|---|
| Style | `styles/<name>/` | `README.md` (rules), `tokens.css` (shape and spacing knobs), `style.css` (one example build) |
| Color | `colors/<name>/` | `README.md`, `tokens.css` (roles, plus any palette) |
| Font | `fonts/<name>/` | `README.md`, `tokens.css` (roles, plus base size and scale) |
| Preset | `presets/<name>.json` | `{ "title", "style", "color", "font", "roles"?, "knobs"? }` |

## Checks

Three layers, from cheap and certain to slow and judging. Only hard breaks block; design judgment warns.

| Layer | Runs | Blocks on | Warns on |
|---|---|---|---|
| `scripts/check.py` | Every commit, CI | Broken token contract, contrast below the floors | Explainer line under a heading, label beside a heading |
| `site/scripts/render-check.mjs` | Commits that touch the site or a part, CI | Page scrolls sideways, build fails | Hole in the grid, block with a big empty area |
| `site/scripts/design-review.mjs` | Commits that touch the site or a part, locally | Never | Anything a reviewer reading the rules and screenshots would flag |

The design review runs `claude -p` on your own login, so it never runs in CI. Skip it with `SKIP_DESIGN_REVIEW=1 git commit`. `npm install` in `site/` turns the pre-commit hook on.

A new part shows up on the site on its own.

## Site

`site/` is an [Astro](https://astro.build) site served as static files from Cloudflare Workers. Every push to `main` deploys once the checks pass.

```sh
cd site
npm install
npm run dev
```
