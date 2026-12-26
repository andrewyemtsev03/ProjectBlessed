"""Look from anywhere during a play session: peek.py name x y z tx ty tz fov (cm). With 'hero' for the target, x y z and tx ty tz count from the figure. Borrows the Mood camera of the play session only."""
import json, math, sys, time, ue, play
from import_mesh import OT, SC, AC
def peek(name, p, t, fov, res='1920x1080', wait=3.0, hero=False):
    if hero: h = [a for a in ue.call(SC, 'find_actors', dict(name='Traveller', tag='', collision_channels=[]))][0]; l = ue.call(AC, 'get_actor_transform', dict(actor=h))['location']; p = [p[i] + l[k] for i, k in enumerate('xyz')]; t = [t[i] + l[k] for i, k in enumerate('xyz')]
    a = ue.call(SC, 'find_actors', dict(name='', tag='Mood', collision_channels=[]))[0]; d = [b - c for b, c in zip(t, p)]
    ue.call(AC, 'set_actor_transform', dict(actor=a, xform=dict(location=dict(x=p[0], y=p[1], z=p[2]), rotation=dict(roll=0, yaw=math.degrees(math.atan2(d[1], d[0])), pitch=math.degrees(math.atan2(d[2], math.hypot(d[0], d[1])))), scale=dict(x=1, y=1, z=1))))
    c = ue.call(AC, 'get_components', dict(actor=a, component_type={'refPath': '/Script/Engine.CameraComponent'}))[0]; ue.call(OT, 'set_properties', dict(instance=c, values=json.dumps(dict(FieldOfView=float(fov)))))
    play.shot(['Mood'], wait=wait, res=res); import shutil; shutil.copy(play.LOOK + '/mood.png', f'{play.LOOK}/{name}.png')
if __name__ == '__main__': A = [float(x) for x in sys.argv[2:9]]; peek(sys.argv[1], A[:3], A[3:6], A[6], hero='hero' in sys.argv)
