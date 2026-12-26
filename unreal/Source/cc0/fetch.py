"""Downloads the CC0 source materials of the Vista (Poly Haven, ambientCG) next to this file.
Run: "<UE_5.8>/Engine/Binaries/ThirdParty/Python3/Win64/python.exe" -I fetch.py"""
import concurrent.futures as cf, hashlib, json, pathlib, shutil, time, urllib.request, zipfile
HERE = pathlib.Path(__file__).resolve().parent
TEX = ["dark_rock_02", "lichen_rock", "rock_face_03", "snow_02", "snow_floor", "snow_field_aerial"]
MAPS = {"Diffuse": "jpg", "nor_dx": "jpg", "arm": "jpg", "Displacement": "png"}
SKY = "qwantani_dusk_2_puresky"
ICE = ["Ice002", "Ice003"]

def get(url):
    r = urllib.request.Request(url, headers={"User-Agent": "asset-fetch/1.0"})
    for wait in (2, 5, 10, None):
        try:
            return urllib.request.urlopen(r, timeout=60)
        except OSError:
            if wait is None:
                raise
            time.sleep(wait)

def save(job):
    url, dst, md5 = job
    dst.parent.mkdir(parents=True, exist_ok=True)
    if not (dst.exists() and md5 and hashlib.md5(dst.read_bytes()).hexdigest() == md5):
        tmp = dst.with_suffix(dst.suffix + ".part")
        with get(url) as r, open(tmp, "wb") as f:
            shutil.copyfileobj(r, f, 1 << 20)
        tmp.replace(dst)
    if md5 and hashlib.md5(dst.read_bytes()).hexdigest() != md5:
        raise SystemExit(f"checksum mismatch: {dst}")
    if dst.suffix == ".zip":
        with zipfile.ZipFile(dst) as z:
            z.extractall(dst.parent, [n for n in z.namelist() if n.endswith(".jpg")])
        dst.unlink()
    return dst

def files(a):
    return a, json.load(get(f"https://api.polyhaven.com/files/{a}"))

jobs = []
with cf.ThreadPoolExecutor(8) as ex:
    for a, f in ex.map(files, TEX + [SKY]):
        if a == SKY:
            e = f["hdri"]["4k"]["exr"]
            jobs.append((e["url"], HERE / a / f"{a}_4k.exr", e["md5"]))
            continue
        for m, ext in MAPS.items():
            if m not in f:
                print("missing map", a, m, "has", sorted(f)); continue
            e = f[m]["4k"][ext]
            jobs.append((e["url"], HERE / a / e["url"].rsplit("/", 1)[1], e["md5"]))
    for a in ICE:
        if any((HERE / a).glob("*_NormalDX.jpg")):
            print("ok", a); continue
        jobs.append((f"https://ambientcg.com/get?file={a}_4K-JPG.zip", HERE / a / f"{a}.zip", None))
    for d in ex.map(save, jobs):
        print("ok", d.relative_to(HERE))
