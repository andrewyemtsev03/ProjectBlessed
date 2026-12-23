"""Anatomical controls for Project Blessed's specific Meshy 7.5 prisoner.
Coordinates are hub-relative metres. X points out of the wheel, -Z to image right.
"""
from math import sin, cos, tau
import numpy as np

# Each joint's origin in sculpt space. The restraints and spokes stay on Rim.
JOINTS = [
    ('Rim', -1, (0, 0, 0)),
    ('Ribs', 0, (.235, .24, -.047)),
    ('Neck', 1, (.335, .64, -.18)),
    ('Mandible', 2, (.371, .715, -.196)),
    ('Locks', 2, (.319, .738, -.166)),
    ('Shoulder_R', 1, (.287, .524, .088)),
    ('Shoulder_L', 1, (.27, .489, -.274)),
    ('Elbow_R', 0, (.229, .617, .37)),
    ('Elbow_L', 0, (.213, .572, -.511)),
    ('Knee_L', 0, (.36, -.24, -.293)),
]
CYCLE = 8.8

def smooth(x, lo, hi):
    v = np.clip((x-lo)/(hi-lo), 0, 1)
    return v*v*(3-2*v)


def sculpt(points, faces, normals):
    # Work on the welded surface so a texture seam cannot unzip under tension.
    p, inv = np.unique(points, axis=0, return_inverse=True)
    inv = inv.ravel()
    f = inv[faces]
    a = f.ravel()
    b = f[:,[1,2,0]].ravel()
    length = np.linalg.norm(p[a]-p[b], axis=1)
    weight = 1/np.maximum(.005, length)
    degree = np.bincount(a, weight, minlength=len(p))+np.bincount(b, weight, minlength=len(p))
    def blur(v, count):
        for _ in range(count):
            total = np.bincount(a, v[b]*weight, minlength=len(p))+np.bincount(b, v[a]*weight, minlength=len(p))
            v = .36*v + .64*total/np.maximum(degree, 1.e-9)
        return v

    x,y,z = p.T
    s = -z
    radius = np.hypot(s,y)
    # Limit the mobile surface to the front of the spoke plane. The hub, hanging
    # cloth, both hands, wrists and the entire tread are hard constraints.
    # The top of the scalp extends behind the spoke plane. Include the hair
    # between the vertical and diagonal beams, easing to zero at the timber.
    cap = smooth(y,.56,.696)*smooth(y,.94,.91)*smooth(s,-.119,.057)*smooth(s,.426,.326)
    clear = smooth(s,.055,.12)*smooth(.454*y-s,.057,.127)
    gap = np.maximum(clear*smooth(x,-.043,.023), smooth(x,.138,.173))
    front = smooth(x,.129,.189)*smooth(radius,.965,.806)
    front = np.maximum(front, cap*gap)
    lock = (front<=0)|(radius>=.965)
    skull = smooth(s,-.088,.057)*smooth(s,.43,.32)*smooth(y,.56,.663)
    hair = smooth(y,.53,.646)*smooth(s,-.16,-.05)*smooth(s,.41,.354)*smooth(x,.25,.17)
    hair *= np.maximum(smooth(s,.14,.048),smooth(s,.252,.34))
    crown = np.maximum(skull,hair)
    torso = smooth(y,-.02,.37)*smooth(abs(s-.067),.455,.21)
    upper = smooth(y,.26,.51)*smooth(y,.86,.725)
    arm_r = smooth(-s,-.018,.173)*upper
    arm_l = smooth(s,.19,.364)*upper
    arm = np.maximum(arm_r,arm_l)
    elbow = np.maximum(smooth(-s,.134,.495),smooth(s,.312,.612))
    knee = smooth(x,.25,.412)*smooth(-y,.115,.338)*smooth(-y,.685,.442)*smooth(s,.195,.37)

    # Bow him forward from his belt. Pitch the head down so the jaw clears
    # the chest and the crown projects past the top of the sternum.
    body = np.maximum(torso,arm*(1-.7*elbow))
    reach = .113*body + (.133-.113*body)*crown
    depth = reach + .026*torso*smooth(x,.26,.335) + .035*arm*elbow
    depth += .036*np.exp(-((y-.443)/.089)**2)*smooth(x,.247,.32)*torso
    pitch = -.24*crown
    new = p.copy()
    new[:,0] += front*(depth+(np.cos(pitch)-1)*(x-.205)-np.sin(pitch)*(y-.632))
    new[:,1] += front*(np.sin(pitch)*(x-.205)+(np.cos(pitch)-1)*(y-.632)+.018*body)
    new[:,2] += front*(.043*(z+.07)*torso*(1-crown))
    for k in range(3):
        new[:,k] = p[:,k] + blur(new[:,k]-p[:,k],3)
    new[lock] = p[lock]

    # Lower lip, chin and jaw hinge. The upper teeth stay on the skull.
    lip = .715+.09*(s-.24)
    mandible = smooth(y,lip+.009,lip-.01)*smooth(x,.234,.307)*smooth(y,.558,.647)
    mandible *= smooth(s,.104,.198)*smooth(s,.333,.281)
    w = np.zeros((len(p),len(JOINTS)))
    w[:,3] = mandible
    w[:,4] = hair*(1-mandible)*smooth(y,.864,.663)*.69
    w[:,2] = np.maximum(0,crown-w[:,3]-w[:,4])
    rest = np.maximum(0,1-w.sum(1))
    w[:,5] = rest*arm_r*(1-elbow)
    w[:,6] = rest*arm_l*(1-elbow)
    w[:,7] = rest*arm_r*elbow
    w[:,8] = rest*arm_l*elbow
    w[:,1] = rest*(1-arm)*torso
    w[:,9] = knee
    for i in range(1,len(JOINTS)):
        w[:,i] = blur(w[:,i]*front, 1 if i==3 else 3)
    w[lock] = 0
    w[:,0] = np.maximum(0,1-w.sum(1))
    indices = np.argsort(-w,axis=1)[:,:4]
    values = np.take_along_axis(w,indices,axis=1)
    values /= values.sum(1,keepdims=True)

    # Transport the original split normals by the rotation of the local surface.
    def area_normals(vertices):
        u,v,t = vertices[f].transpose(1,0,2)
        face = np.cross(v-u,t-u)
        result = np.stack([np.bincount(a,np.repeat(col,3),minlength=len(p)) for col in face.T],1)
        return result/np.maximum(1e-12,np.linalg.norm(result,axis=1,keepdims=True))
    before,after = area_normals(p),area_normals(new)
    axis = np.cross(before,after)[inv]
    rotated = np.cross(axis,normals)
    normal = normals + rotated + np.cross(axis,rotated)/np.maximum(.01,1+(before*after).sum(1)[inv,None])
    normal /= np.maximum(1e-8,np.linalg.norm(normal,axis=1,keepdims=True))
    return new[inv],normal,indices[inv],values[inv]

