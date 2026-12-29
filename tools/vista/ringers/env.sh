# paths used by every script here: the glassworks' own (tools/vista/glassworks/env.sh), with folders of this place in the work folder. Nothing in it is committed
source "$(dirname "${BASH_SOURCE[0]}")/../glassworks/env.sh";export R="$W/ringers";mkdir -p $R/raw $R/paint $R/tex
