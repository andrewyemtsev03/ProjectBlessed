# python tools/wheel/pack.py path/to/node_modules/three Broken-Wheel.html
# Uses three@0.160.0 for the standalone file's UMD build and matching loader.
import sys, base64, re
from pathlib import Path
here=Path(__file__).resolve().parent
lib=Path(sys.argv[1])
read=lambda path:path.read_text(encoding='utf8')
enc=lambda path:base64.b64encode(path.read_bytes()).decode()
loader=read(lib/'examples/jsm/loaders/GLTFLoader.js').replace('import {','const {',1).replace("} from 'three';","}=THREE;").replace('export { GLTFLoader };','')
loader=re.sub(r'import \{ toTrianglesDrawMode .*?;','',loader)
o=Path(sys.argv[2])
src=read(here/'viewer.html')
game=here.parents[1]/'game'
src=src.replace('~collision~',read(game/'js/wheel.js').replace('export function','function')).replace('~spec~',read(game/'wheel/Broken-Wheel.json'))
for key,val in [('font',enc(game/'fonts/grenze-500.woff2')),('lib','/*'+read(lib/'LICENSE')+'*/\n'+read(lib/'build/three.min.js')),('loader',loader),('asset',enc(game/'wheel/Broken-Wheel.glb'))]:src=src.replace('~'+key+'~',val)
o.write_text(src,encoding='utf8')