def quat(x=0,y=0,z=0):
    sx,sy,sz = sin(x/2),sin(y/2),sin(z/2)
    cx,cy,cz = cos(x/2),cos(y/2),cos(z/2)
    return [sx*cy*cz+cx*sy*sz, cx*sy*cz-sx*cy*sz, cx*cy*sz+sx*sy*cz, cx*cy*cz-sx*sy*sz]


def curve(t, *points):
    if t <= points[0][0]:
        return points[0][1]
    for (a,x),(b,y) in zip(points,points[1:]):
        if t <= b:
            u = (t-a)/(b-a)
            return x+(y-x)*u*u*(3-2*u)
    return points[-1][1]


def effort(t, attack):
    if attack:
        brace = curve(t,(0,0),(.32,.41),(.72,-.33),(1.04,.93),(1.26,.38),(1.94,-.18),
                      (2.19,-.31),(2.29,1.04),(2.53,-.52),(2.78,.16),(3.1,-.11),(3.82,0))
        turn = curve(t,(0,0),(.53,-.91),(.94,.52),(1.42,.3),(2.16,-.38),(2.36,.67),(2.8,-.23),(3.82,0))
        tilt = curve(t,(0,0),(.6,-.54),(1.08,.5),(1.42,-.32),(2.2,.28),(2.32,-.94),(2.59,.26),(3.04,-.4),(3.82,0))
        breath = curve(t,(0,0),(.79,1),(1.38,-.52),(2.22,-.63),(2.48,.32),(2.97,-.86),(3.38,.46),(3.82,0))
        shout = curve(t,(0,0),(.63,-.53),(1.09,1),(1.47,.1),(2.17,-.25),(2.32,.91),(2.86,-.44),(3.82,0))
    else:
        t %= CYCLE
        # Two shallow inhalations, a long fight against one cuff, then exhaustion.
        breath = curve(t,(0,0),(.66,1),(1.39,-.75),(1.82,.48),(2.02,.16),(2.41,1),
                       (3.12,-.48),(3.86,.64),(4.68,-.91),(5.37,.8),(6.11,-.62),
                       (6.68,.41),(7.11,.09),(7.39,.55),(8.25,-.85),(CYCLE,0))
        brace = curve(t,(0,0),(.69,.24),(1.48,-.46),(2.16,-.24),(2.46,.95),(2.69,.71),
                      (2.85,1),(3.41,-.45),(4.27,-.63),(5.14,.15),(6.26,-.25),
                      (6.71,.48),(7.06,.19),(7.32,.68),(7.94,-.32),(CYCLE,0))
        turn = curve(t,(0,0),(.83,-.58),(1.8,-.42),(2.23,-.94),(2.65,-.62),(3.39,.42),
                     (4.1,.6),(5.15,.26),(5.61,-.19),(6.53,-.44),(6.92,.21),(7.46,.54),(8.35,.36),(CYCLE,0))
        tilt = curve(t,(0,0),(.68,.13),(1.52,-.68),(2.18,-.38),(2.61,.58),(2.76,.47),(2.95,.68),
                     (3.57,-.64),(4.26,-1),(5.24,-.42),(6.33,-.58),(6.91,-.16),(7.41,.42),(8.12,-.34),(CYCLE,0))
        shout = curve(t,(0,0),(.85,.51),(1.49,-.66),(2.12,-.47),(2.54,.94),(2.69,.6),(2.92,1),
                      (3.49,-.34),(4.47,-.84),(5.3,.31),(6.01,-.32),(6.67,.22),(7.1,-.32),(7.46,.63),(8.2,-.4),(CYCLE,0))
    return breath,brace,turn,tilt,shout


