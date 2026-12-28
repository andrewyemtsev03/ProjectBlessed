# Paints the three sheets of pictures. Read by build.py, with everything it knows: a hood, mantle, scarf | b the cape and the cloth over it | c iron, leather and bone.
# Every texel knows where on him it lies (P, metres), where on the cloth (uv, metres), how far from a cut edge (edge), how deep in a fold (ao) and whether it is rounded out or in (bend, 1/metre).
WOOL=photo('wool');IRON=photo('iron');BONE=photo('bone');WM=lum(WOOL).mean();IM=lum(IRON).mean();BM=lum(BONE).mean()
bell=lambda d,w:np.exp(-(d/w)**2)
def stitch(d,s,every=.0105,w=.0011):f=np.abs((s/every)%1-.5);return bell(d,w)*ss(.40,.28,f)
def sheet_of(s,keys):
    ps=[p for p in L if p['sheet']==s];size=pack(ps);H=raster(ps,keys);m=H['id']>=0;px=np.array([p['px']for p in ps],np.float32)[np.maximum(H['id'],0)];say('sheet',s,'side',round(size,2),'m, filled',round(m.mean()*100),'%');return ps,H,m,px
def on(m,H):return{k:v[m]for k,v in H.items()if k!='id'}
def back(m,v,z=0.):o=np.full(m.shape+v.shape[1:],z,np.float32);o[m]=v;return o
# patches sewn on by hand: kind, middle (u,v), half sizes, turned, colour against the cloth round it
PATCH=[(4,-.33,.52,.055,.075,.12,(.60,.52,.55)),(4,.24,.74,.070,.048,-.2,(1.25,1.0,.92)),(4,.02,.93,.05,.06,.3,(.45,.55,.62)),(5,.20,.24,.050,.042,.18,(.62,.60,.66)),(5,-.41,.33,.045,.060,-.1,(1.2,1.05,.95)),(1,-.27,-.07,.050,.042,.4,(.55,.50,.54)),(0,-.16,.30,.034,.040,.15,(.62,.55,.58)),(2,.02,-.24,.036,.030,-.2,(1.25,1.1,1.0))]
def weave(s):
    ps,H,m,px=sheet_of(s,['P','N','uv','ao','bend','edge','inside','thread','row','col','kind']);q=on(m,H);k=np.rint(q['kind']);u,v=q['uv'].T;P=q['P'];ao=np.clip(q['ao'],0,1);b=q['bend']
    n1=noise(P,9,1);n2=noise(P,38,2);n3=noise(P,120,3);nf=noise(np.stack([u*900,v*140,k*3],-1),1,4)
    A=smp(WOOL,u/.40+k*.37,v/.40+k*.21);B=smp(WOOL,(u*.8-v*.6)/.57+k*.11,(u*.6+v*.8)/.57+.4);w=ss(-.35,.35,n1+.4*n2)[:,None];c=mix(A,B,w);l=lum(c)/WM;c=c*(1-.45*(1-1/np.maximum(l,.25)))[:,None]
    tint=np.array([1.12,.62,.80,.42,.98,1.08,0,0,0,0])[k.astype(int)];c=c*tint[:,None]*(1+.16*n1+.09*n2)[:,None]*np.array([1.10,.40,.42])
    # seams of the panels the cloth was cut from: a turned-over ridge and a row of stitches on either side
    ang=np.arctan2(u,v);rad=np.hypot(u,v);sd=np.full(len(u),9.,np.float32);sl=v.copy()
    a=k==0;sd[a]=np.abs(u[a]);
    for x0 in(-.42,-.08,.31):a=k==4;sd[a]=np.minimum(sd[a],np.abs(u[a]-x0-.012*np.sin(v[a]*9)))
    for x0 in(-.22,.27):a=k==5;sd[a]=np.minimum(sd[a],np.abs(u[a]-x0-.010*np.sin(v[a]*11+1)))
    for t0 in(-2.35,-.95,2.2):
        a=(k==1)|(k==2);e=np.abs(np.angle(np.exp(1j*(ang[a]-t0))))*rad[a];sl[a]=np.where(e<sd[a],rad[a],sl[a]);sd[a]=np.minimum(sd[a],e)
    out=q['inside']<.3;ridge=ss(.0085,.0065,sd)*out;st=(stitch(sd-.0052,sl)+.0*sd)*out;groove=bell(sd,.0011)*out
    fold=np.zeros(len(u),np.float32)
    for nm in CREASE:
        a=np.flatnonzero((k==KIND[nm])&(q['thread']<.5));fold[a]=.6*crease(nm,q['col'][a],v[a]+.2,2.6)+.4*crease(nm,q['col'][a],v[a]+.2,5.)
    fold*=out*np.where((k==1)|(k==2),ss(0,.02,np.minimum(q['col'],1-q['col'])),1)# the ring closes at his back
    # hems. The opening of the hood and the scarf are finished with a turned hem; everything else is torn
    e=q['edge'];fine=(k==0)|(k==3);hem=fine*ss(.0185,.0165,e)*out;st=np.maximum(st,fine*out*np.maximum(stitch(e-.0145,np.where(k==0,u,u)),(k==0)*stitch(e-.0045,u,.008,.0009)));groove=np.maximum(groove,fine*out*bell(e-.0180,.0012))
    torn=(~fine)&(k<9);rag=torn*ss(.030,.0,e+.010*n2);fray=torn*ss(.0075,.001,e+.002*n3)
    pt=np.zeros(len(u),np.float32);pb=pt.copy();ps_=pt.copy();pc=np.ones((len(u),3),np.float32)
    for K,x0,y0,hx,hy,r,tc in PATCH:
        a=np.flatnonzero((k==K)&(np.abs(u-x0)<.13)&(np.abs(v-y0)<.13));x=(u[a]-x0)*np.cos(r)+(v[a]-y0)*np.sin(r);y=-(u[a]-x0)*np.sin(r)+(v[a]-y0)*np.cos(r);x=x+.003*np.sin(y*140+K);y=y+.003*np.sin(x*120+2*K);d=np.minimum(hx-np.abs(x),hy-np.abs(y));inn=ss(-.0004,.0008,d);pt[a]=np.maximum(pt[a],inn);pc[a]=mix(pc[a],np.array(tc,np.float32),inn[:,None]);al=np.where(hx-np.abs(x)<hy-np.abs(y),y,x);pb[a]=np.maximum(pb[a],bell(d,.0011));ps_[a]=np.maximum(ps_[a],ss(.0062,.0050,np.abs(d-.0008))*ss(.30,.18,np.abs((al/.0085)%1-.5)))
    c=c*pc;st=np.maximum(st,ps_)
    # the opening of the hood is bound with a darker strip, a finger wide, worn through where the hand takes it
    bind=(k==0)*ss(.0235,.0220,e)*out;c=mix(c,c*np.array([.36,.55,.60])*(1+.5*ss(.2,1.,n1+n2))[:,None],(bind*.85)[:,None]);groove=np.maximum(groove,(k==0)*out*bell(e-.0232,.0013))
    # what the road did: ridges rubbed pale, folds dark with soot, the torn rims stiff with dirt, the lowest hand's breadth of the cape in mud
    rub=ss(10,75,b+14*n2)*(.45+.55*ss(-.6,.8,n1+n3*.5))*out;c=mix(c,(c*np.array([1.9,2.3,2.0])+np.array([.012,.0012,.0010])),(rub*np.where(k==0,.45,.70))[:,None])
    c=c*(1-np.where(k==0,.40,.54)*ss(-3,-42,b))[:,None]*(.86+.32*fold)[:,None];c=mix(c,c*np.array([.42,.44,.46])+np.array([.004,.003,.002]),(rag*.62)[:,None]);c=mix(c,c*np.array([1.7,2.1,1.9])+.003,(fray*(.35+.4*(n3>0)))[:,None])
    mud=(k==4)*ss(.62,.28,P[:,1]+.10*n1+.03*n2);c=mix(c,np.array([.030,.018,.012])*(.7+.5*l)[:,None],(mud*.42)[:,None]);c=mix(c,c*np.array([.34,.42,.45])+np.array([.004,.002,.0015]),(ss(.10,1.0,n1*.75+noise(P,5,9)*.75)*np.where(k==0,.24,np.where(k<4,.30,.50)))[:,None])
    c=mix(c,np.array([.17,.040,.028]),(st*.80)[:,None]);c=c*(1-.55*groove-.45*pb*(1-ps_))[:,None];c=c*(.07+.93*ao**np.where(k==0,1.6,1.8))[:,None]*(1-.55*(q['inside']>.4))[:,None]
    t=q['thread']>.5;c[t]=c[t]*np.array([1.7,2.4,2.2])+.002;a=k==9;c[a]=np.array([.0022,.0014,.0014])
    h=.0015*fold+.00030*(l-1)+.00030*n3+.00055*noise(P,75,5)+.00012*nf+.0013*ridge*(1-.5*groove)+.0016*hem-.0012*groove+.0012*pt-.0007*pb+.0007*st-.0006*fray*(n3>.2);h=h*(k<9)
    ro=.93-.13*rub+.04*n2-.05*mud-.06*st
    finish(s,H|{'ao':back(m,mix(1,ao,.9),1)},back(m,c),back(m,h),back(m,ro,.9),back(m,0*ro),np.where(m,px,1000));say('painted',s)
