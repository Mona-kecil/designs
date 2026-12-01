"""Build the design directory into dist/.

    python3 scripts/build_site.py

Every folder with a README.md and demo/index.html becomes a design, published
for both kinds of reader:

  humans  /                      cards with a live preview of each demo
          /<name>/demo/          the interactive demo
  agents  /llms.txt              index: what each design is and where its files are
          /llms-full.txt         every direction and token file in one fetch
          /<name>/README.md      the direction
          /<name>/tokens.css     the values
"""
import html
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
TEMPLATE = ROOT / "site" / "index.html"
ORIGIN = "https://design.monosodiums.com"

ADOPT = """To adopt a design, read its README.md (the direction) and take the values from its tokens.css.
Build it in the app's own stack; the demo is one example, not code to copy."""


def designs():
    for folder in sorted(p for p in ROOT.iterdir() if p.is_dir()):
        if (folder / "README.md").is_file() and (folder / "demo" / "index.html").is_file():
            yield folder


def describe(readme):
    text = readme.read_text()
    title = re.search(r"^# (.+)$", text, re.M).group(1).strip()
    blocks = [b.strip() for b in text.split("\n\n")]
    summary = next(b for b in blocks if b and not b.startswith("#"))
    return title, " ".join(summary.split())


def card(name, title, summary):
    demo = f"/{name}/demo/"
    return (
        f'<a class="card" href="{demo}">'
        f'<div class="preview"><iframe src="{demo}" title="{html.escape(title)} preview" tabindex="-1" loading="lazy"></iframe></div>'
        f"<h2>{html.escape(title)}</h2><p>{html.escape(summary)}</p></a>"
    )


def main():
    shutil.rmtree(DIST, ignore_errors=True)
    DIST.mkdir()
    cards, index, full = [], [], []
    for folder in designs():
        name = folder.name
        shutil.copytree(folder, DIST / name, ignore=shutil.ignore_patterns("scripts"))
        title, summary = describe(folder / "README.md")
        cards.append(card(name, title, summary))
        index.append(
            f"- [{title}]({ORIGIN}/{name}/README.md): {summary}\n"
            f"  Tokens: {ORIGIN}/{name}/tokens.css · Demo: {ORIGIN}/{name}/demo/"
        )
        full.append(
            f"# {name}/README.md\n\n{(folder / 'README.md').read_text().strip()}\n\n"
            f"# {name}/tokens.css\n\n```css\n{(folder / 'tokens.css').read_text().strip()}\n```"
        )
        print(f"  {name}: {title}")

    (DIST / "index.html").write_text(TEMPLATE.read_text().replace("<!-- cards -->", "\n".join(cards)))
    head = f"# Designs\n\n> Design directions: rules and token values, independent of any stack.\n\n{ADOPT}\n"
    (DIST / "llms.txt").write_text(
        f"{head}\n## Designs\n\n" + "\n".join(index) + f"\n\n## Optional\n\n- [Everything in one file]({ORIGIN}/llms-full.txt)\n"
    )
    (DIST / "llms-full.txt").write_text(f"{head}\n" + "\n\n".join(full) + "\n")
    print(f"Built {len(cards)} design(s) into {DIST.relative_to(ROOT)}/")


if __name__ == "__main__":
    main()
