"""Check every component against contract.json, and every color theme for contrast.

    python3 scripts/check.py

Exits 1 on a failure (a hard break), and each one says what to fix:
  colors/<name>/tokens.css   defines every color role as light-dark(light, dark) and passes the contrast floors;
                             any number of palette shades may sit beside the roles
  fonts/<name>/tokens.css    defines every font role as a literal value, plus the type knobs
  styles/<name>/tokens.css   defines every shape and spacing knob, inside its range
  styles/<name>/style.css    uses no literal colors or font names, only the contract's tokens
  presets/<name>.json        names a style, color, font, and font roles that exist

Design judgment only warns, never fails:
  site/src/{templates,pages}/*.astro  no explainer line under a heading, no label beside one, no · separators
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTRACT = json.loads((ROOT / "contract.json").read_text())

# (foreground, background, minimum ratio, why)
CONTRAST = [
    *[(fg, bg, 4.5, "text") for fg in ("--text", "--muted") for bg in ("--bg", "--surface", "--surface-2")],
    ("--on-accent", "--accent", 4.5, "label on a primary button"),
    ("--accent", "--surface", 3.0, "primary button against a tile"),
    ("--surface", "--bg", 1.12, "tiles stand apart from the page"),
    ("--surface-2", "--surface", 1.08, "insets stand apart from tiles"),
    ("--border", "--surface", 1.25, "borders show on tiles"),
]

failures = []
warnings = []


def fail(path, message):
    failures.append(f"{path.relative_to(ROOT)}: {message}")


def warn(path, message):
    warnings.append(f"{path.relative_to(ROOT)}: {message}")


def declarations(path):
    return dict(re.findall(r"(--[\w-]+):\s*([^;]+);", path.read_text()))


def luminance(hex_):
    c = [int(hex_[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def ratio(a, b):
    hi, lo = sorted((luminance(a), luminance(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def require(path, names):
    found = declarations(path)
    for name in names:
        if name not in found:
            fail(path, f"missing {name}; every {path.parent.parent.name[:-1]} defines {', '.join(names)}")
    return found


def check_color(path):
    found = require(path, CONTRACT["color"])

    def resolve(value):
        value = value.strip()
        ref = re.fullmatch(r"var\((--[\w-]+)\)", value)
        return resolve(found.get(ref.group(1), "")) if ref else value.lower()

    sides = {}
    for name in CONTRACT["color"]:
        m = re.fullmatch(r"light-dark\(([^,]+),\s*([^)]+\)?)\)", found.get(name, "").strip())
        pair = m and (resolve(m.group(1)), resolve(m.group(2)))
        if not pair or not all(re.fullmatch(r"#[0-9a-f]{6}|transparent", v) for v in pair):
            if name in found:
                fail(path, f"{name} must be light-dark(light, dark), each a #rrggbb, transparent, or var() of a palette shade")
            continue
        sides[name] = pair
    for fg, bg, minimum, why in CONTRAST:
        for i, side in enumerate(("light", "dark")):
            if fg not in sides or bg not in sides or "transparent" in (sides[fg][i], sides[bg][i]):
                continue
            r = ratio(sides[fg][i], sides[bg][i])
            if r < minimum:
                fail(path, f"{side}: {fg} on {bg} is {r:.2f}:1, needs {minimum}:1 ({why})")


def knobs_of(owner):
    return {name: spec for name, spec in CONTRACT["knobs"].items() if spec["owner"] == owner}


def check_knobs(path, found, owner):
    for name, spec in knobs_of(owner).items():
        m = re.fullmatch(rf"(\d+(?:\.\d+)?){spec['unit']}", found.get(name, "").strip())
        if name in found and not (m and spec["min"] <= float(m.group(1)) <= spec["max"]):
            fail(path, f"{name} must be a number{' in ' + spec['unit'] if spec['unit'] else ''} between {spec['min']} and {spec['max']}")


def check_font(path):
    found = require(path, CONTRACT["font"] + list(knobs_of("font")))
    for name in CONTRACT["font"]:
        if "var(" in found.get(name, ""):
            fail(path, f"{name} must be a literal value, not var(), so it can be swapped into another pairing")
    check_knobs(path, found, "font")


def check_style(folder):
    found = require(folder / "tokens.css", list(knobs_of("style")))
    check_knobs(folder / "tokens.css", found, "style")
    css = folder / "style.css"
    if not css.is_file():
        fail(folder, "missing style.css")
        return
    text = re.sub(r"/\*.*?\*/", "", css.read_text(), flags=re.S)
    for literal in re.findall(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(", text):
        fail(css, f"literal color {literal}; use a color token so every theme fits")
    for value in re.findall(r"font-family:\s*([^;]+);", text):
        if not value.strip().startswith("var("):
            fail(css, f"font-family: {value.strip()}; use --font-heading, --font-body, --font-ui, or --font-mono")


# Patterns that usually mean slop. They only warn: a question and its answer, say, is fine.
JUDGMENT = [
    (
        re.compile(r"</h[1-3]>\s*<(?:p|span) class=\"[^\"]*\b(?:muted|lede)\b"),
        "muted line under a heading; if it explains the heading, cut it or rewrite the heading",
    ),
    (
        re.compile(r"[·•]| \| (?=[^|\n]*<)"),
        "separator character between items; separate them with layout and spacing instead",
    ),
    (
        re.compile(r"</h[1-3]>\s*(?:<div[^>]*>\s*)?(?:\{[^<]*)?<span class=\"badge"),
        "badge beside a heading; if it's a label (Popular, New, Step 2 of 4), cut it",
    ),
]


def check_templates():
    site = ROOT / "site" / "src"
    for template in sorted([*(site / "templates").glob("*.astro"), *(site / "pages").glob("*.astro")]):
        text = template.read_text()
        for pattern, message in JUDGMENT:
            for m in pattern.finditer(text):
                warn(template, f"line {text.count(chr(10), 0, m.start()) + 1}: {message}")


def main():
    names = {}
    for kind in ("styles", "colors", "fonts"):
        names[kind] = sorted(p.name for p in (ROOT / kind).iterdir() if p.is_dir())
        for name in names[kind]:
            folder = ROOT / kind / name
            for required in ("README.md", "tokens.css"):
                if not (folder / required).is_file():
                    fail(folder, f"missing {required}")
            if not (folder / "tokens.css").is_file():
                continue
            if kind == "colors":
                check_color(folder / "tokens.css")
            elif kind == "fonts":
                check_font(folder / "tokens.css")
            else:
                check_style(folder)
    for preset in sorted((ROOT / "presets").glob("*.json")):
        data = json.loads(preset.read_text())
        for key, kind in (("style", "styles"), ("color", "colors"), ("font", "fonts")):
            if data.get(key) not in names[kind]:
                fail(preset, f"{key} must be one of {', '.join(names[kind])}")
        for knob in data.get("knobs", {}):
            if knob not in CONTRACT["knobs"]:
                fail(preset, f"unknown knob {knob}; knobs are {', '.join(CONTRACT['knobs'])}")
        for role, font in data.get("roles", {}).items():
            if role not in CONTRACT["fontRoles"]:
                fail(preset, f"unknown font role {role}; roles are {', '.join(CONTRACT['fontRoles'])}")
            elif font not in names["fonts"]:
                fail(preset, f"roles.{role} must be one of {', '.join(names['fonts'])}")

    check_templates()

    counts = ", ".join(f"{len(v)} {k}" for k, v in names.items())
    if warnings:
        print("\n".join(f"warn  {w}" for w in warnings) + "\n")
    if failures:
        print("\n".join(failures))
        print(f"\n{len(failures)} problem(s) across {counts}.")
        sys.exit(1)
    print(f"All checks pass: {counts}, {len(list((ROOT / 'presets').glob('*.json')))} presets.")


if __name__ == "__main__":
    main()
