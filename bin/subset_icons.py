# /// script
# dependencies = ["fonttools[woff]==4.69.1"]
# ///
"""Run `uv run bin/subset_icons.py` when the site's frequently used icons change."""

import json
import re
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
fonts = root / "assets/webfonts"
variables = (root / "_sass/font-awesome/_variables.scss").read_text()
icons = json.loads((root / "_data/portfolio_icons.json").read_text())
codes = dict(re.findall(r"^\$var-([\w-]+): \\([a-f0-9]+);", variables, re.M))


def build(source, style):
    font = TTFont(fonts / source, recalcTimestamp=False)
    codepoints = {int(codes[name], 16) for name in icons[style.lower()]}
    missing = codepoints.difference(font.getBestCmap())
    if missing:
        raise ValueError(f"{source} lacks icons at {sorted(missing)}")
    options = subset.Options()
    options.name_IDs = ["*"]
    selected = subset.Subsetter(options=options)
    selected.populate(unicodes=codepoints)
    selected.subset(font)
    # The original family name is reserved by the Open Font License.
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16):
            name = f"Portfolio {style}"
            record.string = name.replace(" ", "") if record.nameID == 6 else name
    font.save(fonts / f"portfolio-{style.lower()}.woff2")


build("fa-brands-400.woff2", "Brands")
build("fa-solid-900.woff2", "Solid")
