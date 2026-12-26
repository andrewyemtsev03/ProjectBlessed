"""Quick look through the editor viewport. shot.py name x y z pitch yaw | shot.py name cam"""
import base64, json, math, os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ue
OUT = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/../Vista/Saved/Looks'); os.makedirs(OUT, exist_ok=True)
CAMS = dict(blueprint=(200, 2059, 2194, -48, -90), game=(560, 1540, 1480, -50, -96), crevasse=(-150, 420, 640, -78, -70), wet=(-330, -250, 75, -4, -153), alcove=(-760, 40, 210, -4, -104), mood=(-420, 300, 210, -2, -118), top=(0, 0, 6000, -89.9, -90))
def look(name, cam, wait=3.0):
    import time; x, y, z, p, w = cam; E = 'EditorToolset.EditorAppToolset'; t = dict(location=dict(x=x, y=y, z=z), rotation=dict(pitch=p, yaw=w, roll=0), scale=dict(x=1, y=1, z=1)); ue.call(E, 'SetCameraTransform', dict(transform=t)); time.sleep(wait)
    r = ue.call(E, 'CaptureViewport', dict(captureTransform=t, annotations=dict(gridSpacing=0, gridExtent=0, gridHeight=0, maxLabelDistance=0, classFilter=None, maxLabels=0), bShowUI=False)); f = f'{OUT}/{name}.png'; open(f, 'wb').write(base64.b64decode(r['image']['data'])); from PIL import Image; im = Image.open(f); print(f, im.size, 'fov', r['cameraFOV'])
if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) > 5: look(a[0], [float(v) for v in a[1:6]], float(a[6]) if len(a) > 6 else 3)
    else: [look(n, CAMS[n]) for n in a]
