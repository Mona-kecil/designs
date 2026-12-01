# Monotone Bento

Quiet monochrome tiles that lead with the answer and keep every number one click away.

Values live in [`tokens.css`](tokens.css). [`demo/`](demo/) shows one way to build it.

## Color

- **Monotone.** Light mode is shades of white, dark mode is shades of charcoal. No hue anywhere.
- **Charcoal, not black.** Pure black flattens dark mode: surfaces become indistinguishable. Dark surfaces step `#141416 → #242427 → #2f2f33`, and tiles get a thin border in dark mode only.
- **Emphasis is ink, not color.** The thing that matters gets the strongest ink (`--text`), heavier weight, or larger size. Everything else steps back to `--muted`.
- **Contrast has floors, and a script enforces them.** Text 4.5:1, data marks 3:1, tile against page 1.12:1. A palette that looks good but fails `scripts/check_contrast.py` is wrong.
- **Theme follows the system** by default, with a system / light / dark switch that remembers the choice.

## Layout

- **Bento.** Tiles of different sizes on a 4-column grid (2 on phones), `0.75rem` gaps, `1.5rem` radius and padding (a little tighter on phones).
- **Headline first.** The top-left tile spans 2×2 and states the conclusion in one large, bold sentence, set on `--surface-2` and anchored to the bottom. Stat tiles beside it carry the numbers behind it.
- **Stat tiles** stack a muted label, one big tabular number, and a muted line of supporting figures.
- **Width follows density.** Dense content (small multiples, wide tables) gets a full-width tile; a chart with one panel can share a row.
- **Neighbors are even.** Tiles in the same row end at the same height. Size the content to match instead of leaving a hole.
- **Controls are pills.** Segmented controls sit on `--surface-2`; the pressed option lifts onto `--surface` with full ink.

## Words

- **No explainer text.** If a label needs another sentence to make sense, rewrite the label. Subtitles state units or scope, never instructions.
- **Plain labels over jargon** when both are exact (e.g. "No limit" instead of `None`).

## Data

- **Summary first, every result on demand.** A Simple / Advanced switch: Simple shows the answer and the shape of the data; Advanced shows every result, every table, and the code. Nothing is hidden, only folded.
- **One measure, one axis direction.** If a metric is vertical in one chart, it is vertical in all of them.
- **Gray ramp only for ordered data.** `--s1` (faint) to `--s6` (strong) maps low to high; fewer series spread evenly across it, and a single series uses `--s6`. Unordered categories get one ink plus direct labels.
- **Scaffolding recedes.** Gridlines use `--grid`, axes `--axis`; both sit below every data mark.
- **Mark the best, don't color it.** Ring the point, bold the row, use `--accent-soft` behind it.
- **Scales are honest.** Panels that are compared share one y-scale, and the range is wide enough that noise looks like noise.
