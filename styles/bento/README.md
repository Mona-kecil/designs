# Bento

Content in rounded tiles of different sizes on a grid, like compartments in a bento box.

## Rules

- **Tiles on a grid.** 4 columns on desktop, 2 on phones. Wide content spans 2 columns; a feature tile spans 2×2.
- **Title top-left.** A tile opens with a short title in its top-left corner; the content follows below.
- **Width follows content.** Content that needs room spans more columns; small content shares a row.
- **Neighbors are even.** Tiles in the same row end at the same height. Size the content to match instead of leaving a hole.
- **Flat.** No shadows or gradients. Tiles separate from the page by `--surface` on `--bg`, plus `--outline` where the color theme sets one.
- **Soft corners, pill controls.** Tiles use `--radius-container`; buttons, inputs, and segmented controls use `--radius-control`, which defaults to a full pill.

## Knobs

| Knob | Default |
|---|---|
| `--radius-container` | 24px |
| `--radius-control` | 20px (pill) |
| `--border-width` | 1px |
| `--gap` | 12px |
| `--pad` | 24px |
