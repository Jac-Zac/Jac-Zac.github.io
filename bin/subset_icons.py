# /// script
# dependencies = ["fonttools[woff]==4.69.1"]
# ///
"""Run `uv run bin/subset_icons.py` when the site's frequently used icons change."""

import re
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
fonts = root / "assets/webfonts"
variables = (root / "_sass/font-awesome/_variables.scss").read_text()
codes = dict(re.findall(r"^\$var-([\w-]+): \\([a-f0-9]+);", variables, re.M))


def build(source, style, icons):
    font = TTFont(fonts / source, recalcTimestamp=False)
    options = subset.Options()
    options.name_IDs = ["*"]
    selected = subset.Subsetter(options=options)
    selected.populate(unicodes=[int(codes[icon], 16) for icon in icons.split()])
    selected.subset(font)
    # The original family name is reserved by the Open Font License.
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16):
            name = f"Portfolio {style}"
            record.string = name.replace(" ", "") if record.nameID == 6 else name
    font.save(fonts / f"portfolio-{style.lower()}.woff2")


build("fa-brands-400.woff2", "Brands", "github linkedin google-scholar")
build("fa-solid-900.woff2", "Solid", """
    magnifying-glass sun moon circle arrow-right arrow-up-right-from-square
    location-dot comments brain graduation-cap flask briefcase file-pdf
    chart-line display file-image envelope calendar clipboard clipboard-check
    play lock
""")
