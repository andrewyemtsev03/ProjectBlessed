# paths used by every script here. The work folder holds downloads and intermediate files and is never committed. Set W or PY beforehand to use others
export W="${W:-A:/ProjectBlessed/tmp/naima}"
export PY="${PY:-$W/venv/Scripts/python.exe}"
export TEMP=$W TMP=$W TMPDIR=$W npm_config_cache=$W/npm OMP_NUM_THREADS=4 OPENBLAS_NUM_THREADS=2 PYTHONDONTWRITEBYTECODE=1
