# pack.py: one test fight (js/fights.js) as a single HTML file that plays from a double click, without a server.
# Run from the repository root (needs ffmpeg and esbuild): python3 tools/fight/pack.py crow Play-Scythecrow.html [path of esbuild]
# Only the land around the arena is inside; further out you see the coarse painting. The skill tree is left out.
import base64, json, os, re, shutil, subprocess, sys, tempfile, concurrent.futures as cf
name, out, esb = sys.argv[1], sys.argv[2], (sys.argv + ['esbuild'])[3]; G = 'game/'; read = lambda f: open(G + f, 'rb').read()
OWN = {'crow': 'crow/', 'wheel': 'wheel/', 'hand': 'hand/', 'door': 'last-door/'}[name]; SQUARES = '0_3 0_4 1_2 1_3 1_4 2_2 2_3 2_4 3_2 3_3 4_2 4_3 5_2 5_3'.split() # files of art/w round the Drowned Choir
files = {}
for d in ('tex', 'hero', 'tree', OWN.strip('/')):
    for r, _, fs in os.walk(G + d):
        for f in fs: p = os.path.relpath(os.path.join(r, f), G).replace(os.sep, '/'); files[p] = read(p)
for f in ('far.webp', 'land.webp', 'land.json', 'town.json', 'barrel.png', 'sack.png', 'dummy.png'): files['art/' + f] = read('art/' + f)
for f in os.listdir(G + 'portraits'):
    if f.startswith('hero-'): files['portraits/' + f] = read('portraits/' + f)
want = set(SQUARES)
for k in want:
    for f in (f'art/w/{k}.webp', f'art/w/{k}p.webp'):
        if os.path.exists(G + f): files[f] = read(f)
sq = json.loads(read('art/squares.json')); near = lambda k: '_'.join(str(int(q) >> 1) for q in k.split('_')) in want
files['art/squares.json'] = json.dumps([k for k in sq if near(k)] if isinstance(sq, list) else {k: v for k, v in sq.items() if near(k)}).encode()
# the other enemies' voices stay at home. What is left is stored without loss at about half the size
other = re.compile('^(' + '|'.join(v for k, v in {'wheel': 'w[abc](bed|stud|crash|thud|strain|hit|dig)$', 'crow': 'crow', 'hand': 'hand', 'door': '(hinge|gate|shut|pound|latch|light_out|draught|topple)$'}.items() if k != name) + ')'); L = {k: v for k, v in json.loads(read('snd/list.json')).items() if not other.match(k)}; files['snd/list.json'] = json.dumps(L).encode()
S = ['rain.mp3', 'square.wav'] + [f'{k}{i}.{e}' for k, n in L.items() for i in range(n) for e in ('mp3', 'wav') if os.path.exists(f'{G}snd/{k}{i}.{e}')]
def flac(f): return f, read('snd/' + f) if f.endswith('mp3') else subprocess.run(['ffmpeg', '-v', 'error', '-i', G + 'snd/' + f, '-c:a', 'flac', '-compression_level', '8', '-f', 'flac', '-'], capture_output=True, check=True).stdout
with cf.ThreadPoolExecutor(4) as ex: files.update({'snd/' + f: b for f, b in ex.map(flac, S)})
with tempfile.TemporaryDirectory() as t:
    # over land that is not in the file, the coarse painting stays visible
    shutil.copytree(G + 'js', t + '/js'); w = open(t + '/js/world.js', encoding='utf8').read(); a = 'if (!this.has.has(k)) continue; const c'; assert w.count(a) == 1; open(t + '/js/world.js', 'w', encoding='utf8').write(w.replace(a, 'if (!this.has.has(k)) { if (see(i * SQ, j * SQ, SQ, SQ)) miss = true; continue; } const c'))
    subprocess.run([esb, t + '/js/scene.js', '--bundle', '--format=iife', '--minify', '--target=es2022', '--alias:three=' + os.path.abspath(G + 'lib/three.module.min.js'), '--outfile=' + t + '/a.js', '--log-level=error'], check=True); js = open(t + '/a.js', encoding='utf8').read().replace('</script', '<\\/script')
h = read('index.html').decode(); css = lambda f: '<style>' + read(f).decode() + '</style>'
def once(a, b):
    global h
    assert h.count(a) == 1, a; h = h.replace(a, b)
once('<link rel="artifact-thumbnail" href="thumb.jpg">', ''); once('<link rel="stylesheet" href="js/items/cabinet.css">', css('js/items/cabinet.css')); once('<link rel="stylesheet" href="tree/rings.css">', css('tree/rings.css')); once('<script type="importmap">{"imports":{"three":"./lib/three.module.min.js"}}</script>', '')
h = re.sub(r'url\((fonts/[^)]+)\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(read(m[1])).decode() + ')', h)
MIME = {'webp': 'image/webp', 'png': 'image/png', 'jpg': 'image/jpeg', 'svg': 'image/svg+xml', 'json': 'application/json', 'html': 'text/html'}
data = ''.join(f'<script type="text/plain" data-f="{k}" data-t="{MIME.get(k.rsplit(".", 1)[-1], "application/octet-stream")}">{base64.b64encode(v).decode()}</script>\n' for k, v in sorted(files.items()))
shim = '''<style>#b-tree,#b-armoury,#b-bestiary{display:none!important}</style><script>window.__fight=%s;(()=>{const F=new Map(),B=new Map(),key=u=>String(u).split('?')[0].replace(/^\\.\\//,'');for(const s of document.querySelectorAll('script[data-f]'))F.set(s.dataset.f,s);
const blob=k=>{let b=B.get(k);if(!b&&F.has(k)){const s=F.get(k),q=atob(s.textContent),a=new Uint8Array(q.length);for(let i=0;i<q.length;i++)a[i]=q.charCodeAt(i);b=new Blob([a],{type:s.dataset.t});B.set(k,b);s.remove();}return b;};
window.fetch=async u=>{const b=blob(key(u));return b?new Response(b,{status:200}):new Response('',{status:404});};
const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src'),U=new Map();Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){const k=key(v);if(F.has(k)){if(!U.has(k))U.set(k,URL.createObjectURL(blob(k)));v=U.get(k);}d.set.call(this,v);}});
addEventListener('keydown',e=>{if(e.code==='KeyP')e.stopImmediatePropagation();},true);})();</script>''' % json.dumps(name)
once('<script type="module" src="js/scene.js"></script>', data + shim + "<script>for(const l of document.querySelectorAll('#keys li'))if(/skill tree/.test(l.textContent))l.remove()</script><script>" + js + '</script>'); open(out, 'w', encoding='utf8').write(h); print(len(files), 'files, %.1f MB' % (os.path.getsize(out) / 1e6))
