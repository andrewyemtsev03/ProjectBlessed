"""Contact sheet of a film: frames.py film.mp4 out.png t0 step n [x y w h]"""
import subprocess, sys, imageio_ffmpeg, io
from PIL import Image
f, o = sys.argv[1:3]; t0, st, n = float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5]); C = list(map(int, sys.argv[6:10])); I = []
for k in range(n):
    d = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-loglevel', 'error', '-ss', str(t0 + k * st), '-i', f, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True).stdout; i = Image.open(io.BytesIO(d)).convert('RGB'); I.append(i.crop((C[0], C[1], C[0] + C[2], C[1] + C[3])) if C else i.resize((960, i.height * 960 // i.width)))
c = 2 if n <= 4 else 3; w, h = I[0].size; S = Image.new('RGB', (w * c, h * ((n + c - 1) // c))); [S.paste(i, (k % c * w, k // c * h)) for k, i in enumerate(I)]; S.save(o)
