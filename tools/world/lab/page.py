# the private lab page: the real game with a choice of land at the start -> work/labpage
import os,re,shutil,json,cv2
G='/home/claude/project-blessed/game/';B='/home/claude/work/bench/';T='/home/claude/work/t/';O='/home/claude/work/labpage/'
LANDS=[('vigil','The Red Vigil','Dead giants, sawn up for coffin nails. Something moves in the tall grass.'),('shroud','The Shroud Fields','Burial linen on the line. Run through it, or cut it down.'),('salt','The Salt Pans','Leap the black channels with a roll. Take the ramp over the salt hill.'),('quarry','The Headstone Quarry','Roll off the cliffs. Run into a row of headstones and watch it go.'),('wood','The Coffin Wood','Hit a tree twice. If it stands in a row, they all go.'),('border','Two lands, one border','Salt on one side, red grass on the other. Walk from one into the other.')]
def main():
    shutil.rmtree(O,ignore_errors=True);os.makedirs(O)
    for d in('bell','fonts','hero','hound','js','lib','tex','tree'):shutil.copytree(G+d,O+d)
    for f in('js/post.js',):
        if os.path.exists(O+f):os.remove(O+f)
    shutil.copytree(T+'snd',O+'snd');shutil.copy(T+'js/audio.js',O+'js/audio.js');os.makedirs(O+'art')
    for f in os.listdir(G+'art'):
        if os.path.isfile(G+'art/'+f) and f not in('far.webp','land.json','land.webp','squares.json','plan.png'):shutil.copy(G+'art/'+f,O+'art/'+f)
    os.makedirs(O+'lands');shutil.copytree(B+'pieces',O+'lands/pieces')
    have=[l for l in LANDS if os.path.exists(B+l[0]+'/squares.json')]
    for n,_,_ in have:
        shutil.copytree(B+n,O+'lands/'+n);c=cv2.imread(f'/home/claude/work/lab/land/{n}/card.jpg');cv2.imwrite(O+f'lands/{n}.jpg',c,[1,86])
    import hashlib;hs=lambda q:hashlib.sha256(open(q,'rb').read()).digest();names=[n for n in os.listdir(O+f'lands/{have[0][0]}/w') if len({hs(O+f'lands/{l[0]}/w/{n}') for l in have})==1];os.makedirs(O+'lands/town')
    for n in names:
        shutil.move(O+f'lands/{have[0][0]}/w/{n}',O+'lands/town/'+n)
        for l in have[1:]:os.remove(O+f'lands/{l[0]}/w/{n}')
    print('shared by all lands',len(names))
    w=cv2.imread('/home/claude/work/lab/world/1/painted.png');cv2.imwrite(O+'lands/world.webp',w,[64,88]);cv2.imwrite(O+'lands/world.jpg',cv2.resize(w,(640,427),interpolation=cv2.INTER_AREA)[34:394],[1,86])
    s=open(G+'index.html').read()
    s=re.sub(r'<title>.*?</title>','<title>Project Blessed LAB</title>',s);s=re.sub(r'<link rel="artifact-thumbnail"[^>]*>','',s)
    css='''<style>
#pick{position:fixed;inset:0;z-index:9;overflow-y:auto;background:#0b0908;color:var(--paper,#e9dcc0);font:500 19px/1.35 Grenze,serif;padding:clamp(20px,4vh,48px) clamp(16px,4vw,64px);display:flex;flex-direction:column;gap:clamp(14px,2.4vh,26px)}
#pick h1{font:800 clamp(34px,4.4vw,62px)/.95 Gotisch,serif;color:#f3d493;margin:0;position:static;text-align:left}#pick p{margin:0;max-width:62ch}
#pick .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:clamp(12px,1.4vw,22px)}
#pick button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;background:#17120f;border:1px solid #5e4c32}#pick button:hover,#pick button:focus-visible{border-color:#ffcf74;background:#211913}#pick img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}
#pick b{font:600 28px/1 Gotisch,serif;color:#ffdf9c;padding:14px 16px 4px}#pick span{padding:0 16px 16px;color:#c9b68e}#pick ul{margin:0;padding-left:1.1em}
#big{position:fixed;inset:0;z-index:12;background:#0b0908;overflow:auto;display:none;cursor:zoom-out}#big.on{display:block}#big img{width:max(100%,1200px);display:block}
</style></head>'''
    s=s.replace('</head>',css,1)
    cards=''.join(f'<button data-l="{n}"><img src="lands/{n}.jpg" alt=""><b>{t}</b><span>{d}</span></button>' for n,t,d in have)
    WORD={3:'Three',4:'Four',5:'Five',6:'Six'}[len(have)]
    ST='/home/claude/work/lab/rich/compare.jpg';STYLE='<button data-c><img src="lands/compare_s.jpg" alt=""><b>How painted?</b><span>One place, painted three ways. The lands here use the second.</span></button>' if os.path.exists(ST) else ''
    if STYLE:q=cv2.imread(ST);cv2.imwrite(O+'lands/compare.jpg',q,[1,90]);shutil.copy(ST.replace('.jpg','_s.jpg'),O+'lands/compare_s.jpg')
    html=f'''<section id="pick"><h1>World lab</h1><p>{WORD} test lands, made in a new way. Pick one and walk out of the gate.</p><div class="g">{cards}<button data-w><img src="lands/world.jpg" alt=""><b>The whole world</b><span>One drawing of all eight lands around the town. Open it to look.</span></button>{STYLE}</div><p>Keep running and you speed up. Roll at a gap or a cliff edge and you leap. The button “Running” in the game switches this off, so you can compare.</p></section><div id="big"><img alt="Ink drawing of eight lands around the walled town"></div>'''
    js='<script>window.__town='+json.dumps(sorted(names))+';</script>'+'''<script>
const pick=document.getElementById('pick'),big=document.getElementById('big');
big.onclick=()=>big.classList.remove('on');addEventListener('keydown',e=>{if(e.key==='Escape')big.classList.remove('on')});
document.querySelector('[data-w]').onclick=()=>{big.firstChild.src='lands/world.webp';big.classList.add('on')};
document.querySelector('[data-c]')?.addEventListener('click',()=>{big.firstChild.src='lands/compare.jpg';big.classList.add('on')});
for(const b of pick.querySelectorAll('[data-l]'))b.onclick=()=>{window.__land='lands/'+b.dataset.l;pick.remove();import('./js/scene.js');
 const side=document.getElementById('side'),r=document.createElement('button'),o=document.createElement('button');r.textContent='Running: new';r.onclick=()=>{const f=window.__alive?.feel;if(!f)return;f.off=!f.off;r.textContent=f.off?'Running: old':'Running: new';r.blur()};o.textContent='Other lands';o.onclick=()=>location.reload();side.prepend(o,r)};
</script>'''
    a='<script type="module" src="js/scene.js"></script>';assert a in s;s=s.replace(a,html+js);open(O+'index.html','w').write(s)
    F=[os.path.relpath(os.path.join(d,n),O) for d,_,N in os.walk(O) for n in N];print(len(F),'files',round(sum(os.path.getsize(O+f) for f in F)/1e6),'MB')
if __name__=='__main__':main()
