"""Plays the level inside the editor's own viewport (never a new window) and photographs the game cameras.
play.py start | stop | shot [-o folder] [-w seconds] [-r WxH] View... | cmd "console command" """
import json, os, sys, time; import ue
from import_mesh import OT, SC, AC
E = 'EditorToolset.EditorAppToolset'; HERE = os.path.dirname(os.path.abspath(__file__)); LOOK = os.path.normpath(HERE + '/../Vista/Saved/Looks').replace('\\', '/')
PERF = {'refPath': '/Script/UnrealEd.Default__EditorPerformanceSettings'}
def throttle(on): ue.call(OT, 'set_properties', dict(instance=PERF, values=json.dumps(dict(bThrottleCPUWhenNotForeground=on))))   # session only, put back by stop()
def running(): return ue.call(E, 'IsPIERunning', {})
def rig():
    a = [x['refPath'] for x in ue.call(SC, 'find_actors', dict(name='Game_Camera', tag='', collision_channels=[]))][0]
    return {'refPath': a if 'UEDPIE' in a else a.replace('/Game/Maps/Shrine.', '/Game/Maps/UEDPIE_0_Shrine.')}
def tell(**k): return ue.call(OT, 'set_properties', dict(instance=rig(), values=json.dumps(k)))
PLAYSET = {'refPath': '/Script/UnrealEd.Default__LevelEditorPlaySettings'}
def audible(on): ue.call(OT, 'set_properties', dict(instance=PLAYSET, values=json.dumps(dict(EnableGameSound=on))))      # play sessions of these tools are silent; stop() puts the setting back
def start(warm=4.0, sound=False):
    import shutil
    if shutil.disk_usage('C:/').free < 5e9: raise SystemExit('C: has less than 5 GB free, not playing now')
    throttle(False)
    if not running(): audible(sound); ue.call(E, 'StartPIE', dict(options=dict(bSimulate=False, playMode='PlayMode_InViewPort', warmupSeconds=warm)), 300)
def stop():
    if running(): ue.call(E, 'StopPIE', {})
    audible(True); throttle(True)
def cmd(c): tell(Command=c); time.sleep(.4)
def shot(views, out=LOOK, wait=4.0, res='2560x1440'):
    for v in views:
        f = f'{out}/{v.lower()}.png'
        if os.path.exists(f): os.remove(f)
        tell(View=v); time.sleep(wait); tell(Command=f'HighResShot {res} filename="{f}"'); t = time.time()
        while not (os.path.exists(f) and os.path.getsize(f) > 1000) and time.time() - t < 60: time.sleep(.5)
        time.sleep(.6); print(f, os.path.exists(f), round(time.time() - t, 1), 's', flush=True)
if __name__ == '__main__':
    c, a = sys.argv[1], sys.argv[2:]
    if c == 'start': start()
    elif c == 'stop': stop()
    elif c == 'cmd': [cmd(x) for x in a]
    else:
        o = {}
        while a and a[0][0] == '-': o[a[0][1]] = a[1]; a = a[2:]
        was = running(); start()
        try: shot(a, os.path.abspath(o['o']).replace('\\', '/') if 'o' in o else LOOK, float(o.get('w', 4)), o.get('r', '2560x1440'))
        finally:
            if not was: stop()
