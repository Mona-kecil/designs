"""Check contrast of every token pair in tokens.css, for both light and dark.

    python3 scripts/check_contrast.py

Exits 1 if any pair falls below its threshold:
  text         >= 4.5:1   (WCAG 1.4.3)
  graphics     >= 3:1     (WCAG 1.4.11): data series
  separation   tiles must stand apart from the page, and nested surfaces from tiles
  border       >= 1.25:1
"""
import re
import sys
from pathlib import Path

TOKENS = Path(__file__).resolve().parent.parent / "tokens.css"

RULES = [
    *[(fg, bg, 4.5, "text") for fg in ("text", "muted") for bg in ("bg", "surface", "surface-2", "accent-soft")],
    *[(f"s{i}", "surface", 3.0, "graphic") for i in range(1, 7)],
    ("surface", "bg", 1.12, "separate"),
    ("surface-2", "surface", 1.08, "separate"),
    ("border", "surface", 1.25, "border"),
]


def luminance(hex_):
    c = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def contrast(a, b):
    hi, lo = sorted((luminance(a), luminance(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def main():
    pattern = re.compile(r"--([\w-]+):\s*light-dark\((#[0-9a-fA-F]{6}),\s*(#[0-9a-fA-F]{6})\)")
    tokens = {name: (light.lower(), dark.lower()) for name, light, dark in pattern.findall(TOKENS.read_text())}
    failures = 0
    for side, i in (("light", 0), ("dark", 1)):
        print(f"== {side}")
        for fg, bg, minimum, kind in RULES:
            if fg not in tokens or bg not in tokens:
                print(f"  MISSING  {fg} / {bg}")
                failures += 1
                continue
            ratio = contrast(tokens[fg][i], tokens[bg][i])
            ok = ratio >= minimum
            failures += not ok
            print(f"  {'ok  ' if ok else 'FAIL'} {kind:9s} {fg:12s} on {bg:12s} {ratio:6.2f} (min {minimum})")
    print("\nAll pairs pass." if not failures else f"\n{failures} pair(s) fail.")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
