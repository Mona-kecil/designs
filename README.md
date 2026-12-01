# Designs

Design directions I like, each in its own folder with tokens, layout CSS, a demo page, and the rules behind it.

| Design | Look |
|---|---|
| [monotone-bento](monotone-bento/) | Monochrome bento tiles: shades of white in light mode, charcoal in dark mode, no accent hue |

## Adding a design

Each folder holds:

- `DIRECTION.md`: the principles, so the look survives a rewrite
- `tokens.css`: colors and sizes
- `index.html`: a demo with generic content
- `scripts/check_contrast.py`: optional; CI runs it when present
