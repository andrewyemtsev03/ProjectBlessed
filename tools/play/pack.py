# pack.py: the whole game as a page of about seventy files, for places that limit the number of files.
# From the repository root: python3 tools/play/pack.py OUTDIR path/to/esbuild
# Scripts are bundled, everything else lies in packs/*.bin; a small shim in front of fetch and of pictures finds it there.
import json,os,re,shutil,subprocess,sys
out,esb=sys.argv[1],sys.argv[2];G='game/';shutil.rmtree(out,ignore_errors=True);os.makedirs(out+'/packs');groups={}
for r,ds,fs in os.walk(G):
    ds[:]=[d for d in ds if d not in('_bench','js','lib','fonts')]
    for f in fs:
        p=os.path.relpath(os.path.join(r,f),G)
        if '/' not in p or p.endswith(('.html','.js','.css')):continue
        m=re.match(r'art/w/(\d+)_(\d+)p?\.webp',p);k=f'w{int(m[1])>>1}_{m[2]}' if m else p.split('/')[0]
        groups.setdefault(k,[]).append(p)
idx={}
for k,L in groups.items():
    o=16 # a header of our own, or a host takes the pack for the picture it begins with
    with open(f'{out}/packs/{k}.bin','wb') as h:
        h.write(b'\x01PBPACK'.ljust(16,b'\0'))
        for p in sorted(L):b=open(G+p,'rb').read();h.write(b);idx[p]=[k,o,len(b)];o+=len(b)
shim='''(()=>{const I=%s,P=new Map(),L=new Map(),T={webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',json:'application/json',mp3:'audio/mpeg',wav:'audio/wav'},root=new URL('.',document.currentScript.src).href,real=window.fetch.bind(window),nap=t=>new Promise(r=>setTimeout(r,t));
const key=u=>{try{const a=new URL(typeof u==='string'?u:u.url||String(u),document.baseURI).href.split(/[?#]/)[0];return a.startsWith(root)?decodeURIComponent(a.slice(root.length)):'';}catch{return '';}};
const pack=k=>{let p=P.get(k);P.delete(k);if(!p)p=(async()=>{for(let n=0;;n++)try{const r=await real(root+'packs/'+k+'.bin');if(!r.ok)throw Error(k);return await r.blob();}catch(e){if(n>3){P.delete(k);throw e;}await nap(300*2**n);}})();P.set(k,p);const w=[...P.keys()].filter(q=>/^w\\d/.test(q));if(w.length>10)P.delete(w[0]);return p;};
const get=async k=>{const [n,o,l]=I[k];return (await pack(n)).slice(o,o+l,T[k.split('.').pop()]||'application/octet-stream');};
window.fetch=async(u,o)=>{const k=key(u);return I[k]?new Response(await get(k)):real(u,o);};
const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){const k=key(v);if(!I[k]){d.set.call(this,v);return;}if(!L.has(k))L.set(k,get(k).then(b=>URL.createObjectURL(b)));this._w=L.get(k).then(q=>d.set.call(this,q),()=>this.dispatchEvent(new Event('error')));}});
const dec=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=async function(){await this._w;return dec.call(this);};
const sweep=()=>{for(const i of document.querySelectorAll('img[src]')){const k=key(i.getAttribute('src'));if(I[k])i.src=i.getAttribute('src');}};document.readyState==='loading'?addEventListener('DOMContentLoaded',sweep):sweep();})();'''%json.dumps(idx,separators=(',',':'))
open(out+'/shim.js','w').write(shim)
for f in('fonts',):shutil.copytree(G+f,f'{out}/{f}')
shutil.copy(G+'thumb.jpg',out);os.makedirs(out+'/tree');os.makedirs(out+'/js/items')
for f in('collection.css','js/items/cabinet.css','tree/rings.css'):
    if os.path.exists(G+f):shutil.copy(G+f,f'{out}/{f}')
three='--alias:three='+os.path.abspath(G+'lib/three.module.min.js');n=0
for page in('index.html','armoury.html','bestiary.html','tree/atlas.html'):
    h=open(G+page,encoding='utf8').read();up='../' if '/' in page else '';base=os.path.dirname(G+page);h=re.sub(r'<script type="importmap">.*?</script>','',h,flags=re.S)
    def sub(m):
        global n
        a,body=m[1],m[2];s=re.search(r'src="([^"]+)"',a);n+=1;dst=f'app{n}.js'
        if s:src=os.path.join(base,s[1])
        elif 'module' in a:src=f'{base}/_t{n}.mjs';open(src,'w',encoding='utf8').write(body)
        else:return m[0]
        subprocess.run([esb,src,'--bundle','--format=esm','--minify','--target=es2022',three,f'--outfile={out}/{dst}','--log-level=error'],check=True)
        if not s:os.remove(src)
        return f'<script type="module" src="{up}{dst}"></script>'
    h=re.sub(r'<script([^>]*)>(.*?)</script>',sub,h,flags=re.S);i=re.search(r'<head[^>]*>',h);t=f'<script src="{up}shim.js"></script>'
    h=h[:i.end()]+t+h[i.end():] if i else re.sub(r'(<meta charset[^>]*>|<!DOCTYPE html>)',lambda m:m[0]+t,h,count=1,flags=re.I)
    assert t in h,page;open(f'{out}/{page}','w',encoding='utf8').write(h)
F=[os.path.join(r,f) for r,_,q in os.walk(out) for f in q];print(len(F),'files',sum(map(os.path.getsize,F))>>20,'MB')
