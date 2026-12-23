#!/usr/bin/env python3
"""Rebuild the index.html of every page, or copy the shared page code from the sites next to this one.

    python3 tools/pages.py            # after adding or renaming a content file or a guide
    python3 tools/pages.py --engine   # get the current page code from ../mehReference and ../mehTutorials

Then run tools/check_code.py (or tools/pages.py alone) to refresh the cache tags.
"""
import pathlib
import re
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
sys.dont_write_bytecode = True
from check_code import refresh  # noqa: E402

COURSES = {
    "course": ("Arduino & ESP32 course", "Learn to program an Arduino or ESP32 from zero: eight short lessons with exercises, on a real board or in a free simulator."),
    "fpga-course": ("FPGA & Verilog course", "Learn digital design in Verilog from zero: six short lessons with exercises that run in a simulator, no board needed."),
}
PAGE = """<!DOCTYPE html>
<html lang="en" class="aether-atmosphere" data-aether-theme="midnight" data-aether-font="ibm-plex-mono" data-atmosphere-theme="midnight" data-atmosphere-background="latent-space" data-atmosphere-artwork="auto" data-atmosphere-intensity="subtle">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="https://mehtastable.github.io/mehEmbedded/assets/meh-embedded-og.png">
<meta name="theme-color" content="#00205B">
<link rel="icon" href="{root}/brand/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="{root}/brand/meh-embedded-tile.svg">
<link rel="apple-touch-icon" href="{root}/brand/png/meh-embedded-tile-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap">
<link rel="stylesheet" href="{root}/aether/aether.css?v=0">
<link rel="stylesheet" href="{root}/aether/aether-code.css?v=0">
<link rel="stylesheet" href="{root}/aether/atmospheres/aether-atmospheres.css?v=0">
<link rel="stylesheet" href="{root}/{styles}/styles.css?v=0">
<link rel="stylesheet" href="{root}/shared/site.css?v=0">
<script src="{root}/aether/atmospheres/catalog.js?v=0"></script>
<script src="{root}/shared/site-config.js?v=0"></script>
<script src="{root}/shared/appearance-head.js?v=0"></script>
</head>
<body data-root="{root}" data-guide="{id}">
<div id="app"><noscript><p style="padding:24px">This site needs JavaScript to show its pages.</p></noscript></div>
<script src="{root}/shared/hljs/highlight.js?v=0"></script>
<script src="{root}/aether/aether-code.js?v=0"></script>
{scripts}
</body>
</html>
"""


def write(folder, title, desc, scripts, styles="shared"):
    root = "." if not folder else ".."
    tags = "\n".join(f'<script src="{s}?v=0"></script>' for s in scripts)
    esc = title.replace("&", "&amp;"), desc.replace("&", "&amp;")
    (ROOT / folder / "index.html").write_text(PAGE.format(id=folder, title=esc[0], desc=esc[1], root=root, scripts=tags, styles=styles), encoding="utf-8")


def main():
    if "--engine" in sys.argv:
        for src, dst, files in (("mehReference", "shared", ["core.js", "guide.js", "hub.js", "styles.css", "appearance-head.js"]),
                                ("mehTutorials", "course-engine", ["core.js", "guide.js", "run.js", "styles.css"])):
            for f in files:
                shutil.copyfile(ROOT.parent / src / "shared" / f, ROOT / dst / f)
        print("Copied the page code.")
    names = dict(re.findall(r'id: "([\w-]+)", name: "([^"]+)"', (ROOT / "guides.js").read_text(encoding="utf-8")))
    write("", "meh.Embedded", "Arduino, ESP32, Teensy and FPGA: a searchable field guide with tested code, and two beginner courses.",
          ["guides.js", "search-index.js", "shared/core.js", "shared/hub.js"])
    for g, name in names.items():
        content = [f"content/{f.name}" for f in sorted((ROOT / g / "content").glob("*.js"))]
        write(g, f"{name} · meh.Embedded", f"{name}: quick reference with tested examples, common mistakes and docs links.",
              ["../guides.js", "guide.js", *content, "outputs.js", "../shared/core.js", "../shared/guide.js"])
    for c, (title, desc) in COURSES.items():
        write(c, f"{title} · meh.Embedded", desc, ["guide.js", "lessons.js", "outputs.js", "../course-engine/core.js", "../course-engine/run.js", "../course-engine/guide.js"], "course-engine")
    refresh()
    print(f"Rebuilt {len(names) + len(COURSES) + 1} pages.")


if __name__ == "__main__":
    main()
