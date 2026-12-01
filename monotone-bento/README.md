# Monotone Bento

Monochrome tiles on a grid. Light mode is shades of white, dark mode is shades of charcoal, and nothing has a hue.

Values live in [`tokens.css`](tokens.css). [`demo/`](demo/) shows one way to build it.

## Color

- **No hue.** Not for links, focus, selection, or state. Difference comes from ink strength and surface steps.
- **Light is white on white.** The page is a pale gray (`#ececec`); tiles are white; insets step back to `#f4f4f4`.
- **Dark is charcoal, never black.** Pure black flattens the surfaces into one. Dark steps `#141416 → #242427 → #2f2f33`, and tiles get a thin border in dark mode only.
- **Two inks.** `--text` for what matters, `--muted` for everything that supports it. Emphasis is stronger ink, heavier weight, or larger size.
- **Readable before beautiful.** Both inks pass 4.5:1 on every surface, and tiles stand apart from the page in both themes. `scripts/check_contrast.py` enforces this; a palette that fails it is wrong.
- **Theme follows the system**, with a system / light / dark switch that remembers the choice.

## Layout

- **Bento.** Content lives in tiles of different sizes on a 4-column grid (2 on phones), `0.75rem` apart, with `1.5rem` radius and padding (tighter on phones).
- **Title top-left.** A tile opens with a short bold title in its top-left corner; the content follows below.
- **Width follows content.** Content that needs room spans more columns; small content shares a row.
- **Neighbors are even.** Tiles in the same row end at the same height. Size the content to match instead of leaving a hole.
- **Flat.** No shadows or gradients. Surfaces separate by step, and in dark mode by border.

## Type

- **System fonts.** The platform sans for everything, the platform mono for code.
- **Tight, bold headings; plain body.** Headings are heavy with slightly negative tracking. Body text stays regular at a comfortable line height.

## Controls

- **Pills.** Buttons, inputs, and segmented controls are fully rounded.
- **Primary is solid ink.** A primary button fills with `--text` and labels in `--surface`. Secondary buttons sit on `--surface-2`.
- **Selected lifts.** In a segmented control, the selected option moves onto `--surface` with full ink; the rest stay `--muted`.
- **Focus is ink.** A 2px `--text` outline, offset from the control.

## Words

- **No explainer text.** If a label needs another sentence to make sense, rewrite the label.
