# bestiary.py: the Bestiary as one HTML file that opens from a double click. From the repository root: python3 tools/finish/bestiary.py out.html [path of esbuild]
import base64, json, os, re, subprocess, sys, tempfile
G = 'game/'; out, esb = sys.argv[1], (sys.argv + ['esbuild'])[2]; read = lambda f: open(G + f, 'rb').read(); files = {}
for d in ('bell', 'crow', 'hand', 'portraits'): files.update({f'{d}/{f}': read(f'{d}/{f}') for f in os.listdir(G + d) if not f.startswith('hero-')})
for f in ['wheel/Broken-Wheel.glb', 'wheel/Broken-Wheel.json', 'wheel/finish.bin', 'grave-snail/Grave-Snail.glb', 'grave-snail/finish.bin', 'last-door/door.json', 'last-door/finish.bin'] + ['last-door/' + f for f in os.listdir(G + 'last-door') if re.match(r't\d+\.webp', f)]: files[f] = read(f)
with tempfile.TemporaryDirectory() as t: subprocess.run([esb, G + 'js/bestiary.js', '--bundle', '--format=iife', '--minify', '--target=es2022', '--alias:three=' + os.path.abspath(G + 'lib/three.module.min.js'), '--outfile=' + t + '/a.js', '--log-level=error'], check=True); js = open(t + '/a.js', encoding='utf8').read().replace('</script', '<\\/script')
css = re.sub(r'url\(\./(fonts/[^)]+)\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(read(m[1])).decode() + ')', read('collection.css').decode()); h = read('bestiary.html').decode()
def once(a, b):
    global h
    assert h.count(a) == 1, a; h = h.replace(a, b)
once('<link rel="stylesheet" href="./collection.css">', '<style>' + css + '</style>'); once('<script type="importmap">{"imports":{"three":"./lib/three.module.min.js"}}</script>', '')
MIME = {'webp': 'image/webp', 'json': 'application/json'}; data = ''.join(f'<script type="text/plain" data-f="{k}" data-t="{MIME.get(k.rsplit(".", 1)[-1], "application/octet-stream")}">{base64.b64encode(v).decode()}</script>\n' for k, v in sorted(files.items()))
shim = '''<script>(()=>{const F=new Map(),B=new Map(),key=u=>String(u&&u.url||u).split('?')[0].replace(/^.*?((?:bell|crow|hand|wheel|last-door|grave-snail|portraits)\\/[^/]+)$/,'$1');for(const s of document.querySelectorAll('script[data-f]'))F.set(s.dataset.f,s);
const blob=k=>{let b=B.get(k);if(!b&&F.has(k)){const s=F.get(k),q=atob(s.textContent),a=new Uint8Array(q.length);for(let i=0;i<q.length;i++)a[i]=q.charCodeAt(i);b=new Blob([a],{type:s.dataset.t});B.set(k,b);s.remove();}return b;},real=window.fetch.bind(window);
window.fetch=async(u,o)=>{const s=String(u&&u.url||u);if(s.startsWith('blob:')||s.startsWith('data:'))return real(u,o);const b=blob(key(s));return b?new Response(b,{status:200}):new Response('',{status:404});};
const U=new Map(),fix=i=>{const k=key(i.getAttribute('src')||'');if(F.has(k)&&!i.src.startsWith('blob:')){if(!U.has(k))U.set(k,URL.createObjectURL(blob(k)));i.src=U.get(k);}};new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)if(n.querySelectorAll)n.querySelectorAll('img').forEach(fix);}).observe(document.body,{childList:true,subtree:true});})();</script>'''
once('<script type="module" src="./js/bestiary.js"></script>', data + shim + '<script>' + js + '</script>'); open(out, 'w', encoding='utf8').write(h); print(len(files), 'files, %.1f MB' % (os.path.getsize(out) / 1e6))
