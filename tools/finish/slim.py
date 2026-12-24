# slim.py: stores the pictures inside a glb as webp. Same model, a fraction of the download. python3 tools/finish/slim.py file.glb ...
import io, json, struct, sys
from PIL import Image
for f in sys.argv[1:]:
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); o = 28 + n; V = J['bufferViews']; img = {q['bufferView']: q for q in J['images'] if q['mimeType'] != 'image/webp'}
    if not img: print(f, 'is slim'); continue
    out = b''
    for i, v in enumerate(V):
        d = b[o + v.get('byteOffset', 0):o + v.get('byteOffset', 0) + v['byteLength']]
        if i in img: q = io.BytesIO(); Image.open(io.BytesIO(d)).convert('RGB').save(q, 'webp', quality=90, method=6); d = q.getvalue(); img[i]['mimeType'] = 'image/webp'
        out += b'\0' * (-len(out) % 4); v['byteOffset'] = len(out); v['byteLength'] = len(d); out += d
    for t in J['textures']:
        if 'source' in t: t['extensions'] = {**t.get('extensions', {}), 'EXT_texture_webp': {'source': t.pop('source')}}
    for k in ('extensionsUsed', 'extensionsRequired'): J[k] = sorted({*J.get(k, []), 'EXT_texture_webp'})
    out += b'\0' * (-len(out) % 4); J['buffers'][0]['byteLength'] = len(out); j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(f, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(out)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(out), b'BIN\0') + out); print(f, len(b) // 1000, '->', (28 + len(j) + len(out)) // 1000, 'KB')
