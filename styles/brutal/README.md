# Brutal

Hard edges, thick ink borders, and offset shadows, stacked in a plain grid.

## Rules

- **Ink frames everything.** Blocks, controls, and swatches get a `--border-width` border in `--text`.
- **Hard shadows.** Blocks cast a solid `--text` shadow offset down and right, twice the border width. No blur.
- **Plain grid.** One column on phones, two from 760px. The feature block and wide blocks span the full width.
- **Loud labels.** Block titles are uppercase with open tracking; the page title is uppercase above a ruled line.
- **Square by default.** `--radius-container` and `--radius-control` both start at 0.

## Knobs

| Knob | Default |
|---|---|
| `--radius-container` | 0px |
| `--radius-control` | 0px |
| `--border-width` | 3px |
| `--gap` | 20px |
| `--pad` | 20px |
