"""Bake the approved Last Revolution root motion on a rigid Meshy wheel.
python bake.py meshy-93520304.glb Broken-Wheel.glb
Use the specific three-view source named in Broken-Wheel.json. Requires NumPy.
"""
import json, struct, sys
from pathlib import Path
from math import pi, tau, sin, cos
import numpy as np
import prisoner

raw = Path(sys.argv[1]).read_bytes()
length = struct.unpack_from('<I', raw, 12)[0]
g = json.loads(raw[20:20+length])
buf = bytearray(raw[28+length:])
assert len(g['nodes']) == 1 and g['accessors'][0]['count'] == 102943

def array(i):
    v = g['bufferViews'][i]
    return np.frombuffer(buf, '<f4', count=v['byteLength']//4, offset=v['byteOffset']).reshape(-1, 3)

def track(values, joints=False):
    values = np.array(values, dtype='u1' if joints else '<f4').reshape(len(values), -1)
    size = values.shape[1]
    buf.extend(bytes(-len(buf)%4))
    v = len(g['bufferViews'])
    g['bufferViews'].append(dict(buffer=0, byteOffset=len(buf), byteLength=values.nbytes))
    buf.extend(values.tobytes())
    info = dict(bufferView=v, count=len(values), type={1:'SCALAR',3:'VEC3',4:'VEC4',16:'MAT4'}[size], componentType=5121 if joints else 5126)
    if size == 1:
        info.update(min=values.min(axis=0).tolist(), max=values.max(axis=0).tolist())
    g['accessors'].append(info)
    return len(g['accessors'])-1

# Front +Z to +X. Center on the traction lugs, excluding the rider and rear boss.
P = array(0).copy()
N = array(1).copy()
outer = np.hypot(P[:,0], P[:,1]) > .93
x, y, z = P[outer].T
a, b, depth = np.linalg.lstsq(np.c_[x,y,np.ones_like(z)], z, rcond=None)[0]
normal = np.array([-a,-b,1])
normal /= np.linalg.norm(normal)
right = np.cross([0,1,0], normal)
right /= np.linalg.norm(right)
rotation = np.array([normal, np.cross(normal,right), -right])
P = (P-[0,0,depth]) @ rotation.T
P[:,1:] -= (P[:,1:].min(0)+P[:,1:].max(0))/2
P *= 1.42/np.hypot(P[:,1],P[:,2]).max()
v = g['bufferViews'][3]
faces = np.frombuffer(buf,'<u4',count=v['byteLength']//4,offset=v['byteOffset']).reshape(-1,3).copy()
P,N,indices,weights = prisoner.sculpt(P, faces, N @ rotation.T)
array(0)[:] = P
array(1)[:] = N
g['accessors'][0].update(min=array(0).min(0).tolist(),max=array(0).max(0).tolist())
rim = P
g['asset']['generator'] = 'Meshy 7.5 / Project Blessed'
g['nodes'] = [dict(name='Track',children=[1]),dict(name='Axle',children=[2]),dict(name='Rim',mesh=0)]
g['scenes'] = [dict(nodes=[0])]
g['scene'] = 0

def keys(t, *pairs):
    v = pairs[0][1]
    for (a,x),(b,y) in zip(pairs,pairs[1:]):
        u = min(1,max(0,(t-a)/(b-a)))
        v += (y-x)*u*u*(3-2*u)
    return v

def frame(t):
    u = max(0,min(1,(t-1.1)/1.12))
    progress = u*u*(1.9-.9*u)
    yaw = .19*1.42*tau*progress
    spin = keys(t,(0,0),(.47,-.22),(.88,-.31),(1.1,0))+tau*progress
    spin += keys(t,(2.22,0),(2.34,.39),(2.59,-.19),(2.94,.055),(3.42,0))
    lean = keys(t,(0,0),(.36,.14),(.94,-.33),(1.27,-.24),(1.97,-.39),(2.22,-.16),
                (2.38,.61),(2.74,-.25),(3.13,.12),(3.82,0))
    # Support point on the actual iron tread. A single short bounce on braking.
    low = (rim[:,1]*cos(spin)-rim[:,2]*sin(spin))*cos(lean)+rim[:,0]*sin(lean)
    height = -low.min()+.16*sin(pi*keys(t,(2.22,0),(2.58,1)))
    return ([(1-cos(yaw))/.19,0,sin(yaw)/.19],
            [0,sin(yaw/2),0,cos(yaw/2)], [0,height,0],
            [0,0,sin(lean/2),cos(lean/2)],[sin(spin/2),0,0,cos(spin/2)])

times = np.linspace(0,3.82,383)
frames = list(map(frame,times))
g['nodes'][1]['translation'] = frames[0][2]
clip = dict(name='Last_Revolution',channels=[],samplers=[])
t = track(times)
for i,(node,path) in enumerate([(0,'translation'),(0,'rotation'),(1,'translation'),(1,'rotation'),(2,'rotation')]):
    clip['samplers'].append(dict(input=t,output=track([f[i] for f in frames])))
    clip['channels'].append(dict(sampler=i,target=dict(node=node,path=path)))
g['animations'] = [clip]
prisoner.attach(g, track, indices, weights)
buf.extend(bytes(-len(buf)%4))
g['buffers'] = [dict(byteLength=len(buf))]
hdr = json.dumps(g,separators=(',',':')).encode()
hdr += b' '*(-len(hdr)%4)
Path(sys.argv[2]).write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(hdr)+len(buf),len(hdr),b'JSON')+hdr+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
print('Dimensions',np.ptp(P,axis=0).round(3),'m. Rest height',round(frames[0][2][1],3))
