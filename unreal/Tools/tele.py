"""During a play session: tele.py x y yaw  puts the figure there (cm; the ground is found by falling a little)"""
import sys, ue
from import_mesh import SC, AC, X
def tele(x, y, yaw, z=100): a = ue.call(SC, 'find_actors', dict(name='Traveller', tag='', collision_channels=[]))[0]; ue.call(AC, 'set_actor_transform', dict(actor=a, xform=X((x, y, z), yaw)))
if __name__ == '__main__': tele(*map(float, sys.argv[1:]))
