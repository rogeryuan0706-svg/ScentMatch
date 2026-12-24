"""Create a standalone offline copy after npm run build."""

import base64
import json
import re
from pathlib import Path

dist = Path(__file__).resolve().parents[1] / "dist"
page = (dist / "index.html").read_text(encoding="utf8")
js = next((dist / "assets").glob("*.js")).read_text(encoding="utf8")
css = next((dist / "assets").glob("*.css")).read_text(encoding="utf8")
page = re.sub("<script[^>]*></script>", "", page)
page = re.sub(
    '<link rel="stylesheet"[^>]*>', lambda _: "<style>" + css + "</style>", page
)
# Map relative asset paths only, leave outbound links unchanged.
images = {
    f"./{p.name}": "data:"
    + ("image/webp" if p.suffix == ".webp" else "image/svg+xml")
    + ";base64,"
    + base64.b64encode(p.read_bytes()).decode()
    for p in dist.iterdir()
    if p.suffix in (".webp", ".svg")
}
for name, uri in images.items():
    page = page.replace("../" + name[2:], uri).replace(name, uri)

# Include runtime license notices in the standalone artifact.
notices = (dist / "THIRD_PARTY.txt").read_text(encoding="utf8")
page = page.replace("</head>", "<!--\n" + notices.replace("--", "—") + "\n--></head>")
loader = "globalThis.scentMatchFiles=" + json.dumps(images) + ";\n"
page = page.replace(
    "</body>",
    '<script type="module">'
    + loader
    + js.replace("</script", "<\\/script")
    + "</script></body>",
)
(dist.parent / "ScentMatch.html").write_text(page, encoding="utf8")
