# Designs

Design directions I like. Each folder is the direction only: the rules and the token values. How to build it is up to each app.

Live at [design.monosodiums.com](https://design.monosodiums.com): an interactive demo of every design for people, and [`/llms.txt`](https://design.monosodiums.com/llms.txt) with every direction and token file for agents.

| Design | Look |
|---|---|
| [monotone-bento](monotone-bento/) | Monochrome bento tiles: shades of white in light mode, charcoal in dark mode, no accent hue |

## Adding a design

Each folder holds:

- `README.md`: the direction, so the look survives any stack
- `tokens.css`: colors and sizes
- `demo.astro`: one example build with generic content
- `scripts/check_contrast.py`: optional; CI runs it when present

A folder with all three shows up on the site on its own, for people and for agents.

## Site

The site in `site/` is built with [Astro](https://astro.build) and served as static files from Cloudflare Workers. Every push to `main` deploys once the checks pass. To work on it:

```sh
cd site
npm install
npm run dev      # local preview
npx wrangler deploy   # deploy by hand
```
