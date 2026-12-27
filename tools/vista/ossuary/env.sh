# Paths used by every script here. The work folder holds downloads, the raw models and everything in between; it is never committed. Set W or PY beforehand to use others.
export W="${W:-A:/ProjectBlessed/tmp/ilse}"
export PY="${PY:-$W/venv/Scripts/python.exe}"     # numpy scipy shapely trimesh embreex pillow opencv-python-headless
export TEMP=$W TMP=$W TMPDIR=$W OMP_NUM_THREADS=6 OPENBLAS_NUM_THREADS=2
