# The Sun Cat from nothing to the file the game loads:   bash suncat/build.sh W [coat]   W: any work folder; coat: only its colours and what is put on. PY, HERO_MODULES as in ../README.md
#   KIND=suncats HEAVY=.4 bash suncat/build.sh W2     the light cats of the pack: the same sculpt with less weight on it, about a quarter of the triangles, pictures of half the size. A work folder of their own
set -e;[ -z "$KIND" ]&&{ N=11500;FAR=6000;}||{ N=2900;FAR=1500;};D=$(cd "$(dirname "$0")/.."&&pwd);W=$1;PY=${PY:-python}
if [ "$2" != coat ];then $PY $D/suncat/1_sculpt.py $W;$PY -c "import sys,numpy as np;np.load(sys.argv[1]+'/mid.npz')['n'].tofile(sys.argv[1]+'/mid_n.bin')" $W;node $D/thin.mjs $W mid thin 130000;$PY $D/suncat/2_rig.py $W;node $D/thin.mjs $W thin near $N '[[2,1.0,1.55,2.4],[1,-0.1,0.16,1.7]]';fi
$PY $D/suncat/3_coat.py $W;[ -z "$KIND" ]||$PY -c "import sys;from PIL import Image
for k in('color','normal','orm'):f=sys.argv[1]+'_'+k+'.png';i=Image.open(f);i.resize((i.width//2,i.height//2),Image.LANCZOS).save(f)" $W/$KIND;FOE_DIR=world/foes node $D/../shore-foes/9_pack.mjs $W $FAR