def smithy():
    ps,H,m,px=sheet_of('c',['P','N','ao','bend','lip','end','ridge','x','y','kind','no']);q=on(m,H);k=np.rint(q['kind']);P=q['P'];N=np.abs(q['N']);ao=np.clip(q['ao'],0,1);b=q['bend'];no=q['no'];n1=noise(P,26,11);n2=noise(P,80,12);n3=noise(P,240,13);n4=noise(P,9,14)
    u,v=q['x'],q['y'];u=np.where((k==20)|(k==21)|(k==22),u,P[:,2]+P[:,0]*.4);v=np.where((k==20)|(k==21)|(k==22),v,P[:,1]);A=smp(IRON,u/.24+no*.31,v/.24+no*.17);l=lum(A)/IM;fine=smp(IRON,u/.10+.3,v/.10+.6);lf=lum(fine)/IM
    # blackened steel: dark in the hollows, bare where the next plate, the strap and the hand have rubbed it
    pol=np.clip(q['lip']*1.05+q['ridge']*.85+q['end']*.55+ss(20,120,b)*.6,0,1)*(.25+.75*ss(-.6,.6,n4+.35*n1));pol=np.clip(pol+.16*ss(1.25,2.0,l)*(k<23),0,1)
    c=np.array([.034,.029,.026])*np.clip(.62+.38*l,.3,1.8)[:,None]*(1+.18*n1)[:,None];gild=(k==22)*(1-.35*pol);c=mix(c,np.array([.135,.078,.032])*(.45+.55*l)[:,None],gild[:,None]);c=mix(c,np.where((k==22)[:,None],np.array([.42,.275,.125]),np.array([.33,.29,.245])),(pol**1.4*.85)[:,None])
    rust=ss(.45,1.35,n4*.75+n2*.30+(1-ao)*1.2-pol*.9)*(k!=22);c=mix(c,np.array([.062,.026,.013])*(.6+.6*lf)[:,None],(rust*.78)[:,None]);dirt=ss(.80,.30,ao)
    ro=.40-.15*pol+.07*(1-np.clip(l,0,1.4)/1.4)+.05*n2;ro=mix(ro,.86,rust*.85);ro=mix(ro,.80,dirt*.6);me=1-.80*rust-.45*dirt*(1-pol)
    scr=0*u
    for a_,f_,s_ in((.35,900,21),(-.6,1100,22),(1.25,800,23)):w=noise(np.stack([(u*np.cos(a_)+v*np.sin(a_))*f_,(-u*np.sin(a_)+v*np.cos(a_))*26,no],-1),1,s_);scr=np.maximum(scr,ss(1.25,1.8,w))
    c=c*(1+.55*scr*(1-rust))[:,None];h=.00014*n2+.00010*n3+.00014*(lf-1)-.00016*scr-.0005*rust*ss(0,1,n3)-.0010*q['lip']*ss(.9,1.5,n3+.5*n2)
    # leather
    a=k==21;w=np.abs(q['x'][a])/.013;g_=.5+.5*noise(np.stack([q['x'][a]*500,q['y'][a]*210,0*w],-1),1,31);sa=stitch(w*.013-.0098,q['y'][a],.007,.0008);c[a]=mix(np.array([.040,.020,.012])*(.7+.6*g_)[:,None],np.array([.125,.072,.042]),(ss(.78,1,w)*.6+ss(.5,1.3,n1[a])*.25)[:,None]);c[a]=mix(c[a],np.array([.20,.15,.10]),(sa*.7)[:,None]);ro[a]=.66-.12*g_;me[a]=0;h[a]=.0004*g_+.0007*sa
    a=k==24;c[a]=np.array([.030,.024,.020])*(.6+.6*l[a])[:,None];ro[a]=.80;me[a]=.4
    # bone, looked at from the front and from the side
    a=k==30;W2=N[a]**3;W2=W2/W2.sum(1,keepdims=True);sc=.115;B=smp(BONE,P[a][:,0]/sc,-P[a][:,1]/sc)*W2[:,2:3]+smp(BONE,P[a][:,2]/sc+.3,-P[a][:,1]/sc+.2)*W2[:,:1]+smp(BONE,P[a][:,0]/sc+.6,P[a][:,2]/sc)*W2[:,1:2];lb=lum(B)/BM;eye,band,down,seam=q['lip'][a],q['end'][a],q['ridge'][a],q['x'][a]
    B=B*.66*(1+.14*n1[a])[:,None];B=mix(B,B*np.array([.36,.30,.25]),(ss(.25,1.,down+.18*n1[a])*.80)[:,None]);B=B*(1-.55*ss(-15,-150,b[a]))[:,None];B=mix(B,B*1.30+.02,(ss(60,190,b[a])*.6)[:,None]);B=B*(.20+.80*ao[a]**1.5)[:,None];B=mix(B,np.array([.012,.008,.006]),(seam*.75)[:,None]);B=mix(B,np.array([.0035,.0025,.0025]),np.clip(eye*1.2,0,1)[:,None]);bi=ss(.25,.7,band);c[a]=mix(B,c[a]*.8,bi[:,None]);ro[a]=mix(.60-.10*ss(60,190,b[a])+.12*(1-ao[a])+.03*n2[a],ro[a],bi);me[a]=me[a]*bi;h[a]=mix(.00050*(lb-1)+.00016*n3[a],h[a],bi)
    a=k!=30;c[a]=c[a]*(.30+.70*ao[a]**1.2)[:,None]
    finish('c',H|{'ao':back(m,ao,1)},back(m,c),back(m,h),back(m,ro,.6),back(m,me),np.where(m,px,1000));say('painted c')
smithy()if SHEET=='c'else weave(SHEET)
