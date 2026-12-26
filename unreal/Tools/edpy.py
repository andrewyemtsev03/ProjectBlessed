"""Runs a small Python file inside the open editor, once, right after a short play session (the only way to reach the editor's own Python from here).
edpy.py file.py      or from Python: run(source)   ->  the text the source left in `out`"""
import os, sys, time, ue, play
def run(src, wait=60):
    d = ue.TMP; f, o = d + '/ed.py', d + '/ed.out'; body = '\n'.join('        ' + l for l in src.strip('\n').splitlines()); os.path.exists(o) and os.remove(o)
    open(f, 'w', encoding='utf8').write(f'''import unreal, traceback
_n = [0]
def _go(dt):
    _n[0] += 1
    if _n[0] < 5 or unreal.get_editor_subsystem(unreal.LevelEditorSubsystem).is_in_play_in_editor(): return
    unreal.unregister_slate_post_tick_callback(_h); out = ''
    try:
{body}
    except Exception: out = 'FAILED ' + traceback.format_exc()
    open({o!r}, 'w', encoding='utf8').write(str(out))
_h = unreal.register_slate_post_tick_callback(_go)
''')
    was = play.running(); was or play.start(.5); play.cmd(f'py "{f}"'.replace('\\', '/')); time.sleep(.5); was or play.stop(); t = time.time()
    while not os.path.exists(o) and time.time() - t < wait: time.sleep(.3)
    time.sleep(.2); return open(o, encoding='utf8').read() if os.path.exists(o) else 'no answer'
def unload(folder='/Game/Shrine/Terrain'):
    """lets go of finished assets that the open level does not use"""
    return run(f'''
A = [a for a in unreal.EditorAssetLibrary.list_assets('{folder}', True, False)]
P = [p for p in (unreal.find_package(a.split('.')[0]) for a in A) if p]
r = unreal.EditorLoadingAndSavingUtils.unload_packages(P)
unreal.SystemLibrary.collect_garbage()
out = str(len(P)) + ' loaded, ' + str(r)''')
if __name__ == '__main__': print(run(open(sys.argv[1], encoding='utf8').read()) if len(sys.argv) > 1 else unload())
