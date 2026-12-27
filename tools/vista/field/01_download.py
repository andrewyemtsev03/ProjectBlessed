import json,urllib.request,os,sys,concurrent.futures as cf
H={'User-Agent':'terrain-tool'}
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=120).read()
jobs=[]
models=dict(a.split(':') for a in sys.argv[1].split(',') if a)
texs=dict(a.split(':') for a in sys.argv[2].split(',') if a)
def info(i): return i,json.loads(get('https://api.polyhaven.com/files/'+i))
with cf.ThreadPoolExecutor(8) as ex:
    F=dict(ex.map(info,list(models)+list(texs)))
for m,r in models.items():
    g=F[m]['gltf'][r]['gltf']; d=f'dl/{m}'; os.makedirs(d,exist_ok=True)
    jobs.append((g['url'],f'{d}/{m}.gltf',g['size']))
    for p,x in g['include'].items(): jobs.append((x['url'],f'{d}/{p}',x['size']))
for t,r in texs.items():
    d=f'dl/{t}'; os.makedirs(d,exist_ok=True)
    for k,key,fmt in (('diff','Diffuse','jpg'),('nor_gl','nor_gl','jpg'),('arm','arm','jpg'),('disp','Displacement','png')):
        x=F[t][key][r][fmt]; jobs.append((x['url'],f'{d}/{k}.{fmt}',x['size']))
def go(j):
    u,p,s=j; os.makedirs(os.path.dirname(p),exist_ok=True)
    if os.path.exists(p) and os.path.getsize(p)==s: return
    open(p,'wb').write(get(u))
with cf.ThreadPoolExecutor(10) as ex: list(ex.map(go,jobs))
print(sum(j[2] for j in jobs)/1e6,'MB',len(jobs))
