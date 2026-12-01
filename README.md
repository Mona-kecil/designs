# Designs

Design directions I like. Each folder is the direction only: the rules and the token values. How to build it is up to each app.

| Design | Look |
|---|---|
| [monotone-bento](monotone-bento/) | Monochrome bento tiles: shades of white in light mode, charcoal in dark mode, no accent hue |

## Adding a design

Each folder holds:

- `README.md`: the direction, so the look survives any stack
- `tokens.css`: colors and sizes
- `demo/`: one example build with generic content
- `scripts/check_contrast.py`: optional; CI runs it when present
