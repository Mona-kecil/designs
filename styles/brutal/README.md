# Brutal

Hard edges, thick ink borders, and offset shadows, stacked in a plain grid.

## Rules

- **Ink frames everything.** Blocks, controls, and swatches get a `--border-width` border in `--text`.
- **Hard shadows.** Blocks cast a solid `--text` shadow offset down and right, twice the border width. No blur.
- **Plain grid.** One column on phones, two from 760px. The feature block and wide blocks span the full width.
- **Loud labels.** Block titles are uppercase with open tracking; the page title is uppercase above a ruled line.
- **Square by default.** `--radius` starts at 0 and controls follow it.

## Knobs

| Knob | Default |
|---|---|
| `--radius` | 0px |
| `--gap` | 20px |
| `--pad` | 20px |
| `--border-width` | 3px |
