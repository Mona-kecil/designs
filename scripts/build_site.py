"""Build the design directory into dist/.

    python3 scripts/build_site.py

Every folder with a README.md and demo/index.html becomes a design: its
non-Markdown files are copied to dist/<name>/ (so /<name>/demo/ is live), and it
gets a card on dist/index.html with its title and opening line from README.md.
"""
import html
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
TEMPLATE = ROOT / "site" / "index.html"


def describe(readme):
    text = readme.read_text()
    title = re.search(r"^# (.+)$", text, re.M).group(1).strip()
    blocks = [b.strip() for b in text.split("\n\n")]
    summary = next(b for b in blocks if b and not b.startswith("#"))
    return title, " ".join(summary.split())


def main():
    shutil.rmtree(DIST, ignore_errors=True)
    DIST.mkdir()
    cards = []
    for folder in sorted(p for p in ROOT.iterdir() if p.is_dir()):
        if not (folder / "README.md").is_file() or not (folder / "demo" / "index.html").is_file():
            continue
        shutil.copytree(folder, DIST / folder.name, ignore=shutil.ignore_patterns("*.md", "scripts"))
        title, summary = describe(folder / "README.md")
        demo = f"/{folder.name}/demo/"
        cards.append(
            f'<a class="card" href="{demo}">'
            f'<div class="preview"><iframe src="{demo}" title="{html.escape(title)} preview" tabindex="-1" loading="lazy"></iframe></div>'
            f"<h2>{html.escape(title)}</h2><p>{html.escape(summary)}</p></a>"
        )
        print(f"  {folder.name}: {title}")
    page = TEMPLATE.read_text().replace("<!-- cards -->", "\n".join(cards))
    (DIST / "index.html").write_text(page)
    print(f"Built {len(cards)} design(s) into {DIST.relative_to(ROOT)}/")


if __name__ == "__main__":
    main()