def pose(t, attack):
    breath, strain, turn, tilt, shout = effort(t,attack)
    lag = effort(t-.105,attack)
    if attack:
        # The motion preceding the idle seam must carry into both ends of
        # the roll, including the trailing hair and raised knee.
        edge = curve(t, (0,1),(.16,0),(3.63,0),(3.82,1))
        rest = effort(-.105,False)
        lag = tuple(a+(b-a)*edge for a,b in zip(lag,rest))
    # Bracing leads with the rib cage. The head follows, then the hair.
    drag = lag[1]-strain
    tremor = sin(39*t)*max(0,strain-.34)
    twist = turn*.086
    roll = .048*turn+.032*strain
    lift = .017*breath+.027*strain
    push = .021*breath+.046*strain+.004*tremor
    return {
        (1,'translation'):(push,lift,-.017*turn),
        (1,'rotation'):quat(roll,twist,-.031*breath-.035*strain),
        (1,'scale'):[1+.062*breath+.026*strain,1+.016*breath,1+.036*breath],
        (2,'translation'):(.012*breath+.024*strain+.025*drag,.009*breath+.014*lag[1],-.013*turn),
        (2,'rotation'):quat(.12*turn+.11*tilt+.016*tremor,.38*turn+.095*lag[2],
                            -.114+.465*tilt+.045*breath+.05*drag+.023*tremor),
        (3,'rotation'):quat(0,0,.036-.092*shout-.012*tremor),
        (4,'rotation'):quat(.17*(turn-lag[2]),.22*(lag[2]-turn),.39*(lag[3]-tilt)+.06*breath),
        (5,'translation'):(.014*strain-.033*turn,.041*strain-.021*turn,.013*strain),
        (5,'rotation'):quat(-.116*strain,.075*turn,-.07*strain),
        (6,'translation'):(.014*strain+.038*turn,-.016*strain+.039*turn,-.012*strain),
        (6,'rotation'):quat(-.056*strain,-.094*turn,.072*turn),
        (7,'translation'):(.046*strain-.027*turn,.014*breath+.029*strain,.009*strain),
        (8,'translation'):(.031*strain+.027*turn,.019*breath-.017*strain,-.013*turn),
        (9,'translation'):(.034*lag[1],.043*lag[1]+.011*breath,.011*turn),
        (9,'rotation'):quat(.049*lag[1],-.05*turn,.04*strain),
    }


def attach(g, track, indices, weights):
    nodes = g['nodes']
    ids = [2]
    # Rigid wheel motion remains the common parent of every joint.
    del nodes[2]['mesh']
    for name,parent,origin in JOINTS[1:]:
        offset = np.subtract(origin, JOINTS[parent][2])
        nodes[ids[parent]].setdefault('children',[]).append(len(nodes))
        ids.append(len(nodes))
        nodes.append(dict(name=name,translation=offset.tolist()))
    # Keep the mesh and skeleton under Track so cached mesh-local bounds
    # travel with the roll, including when the camera follows the endpoint.
    nodes[0]['children'].append(len(nodes))
    nodes.append(dict(name='Prisoner',mesh=0,skin=0))
    ibm = np.tile(np.eye(4),(len(ids),1,1))
    ibm[:,3,:3] = -np.array([p for _,_,p in JOINTS])
    bind = track(ibm)
    g['skins'] = [dict(skeleton=2,joints=ids,inverseBindMatrices=bind)]
    attrs = g['meshes'][0]['primitives'][0]['attributes']
    attrs.update(JOINTS_0=track(indices, True),WEIGHTS_0=track(weights))
    idle = dict(name='Captive',channels=[],samplers=[])
    g['animations'].append(idle)
    for clip,seconds,attack in [(idle,CYCLE,False),(g['animations'][0],3.82,True)]:
        times = np.linspace(0,seconds,round(seconds*50)+1)
        inp = track(times)
        frames = [pose(t,attack) for t in times]
        for key in frames[0]:
            index,path = key
            out = np.array([frame[key] for frame in frames])
            if path == 'translation':
                out += nodes[ids[index]]['translation']
            clip['channels'].append(dict(sampler=len(clip['samplers']),target=dict(node=ids[index],path=path)))
            clip['samplers'].append(dict(input=inp,output=track(out)))
