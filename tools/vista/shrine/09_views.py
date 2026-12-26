import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
bpy.ops.wm.open_mainfile(filepath=f'{W}/scene.blend');gpu()
V=dict(layout=((2,21.94,20.59),None,48,34),down=((-1.2,9,3.6),(-2.6,-14,4.2),0,50),stairs=((8.3,1.2,11.2),(8.4,-2.4,5.4),0,40),stairs2=((14.5,3.5,16.5),(9.5,-3,7),0,34),floor=((-6.0,3.6,.3),(-8.0,0,-4.0),0,42),shrine=((-3,7,9),(-8.5,0,-4),0,40),path_game=((9.3,9.5,17.5),(9.3,-2.6,6.4),0,34),ice=((-9.5,3.5,13),(-8.5,-3.2,1.5),0,40),gorge=((3,17,12),(16,-10,-26),0,45),left=((-10,10,14),(-11,-3,0),0,45),top=((2,60,2),(2,0,1.99),0,45),hill=((13,9,14),(14,-1,3),0,40))
a=args();out=a[0];w=int(a[1]);spp=int(a[2])
for n in a[3:]:
    p,t,pi,f=V[n]
    camera(p,t,pi,f);shoot(f'{out}/{n}.jpg',w,int(w*.5628),spp)
