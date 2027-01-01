# After the unwrap: a strip at the right edge of the pictures is kept free, for the blades of the coat (8_dump.py, 7_paint.py).   python 5_strip.py W
import sys,numpy as np;W=sys.argv[1]+'/';L=dict(np.load(W+'low.npz'));L['uv']=L['uv']*[.965,.965] if L['uv'].max()>.97 else L['uv'];L['uv']=L['uv'].astype('f4');np.savez(W+'low.npz',**L);print('strip free from',L['uv'].max(0))
