# paths used by every script here (the work folder holds downloads and intermediate files, never committed). Set W or BL beforehand to use others
export W="${W:-$(cygpath -m "$LOCALAPPDATA")/Temp/bram}"
export BL="${BL:-/a/Program Files (x86)/steamexec/steamapps/common/Blender/blender.exe}"
export PY=$W/venv/Scripts/python.exe
