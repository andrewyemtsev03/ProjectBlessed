# Do the numbers written down twice agree? The gaps in the shutters, the walls that open for the camera, where the ropes hang: python 25_check.py
import re,os,sys,json,math;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);import layout as L
G=H+'/../../../game/vista/';rd=lambda f:open(G+f,encoding='utf8').read();s=rd('gpu/wgsl/ringers-thru.wgsl');num=lambda t:[float(x) for x in re.findall(r'-?\d*\.?\d+',t)];bad=[]
def same(what,a,b,e=2e-3):
    ok=len(a)==len(b) and all(abs(x-y)<=e for x,y in zip(a,b));print('ok ' if ok else 'NOT',what);bad.append(what) if not ok else None
g=re.search(r'SLIT=array<vec2f,8>\((.*?)\);',s).group(1);same('gaps',num(re.sub('vec2f','',g)),[v for q in L.SLITS for p in q for v in p])
w=re.search(r'WINS=array<vec3f,4>\((.*?)\);//',s).group(1);a=[tuple(num(x)) for x in re.findall(r'vec3f\((.*?)\)',w)];b=[]
for q in L.windows():
    if q['wall'] in('n','w'):p=L.at(q['wall'],q['u']);b.append((0. if q['wall']=='n' else 1.,p[0] if q['wall']=='n' else p[2],float(int(q['id'][-1]))))
same('windows',[v for t in sorted(a) for v in t],[v for t in sorted(b) for v in t])
c=lambda n:float(re.search(rf'const {n}=(-?[\d.]+)',s).group(1));same('wall, sill, head, half a window',[c(n) for n in('WALL','SILL','HEAD','HALF')],[L.H,L.WIN['sill'],L.WIN['head'],L.WIN['w']/2])
p=rd('js/place-ringers.js');n=num(re.search(r'NEAR=\[(.*?)\]\];',p).group(1)+']');want=[]
for k,near in(('s',0),('se',0),('sw',0),('w',3.6),('e',3.6)):q=L.WALLS[k];want+=[q['n'][0],q['n'][1],-(q['c'][0]*q['n'][0]+q['c'][1]*q['n'][1]),near]
same('walls that open',n,want,.01);same('height of what stays',[float(re.search(r'FOOT=([\d.]+)',p).group(1))],[L.DADO],.03)
A=json.load(open(G+'assets/ringers/anchors.json'));J=json.load(open(G+'assets/ringers/props/dressing.json'));P=json.load(open(G+'assets/ringers/props/props.json'));same('ropes',[v for i in J['items'] if i['group']=='ringers' for v in i['rope']],[v for r in A['ringers'] for v in r['hole']])
same('soles over the boards',[i['position'][1]+P[i['prop']]['min'][1]*i['scale'] for i in J['items'] if i['group']=='ringers'],[r['sole'] for r in L.RINGERS],.01);same('lanterns',[v for i in J['items'] if i['group']=='lanterns' for v in i['position']],[v for l in A['lanterns'] for v in l['flame']])
sys.exit(len(bad))
