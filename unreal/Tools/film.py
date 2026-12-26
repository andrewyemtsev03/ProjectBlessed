"""Films the game camera: film.py name x,y [x,y ...] [-s seconds]. The figure starts at the first point and walks through the others. Every frame is 1/30 s of game time however long it takes to draw; frames go to Vista/Saved/Film and are deleted after encoding."""
import glob, json, math, os, shutil, subprocess, sys, time, ue, play, tele
from import_mesh import OT, SC, AC
ENG = {'refPath': '/Engine/Transient.UnrealEdEngine_0'}; SHOTS = os.path.normpath(play.HERE + '/../Vista/Saved/Screenshots/WindowsEditor')
def fixed(on): return ue.call(OT, 'set_properties', dict(instance=ENG, values=json.dumps(dict(bUseFixedFrameRate=on, FixedFrameRate=30.0))))
def frames(): return sorted(glob.glob(SHOTS + '/**/MovieFrame*', recursive=True))
def film(name, pts, secs, view='Game', limit=560):
    import imageio_ffmpeg; [os.remove(f) for f in frames()]
    play.start(2); a = ue.call(SC, 'find_actors', dict(name='Traveller', tag='', collision_channels=[]))[0]; d = (pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) if len(pts) > 1 else (-1, -.6)
    walk = lambda x, y: ue.call(OT, 'set_properties', dict(instance=a, values=json.dumps(dict(Walk=dict(X=x, Y=y, Z=0)))))
    tele.tele(*pts[0], math.degrees(math.atan2(d[1], d[0])), 0 if pts[0][0] > 500 else 100); play.tell(View=view); play.cmd('DisableAllScreenMessages'); play.shot([view], wait=2, res='3840x2160'); time.sleep(3)  # the picture before the film: the film is cut to the size of the last picture taken
    print('fixed', fixed(True)); play.cmd('r.DumpingMovie -1'); k = 1; t = time.time()
    try:
        while len(frames()) < secs * 30 and time.time() - t < limit:
            l = ue.call(AC, 'get_actor_transform', dict(actor=a))['location']
            if k < len(pts):
                dx, dy = pts[k][0] - l['x'], pts[k][1] - l['y']; n = math.hypot(dx, dy)
                if n < 45: k += 1; (walk(0, 0) if k == len(pts) else None); continue
                walk(.45 * dx / n, .45 * dy / n)
            time.sleep(.1)
    finally: walk(0, 0); play.cmd('r.DumpingMovie 0'); fixed(False); time.sleep(2)
    from PIL import Image; F = frames(); W, H = Image.open(F[0]).size; w, h = min(W, H * 16 // 9), min(H, W * 9 // 16); print(W, H, 'viewport,', len(F), 'frames in', round(time.time() - t), 's', 'reached point', k, 'of', len(pts)); out = os.path.normpath(play.HERE + f'/../Shots/{name}.mp4'); L = SHOTS + '/list.txt'
    open(L, 'w').write(''.join(f"file '{f.replace(chr(92), '/')}'\nduration 0.033333\n" for f in F))
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', L, '-vf', f'crop={w}:{h}:{(W - w) // 2}:{(H - h) // 2},scale=1920:1080:flags=lanczos', '-r', '30', '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-threads', '6', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], check=True)
    [os.remove(f) for f in F]; os.remove(L); print(out, os.path.getsize(out) // 1024, 'KB')
if __name__ == '__main__':
    A = sys.argv[1:]; s = 10.0; v = 'Game'
    if '-s' in A: i = A.index('-s'); s = float(A[i + 1]); del A[i:i + 2]
    if '-v' in A: i = A.index('-v'); v = A[i + 1]; del A[i:i + 2]
    film(A[0], [tuple(map(float, p.split(','))) for p in A[1:]], s, v)
