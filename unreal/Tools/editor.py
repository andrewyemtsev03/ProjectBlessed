"""One hidden Unreal Editor for work out of sight: no window, no sound on the speakers (the mixer still runs and can be recorded).
editor.py start | stop | who.   start refuses while any other Unreal Editor runs; stop ends only the one started here."""
import json, os, subprocess, sys, time, ue
HERE = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.normpath(HERE + '/../Vista/Vista.uproject'); EXE = 'A:/Epic Games/UE_5.8/Engine/Binaries/Win64/UnrealEditor.exe'; MARK = ue.TMP + '/editor.pid'
def running():
    r = subprocess.run(['tasklist', '/fi', 'imagename eq UnrealEditor.exe', '/fo', 'csv', '/nh'], capture_output=True, text=True).stdout
    return [int(l.split('","')[1]) for l in r.splitlines() if l.startswith('"UnrealEditor')]
def mine():
    try: p = int(open(MARK).read())
    except (OSError, ValueError): return None
    return p if p in running() else None
def alive():
    try: ue.rpc('tools/list', timeout=5); return True
    except Exception: ue._sid = None; return False
def start(*extra):
    r = running()
    if r: raise SystemExit(f'an editor is already open: {r}')
    p = subprocess.Popen([EXE, PROJ, '-RenderOffscreen', '-DeterministicAudio', '-nosplash', '-unattended', '-NoLiveCoding', '-ResX=1920', '-ResY=1080', *extra], creationflags=0x00000008 | 0x00000200 | 0x01000000, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, close_fds=True)
    open(MARK, 'w').write(str(p.pid)); print('started', p.pid)
def stop():
    p = mine()
    if not p: print('none of mine is running'); return
    try: ue.call('EditorToolset.EditorAppToolset', 'StopPIE', {})
    except Exception: pass
    subprocess.run(['taskkill', '/pid', str(p)], capture_output=True); t = time.time()
    while mine() and time.time() - t < 25: time.sleep(1)
    if mine(): subprocess.run(['taskkill', '/f', '/pid', str(p)], capture_output=True)
    print('stopped', p)
if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'start': start(*sys.argv[2:])
    elif c == 'stop': stop()
    else: print('running', running(), 'mine', mine(), 'answers', alive())
