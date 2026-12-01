# Designs

Design directions I like. Each folder is self-contained: open it, copy it into a project, done.

| Design | Look |
|---|---|
| [monotone-bento](monotone-bento/) | Monochrome bento tiles: shades of white in light mode, charcoal in dark mode, no accent hue |

## Adopt

From the project's root, copy a design into `design/`:

```sh
d=monotone-bento
mkdir -p design && for f in $(gh api "repos/Mona-kecil/designs/contents/$d" --jq '.[] | select(.type=="file") | .name'); do
  gh api "repos/Mona-kecil/designs/contents/$d/$f" -H 'Accept: application/vnd.github.raw' > "design/$f"
done
```

Then follow that design's README to wire it in, and read its `DIRECTION.md` before you build any screen.

## Adding a design

Each folder holds:

- `DIRECTION.md`: the rules, so the look survives a rewrite
- `tokens.css`: colors and sizes as CSS custom properties
- `README.md`: how to wire it into plain HTML and Tailwind
- `index.html`: a demo with generic content
- `scripts/check_contrast.py`: optional; CI runs it when present
