"""Walks the figure by itself in a play session and reports where it gets: walk.py x y [seconds]"""
import sys, time, json, ue, play
from import_mesh import SC, OT, AC
play.start(2); a = ue.call(SC, 'find_actors', dict(name='Traveller', tag='', collision_channels=[]))[0]; mv = {'refPath': a['refPath'] + '.CharMoveComp'}
def go(x, y, n):
    ue.call(OT, 'set_properties', dict(instance=a, values=json.dumps(dict(Walk=dict(X=x, Y=y, Z=0)))))
    for i in range(n): time.sleep(.7); l = ue.call(AC, 'get_actor_transform', dict(actor=a))['location']; p = json.loads(ue.call(OT, 'get_properties', dict(instance=mv, properties=['MovementMode']))); print([round(l[k]) for k in 'xyz'], p['MovementMode'])
    ue.call(OT, 'set_properties', dict(instance=a, values=json.dumps(dict(Walk=dict(X=0, Y=0, Z=0)))))
if __name__ == '__main__':
    A = list(map(float, sys.argv[1:])); 
    for i in range(0, len(A), 3): print('->', A[i:i+3]); go(A[i], A[i + 1], int(A[i + 2]))
    play.stop()
