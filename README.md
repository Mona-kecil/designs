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
- `demo/`: one example build with generic content
- `scripts/check_contrast.py`: optional; CI runs it when present

A folder with `README.md` and `demo/index.html` shows up on the site on its own.

## Deploy

Every push to `main` deploys once the contrast checks pass. To deploy by hand:

```sh
npx wrangler deploy
```

This runs `scripts/build_site.py`, which builds `dist/` from every design folder and `site/index.html`.
