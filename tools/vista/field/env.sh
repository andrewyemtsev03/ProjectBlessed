# paths used by every script here (the work folder holds downloads and intermediate files, never committed). Set W, BL or PY beforehand to use others
export W="${W:-A:/ProjectBlessed/tmp/bram}"
export BL="${BL:-/a/Program Files (x86)/steamexec/steamapps/common/Blender/blender.exe}"
export PY="${PY:-$(cygpath -m "$LOCALAPPDATA")/Temp/bram/venv/Scripts/python.exe}"
export TEMP=$W TMP=$W TMPDIR=$W npm_config_cache=$W/npm OMP_NUM_THREADS=6 OPENBLAS_NUM_THREADS=2
