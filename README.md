# Designs

Design directions I like. Each folder is the direction only: the rules and the token values. How to build it is up to each app.

Live at [design.monosodiums.com](https://design.monosodiums.com), where every demo is interactive.

| Design | Look |
|---|---|
| [monotone-bento](monotone-bento/) | Monochrome bento tiles: shades of white in light mode, charcoal in dark mode, no accent hue |

## Adding a design

Each folder holds:

- `README.md`: the direction, so the look survives any stack
- `tokens.css`: colors and sizes
- `demo/`: one example build with generic content
- `scripts/check_contrast.py`: optional; CI runs it when present

A folder with `README.md` and `demo/index.html` shows up on the site on its own.

## Deploy

```sh
npx wrangler deploy
```

This runs `scripts/build_site.py`, which builds `dist/` from every design folder and `site/index.html`.
