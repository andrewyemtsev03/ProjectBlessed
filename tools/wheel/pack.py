"""Build a self-contained copy of the repository preview with Python 3."""
import base64
import json
from pathlib import Path
import sys

here = Path(__file__).resolve().parent


def read(path):
    return (here / path).read_text(encoding="utf-8")


def url(data, mime="text/javascript"):
    return f"data:{mime};base64," + base64.b64encode(data).decode("ascii")


def module(path, dependency="", alias=""):
    source = read(path)
    if dependency:
        source = source.replace(dependency, alias)
    return url(source.encode("utf-8"))


libs = "../../game/lib/"
three = libs + "three.module.min.js"
loader = "../last-door/GLTFLoader.js"
combat = "../../game/js/wheel.js"
imports = {
    "core": module(libs + "three.core.min.js"),
    "three": module(three, "./three.core.min.js", "core"),
    "loader": module(loader, three, "three"),
    "combat": module(combat),
}
html = read("index.html").replace(three, "three").replace(loader, "loader").replace(combat, "combat")
tag = '<script type="module">'
html = html.replace(tag, '<script type="importmap">' + json.dumps({"imports": imports}) + '</script>' + tag)
for path,mime in [("../../game/fonts/grenze-500.woff2","font/woff2"),
                  ("../../game/wheel/Broken-Wheel.glb","model/gltf-binary"),
                  ("../../game/wheel/Broken-Wheel.json","application/json")]:
    html = html.replace(path, url((here / path).read_bytes(),mime))
Path(sys.argv[1]).write_text(html,encoding="utf-8")
