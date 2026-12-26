"""Frame times in the running play session: speed.py [screen percentage ...]. Reads Unreal's own CSV profile."""
import csv, glob, os, statistics as st, sys, time, play
D = os.path.normpath(play.HERE + '/../Vista/Saved/Profiling/CSV')
def one(sp, view):
    play.cmd(f'r.ScreenPercentage {sp}'); play.tell(View=view); time.sleep(4); had = set(glob.glob(D + '/*.csv')); play.cmd('CsvProfile Start'); time.sleep(6); play.cmd('CsvProfile Stop'); t = time.time(); new = []
    while not new and time.time() - t < 20: time.sleep(1); new = [f for f in glob.glob(D + '/*.csv') if f not in had]
    time.sleep(1); R = list(csv.reader(open(new[0], encoding='utf8', errors='replace'))); H = R[0]; rows = [r for r in R[1:] if len(r) >= len(H) - 2 and r[0] != 'EVENTS' and not r[0].startswith('[')]
    o = {}
    for k in ('FrameTime', 'GPUTime', 'GameThreadTime', 'RenderThreadTime'):
        if k in H:
            i = H.index(k); v = [float(r[i]) for r in rows[5:] if i < len(r) and r[i].replace('.', '', 1).isdigit()]
            if v: o[k] = (round(st.median(v), 1), round(sorted(v)[int(len(v) * .95)], 1))
    print(f'{view} at {sp}%', len(rows), 'frames', o, 'median fps', round(1000 / o['FrameTime'][0]) if 'FrameTime' in o else '', flush=True)
if __name__ == '__main__':
    play.start(2); play.cmd('t.MaxFPS 0')
    try: [one(a, v) for a in (sys.argv[1:] or ['56']) for v in ('Game', 'Blueprint')]
    finally: play.cmd('r.ScreenPercentage 0'); play.stop()   # 0 = the engine's own choice, what the owner plays with
