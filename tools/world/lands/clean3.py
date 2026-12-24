import sys;sys.path.insert(0,'/home/claude/work/lab/two');from mend2 import *
def many(*L):
    K=np.zeros((PH,PW),np.uint8)
    for P in L:cv2.fillPoly(K,[np.array(P)],255)
    return K
LINEN=dict(l1=[(1580,1790),(1865,1800),(1865,1875),(1700,1885),(1580,1870)],l2=[(2305,1800),(2420,1772),(2535,1770),(2535,1850),(2400,1890),(2305,1892)],veil=[(2010,1868),(2130,1915),(2300,1945),(2440,1908),(2425,2098),(2330,2112),(2150,2066),(2015,2036)],l4=[(1778,2078),(1988,2072),(1988,2148),(1778,2148)],l5=[(2340,2165),(2530,2112),(2558,2118),(2558,2192),(2340,2248)],l6=[(1840,2262),(1870,2262),(2000,2296),(2000,2368),(1840,2335)],l7=[(1575,2322),(1610,2322),(1802,2355),(1802,2452),(1690,2455),(1575,2400)],l8=[(1895,2425),(2150,2415),(2192,2415),(2192,2495),(2050,2532),(1895,2512)],l9=[(2235,2310),(2270,2310),(2525,2352),(2525,2442),(2420,2435),(2235,2388)])
URNS=dict(u0=[(2945,1062),(3015,1062),(3015,1098),(2945,1098)],u0b=[(3230,1008),(3360,1000),(3360,1032),(3235,1042)],u1=[(3150,1092),(3230,1105),(3254,1180),(3215,1235),(3145,1238),(3188,1165)],u2=[(3645,1025),(3560,1020),(3440,1040),(3330,1078),(3255,1155),(3218,1262),(3245,1300),(3312,1305),(3300,1240),(3310,1180),(3370,1122),(3450,1088),(3560,1066),(3645,1064)],u3=[(3852,1026),(3990,1034),(4096,1062),(4096,1155),(3985,1150),(3962,1098),(3858,1080)],u4=[(3884,1305),(4096,1230),(4096,1430),(3995,1372),(3900,1352)],u5=[(4075,1425),(4096,1425),(4096,1660),(3960,1650),(3945,1592),(4020,1505),(4072,1492)],u6=[(2568,1655),(2598,1596),(2650,1604),(2745,1685),(2735,1716),(2600,1706)])
C={
'shroud':(1300,1660,many(*LINEN.values()),'only the empty washing floor of dark wet river slabs with its narrow gutters, and the long warm broken reflections, which begin further up now and fade out upwards. NO linen, NO ropes, NO poles, NO lanterns. Between the two tall timber towers there is only the open wet floor, seen from above, with a warm glow lying on it.'),
'clay':(2560,850,many(*URNS.values()),'only empty ground: black trodden wet clay with a few faint tracks and soft reflections; next to a tiled floor its tiles end in an irregular broken edge. NO urns, nothing stands there.'),
'quarry':(1280,100,many([(1885,470),(1925,470),(1945,620),(1905,620)]),'only the empty sawn stone floor.'),
}
if __name__=='__main__':
    q=QC
    if sys.argv[1]=='run':
        with ThreadPoolExecutor(9) as e:list(e.map(lambda k:mend('cl_'+k[0],*C[k[0]],v=k[1],q=q),[(n,v) for n in(sys.argv[2:] or C) for v in('1','2','3')]))
        for n in(sys.argv[2:] or C):
            F=[cv2.imread(f'{D}/mend_cl_{n}_{v}/painted.png') for v in('1','2','3')];cv2.imwrite(f'/home/claude/work/shots/c_{n}.jpg',np.clip(np.hstack(F)*1.3,0,255).astype(np.uint8),[1,85])
    else:
        for a in sys.argv[2:]:n,v=a.split(':');take('cl_'+n,*C[n][:3],v)
