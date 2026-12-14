"""Package the same game and data into a file that can open without HTTP."""
import base64
import json
import mimetypes
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
destination = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "bear-island-dev-offline.html"


def read(relative):
    return (root / relative).read_text(encoding="utf-8")


def make_data_url(file):
    mime, _ = mimetypes.guess_type(file.name)
    return f"data:{mime};base64,{base64.b64encode(file.read_bytes()).decode('ascii')}"


assets = {}
for file in sorted((root / "assets").rglob("*")):
    relative_parts = file.relative_to(root).parts
    if "incoming" in relative_parts:
        continue
    relative = file.relative_to(root).as_posix()
    if file.suffix == ".json":
        assets[relative] = json.loads(file.read_text(encoding="utf-8"))
    elif file.suffix.lower() in {".webp", ".png", ".jpg", ".jpeg"}:
        assets[relative] = make_data_url(file)

units = ["collision.mjs", "movement.mjs", "walking-art.js", "controls.js", "environment.js", "scenery.js", "activities.js", "election.js", "election-ui.js", "multiplayer.js", "interface.js", "save.js", "audio.js", "main.js"]
segments = []
for unit in units:
    code = re.sub(r"^import .*?;\n", "", read(f"src/{unit}"), flags=re.M)
    segments.append(re.sub(r"^export ", "", code, flags=re.M))

lookup = """
const embeddedAssets = __EMBEDDED_ASSETS__;
const data = async path => {
  if (!Object.hasOwn(embeddedAssets, path)) throw new Error(path);
  return embeddedAssets[path];
};
"""
main = segments[-1]
main = main.replace("const asset = path => path;", "const asset = path => embeddedAssets[path] ?? path;")
main = re.sub(r"const data = async path => \{.*?\n\};", lambda _: lookup, main, count=1, flags=re.S)
main = main.replace("'assets/maps/island.webp'", "asset('assets/maps/island.webp')")
main = main.replace("'assets/plants/canopy-' + i + '.webp'", "asset('assets/plants/canopy-' + i + '.webp')")
for value in ("place.art.image", "place.groundPatch.image", "room.image", "profile.image"):
    main = main.replace("," + value, ",asset(" + value + ")")
segments[-1] = main.replace("__EMBEDDED_ASSETS__", json.dumps(assets, ensure_ascii=False).replace("<", "\\u003c"))

index = read("index.html")
style = read("style.css").replace("assets/maps/sea.webp", assets["assets/maps/sea.webp"])
index = re.sub(r'<link rel="stylesheet" href="style.css[^"]*">', lambda _: "<style>" + style + "</style>", index)
phaser = make_data_url(root / "vendor/phaser.min.js")
license_text = read("vendor/LICENSE.md").replace("--", "—")
scripts = '<!-- Phaser 3\n' + license_text + '\n-->\n<script src="' + phaser + '"></script>'
game_code = "\n".join(segments)
scripts += "<script>\n(()=>{\n" + game_code + "\n})();\n</script>"
index = re.sub(r'<script src="vendor/phaser.min.js"></script><script type="module" src="src/main.js[^"]*"></script>', lambda _: scripts, index)
destination.write_text(index, encoding="utf-8")
