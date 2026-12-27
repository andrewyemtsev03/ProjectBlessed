# paths used by every script here (the work folder holds downloads and intermediate files, never committed). Set W, BL or PY beforehand to use others
export W="${W:-A:/ProjectBlessed/tmp/corin}"
export BL="${BL:-/a/Program Files (x86)/steamexec/steamapps/common/Blender/blender.exe}"
export PY="${PY:-$W/venv/Scripts/python.exe}"
export TEMP=$W/t TMP=$W/t TMPDIR=$W/t npm_config_cache=$W/npm UV_CACHE_DIR=$W/uv OMP_NUM_THREADS=6 OPENBLAS_NUM_THREADS=2;mkdir -p $W/t
