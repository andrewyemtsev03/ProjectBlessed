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
    tint=np.array([1.12,.62,.80,.42,.98,1.08,0,0,0,0])[k.astype(int)];c=c*tint[:,None]*(1+.16*n1+.09*n2)[:,None]*np.where((k==4)|(k==5),1,.84)[:,None]*np.array([1.06,.27,.27])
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
    rub=ss(10,75,b+14*n2)*(.45+.55*ss(-.6,.8,n1+n3*.5))*out;c=mix(c,(c*np.array([1.85,1.55,1.5])+np.array([.010,.0005,.0004])),(rub*np.where(k==0,.45,.70))[:,None])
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
# ---- below the shoulders: e the cloth, d leather and the iron on it, l the panes of the lantern
def star(x,y,R=.080):# the broken star of eight rays that was on his old tabard: long and lean, one ray torn short, a bare eye in the middle
    r=np.hypot(x,y);a=np.arctan2(x,-y)+.10;t=a/(2*np.pi)*8;k=np.round(t)%8;q=(t-np.round(t))/8*2*np.pi;long=np.where(k%2==0,1.,.80)*np.where(k==3,.52,1)*np.where(k==4,1.22,1)*R;half=.0125*np.clip(1-r/long,0,1)**.80;ray=ss(-.0009,.0012,half-np.abs(np.sin(q))*r)*(r<long)
    return ray*ss(.0062,.0080,r)
def linen():
    LINEN=photo('linen');LM=lum(LINEN).mean();ps,H,m,px=sheet_of('e',['P','N','uv','ao','bend','edge','inside','thread','row','col','kind']);q=on(m,H);k=np.rint(q['kind']).astype(int);u,v=q['uv'].T;P=q['P'];ao=np.clip(q['ao'],0,1);b=q['bend'];out=q['inside']<.3;e=q['edge'];t=q['thread']>.5
    n1=noise(P,9,1);n2=noise(P,38,2);n3=noise(P,120,3);n4=noise(P,4.5,6);tab=k==13
    A=smp(WOOL,u/.40+k*.37,v/.40+k*.21);B=smp(LINEN,u/.30+.13*k,v/.30+.4);l=lum(A)/WM;lb=lum(B)/LM;coarse=tab|(k==14)|(k==16);l=np.where(coarse,lb,l)
    # a colour of its own for every layer, so that they stay apart from as far as the game looks: linen light, scarlet, oxblood, then what is nearly black
    T=np.zeros((20,3));T[10]=[.0130,.0114,.0142];T[11]=[.0480,.0062,.0064];T[12]=[.0900,.0066,.0062];T[13]=[.3700,.2900,.2000];T[14]=[.0420,.0275,.0205];T[15]=[.0500,.0290,.0225];T[16]=[.0190,.0165,.0180]
    c=T[k]*np.clip(.25+.75*l,.3,1.7)[:,None]*(1+.16*n1+.08*n2)[:,None];c[tab]=c[tab]*(.72+.28*(B[tab]/B[tab].mean(0)))
    sd=np.full(len(u),9.,np.float32);sl=v.copy()
    for K,xs,w in((10,(-.36,-.12,.13,.37),14),(11,(-.30,.02,.31),11),(12,(-.045,.062),8)):
        for x0 in xs:a=k==K;sd[a]=np.minimum(sd[a],np.abs(u[a]-x0-.006*np.sin(v[a]*w+x0*9)))
    a=(k==14)&(P[:,2]>.04);lap=(P[:,0]-.105)*.835+(1.345-P[:,1])*.551;sd[a]=np.abs(lap[a]);sl[a]=P[a,1]+P[a,0];a=(k==15)|(k==16);sd[a]=np.abs(u[a]-u[a].min()-.012);under_=ss(-.0006,.0006,lap)*(k==14)*(P[:,2]>.04)
    groove=bell(sd,.0012)*out;ridge=ss(.0080,.0062,sd)*out;st=stitch(sd-.0050,sl)*out
    fold=np.zeros(len(u),np.float32)
    for nm in('skirt','coat','scarlet','tabard'):a=np.flatnonzero((k==KIND[nm])&(q['thread']<.5));fold[a]=.6*crease(nm,q['col'][a],v[a]+.2,2.2)+.4*crease(nm,q['col'][a],v[a]+.2,4.5)
    fold*=out;torn=(k<14)&(e<8);rag=torn*ss(.045,.0,e+.016*n2);fray=torn*ss(.0075,.001,e+.002*n3)
    # the tabard: a stripe down either side and the star, laid on in something that has gone brown, and mostly rubbed off again
    a=np.flatnonzero(tab&out);x,y=u[a]-.006,v[a]-.225;th=.5+.5*np.sin(u[a]*2*np.pi/.0021)*np.sin(v[a]*2*np.pi/.0021);wear_=ss(-.55,.40,n2[a]*.7+n3[a]*.45+n1[a]*.5+.55*(ao[a]-.35)+.30*(th-.5)+.62);mark=np.maximum(star(x,y),.85*ss(.0040,.0028,np.abs(np.abs(u[a]-.002)-.071-.002*np.sin(v[a]*23))))*wear_;c[a]=mix(c[a],np.array([.030,.0050,.0042])*(.6+.5*l[a])[:,None],(mark*.94)[:,None]);ink=np.zeros(len(u),np.float32);ink[a]=mark
    # soot, sweat and old water: tide lines that stopped somewhere, the lowest hand's breadth dragged through every road
    tide=noise(P*[1,.6,1],7,41)+.35*n2;line=bell(tide-.30,.055)*(.4+.6*(n1>-.2));soak=ss(.25,.9,tide);c=c*(1-.38*soak)[:,None];c[tab]=mix(c[tab],np.array([.085,.047,.022]),(line[tab]*.50)[:,None])
    low=np.where(k<=11,ss(.74,.56,P[:,1]+.05*n1),np.where((k==12)|tab,ss(.72,.46,P[:,1]+.07*n1),0));c=mix(c,np.array([.026,.0165,.0110])*(.6+.5*l)[:,None],(low*np.where(tab,.60,.42))[:,None])
    rub=ss(8,60,b+12*n2)*(.45+.55*ss(-.6,.8,n1+n3*.5))*out;c=mix(c,c*np.array([1.75,1.85,1.8])+.0015,(rub*np.where(tab,.42,np.where(k==10,.35,.62)))[:,None]);c=c*(1-.56*ss(-3,-38,b))[:,None]*np.where(k==10,.58+.85*fold,.80+.42*fold)[:,None]
    c=mix(c,c*np.array([.44,.44,.46]),(rag*.62)[:,None]);c=mix(c,c*np.array([1.7,1.9,1.8])+.002,(fray*(.35+.4*(n3>0)))[:,None]);c=c*(1-.30*under_)[:,None]
    c=mix(c,np.where((k==11)[:,None]|(k==12)[:,None],np.array([.11,.030,.022]),np.array([.075,.055,.040])),(st*.7)[:,None]);c=c*(1-.55*groove)[:,None];c=c*(.06+.94*ao**np.where(tab,1.25,1.8))[:,None]*(1-.55*(q['inside']>.4))[:,None];c[t]=c[t]*1.8+.002
    h=.0015*fold+np.where(coarse,.00042,.00030)*(l-1)+.00030*n3+.00055*noise(P,75,5)+.0013*ridge*(1-.5*groove)-.0012*groove+.0007*st-.0006*fray*(n3>.2)+.00035*ink-.0022*under_
    ro=.93-.10*rub+.04*n2-.05*low-.05*soak;finish('e',H|{'ao':back(m,mix(1,ao,.9),1)},back(m,c),back(m,h),back(m,ro,.9),back(m,0*ro),np.where(m,px,1000));say('painted e')
def saddler():
    HIDE=photo('leather');HM=lum(HIDE).mean();ps,H,m,px=sheet_of('d',['P','N','uv','ao','bend','edge','inside','x','y','t0','t1','t2','kind','no']);q=on(m,H);k=np.rint(q['kind']).astype(int);P=q['P'];N=np.abs(q['N']);ao=np.clip(q['ao'],0,1);b=q['bend'];x,y,t0,t1,t2,no=[q[i]for i in('x','y','t0','t1','t2','no')];e=q['edge']
    n1=noise(P,22,11);n2=noise(P,75,12);n3=noise(P,230,13);n4=noise(P,8,14);cut_=(k==50)|(k==51)|(k==57)|(k==56);W2=N**4;W2=W2/W2.sum(1,keepdims=True);sc=.24
    c=np.where(cut_[:,None],smp(HIDE,P[:,0]/sc+.1*k,-P[:,1]/sc)*W2[:,2:3]+smp(HIDE,P[:,2]/sc+.3,-P[:,1]/sc+.2)*W2[:,:1]+smp(HIDE,P[:,0]/sc+.6,P[:,2]/sc)*W2[:,1:2],smp(HIDE,x/sc+no*.31,y/sc+no*.17));l=lum(c)/HM
    TI=np.ones(60);TI[50:59]=[.74,.50,.60,1.05,1.30,.86,1.,.72,1.12];c=c*TI[k][:,None]*(1+.14*n1+.08*n4)[:,None];part=np.rint(no).astype(int);a=(k==58);c[a]=c[a]*np.where((part[a]==0)|(part[a]==3),1.15,np.where(part[a]>=4,.50,.92))[:,None];a=(k==50)|(k==52)|(k==53);c[a]=c[a]*np.array([1.16,.93,.78])
    raw=np.array([.120,.072,.041]);iron=k==56;le=~iron
    rim=np.where(k==58,ss(.45,.95,t0)*ss(-.6,.5,n1+.5*n2),np.where(e<8,ss(.0065,.0015,e+.0015*n2),0));rub=ss(18,110,b+16*n2)*(.35+.65*ss(-.5,.8,n1+.5*n3));toe=(k==50)*ss(.056,.098,x*0+t2*0+y)*0
    # boots: what the road does. t1: how far inside the edge of toe cap or heel piece, y the height above the ground, x the way to the toe
    f=k==50;fx,fz,fy=t2,x,y;cap=f*(t1>0)*(t0<.5);toe=f*ss(.070,.108,fz+.006*n2)*ss(.045,.026,fy)*(t0<.5)*ss(-.7,.5,n2+n3*.5);rub=np.maximum(rub,toe*.9);c=c*np.where(cap>0,.80,1)[:,None]
    st=0*x;st=np.where(f,stitch(t1-.0042,fx+fy*.9,.0062,.0008)*(t0<.5)+.9*stitch(t1-.0078,fx+fy*.9,.0062,.0008)*(t0<.5),st);st=np.where(f&(t0>.5)&(t0<1.5),stitch(np.abs(q['N'][:,1]-1)*.004,fz+fx,.0075,.0016),st);st=np.where((e<8),np.maximum(stitch(e-.0065,x,.0072,.0009),0),st);W_=np.array([.0245,.0185,.0185,.0165,.0125,.0120,.0125,.0095,.0052])
    a=np.flatnonzero(k==58);w=np.minimum(W_[np.clip(part[a],0,8)],9);w=np.where((part[a]==1)&(np.abs(x[a])<.0052)&(y[a]<.08),.005,w);st[a]=stitch(np.abs(x[a])-w*.72,y[a],.0066,.0008)*(w>.008);tool=np.zeros(len(x),np.float32);tool[a]=(bell(np.abs(x[a])-w*.50,.0009)*(w>.011));hole=np.zeros(len(x),np.float32);hole[a]=ss(.0030,.0022,np.hypot(x[a],((y[a]/.030)%1-.5)*.030))*(part[a]<=2)*(np.sin(y[a]*8+part[a])>.2)
    g_=k==51;st=np.where(g_,t2*ss(.40,.28,np.abs((P@np.array([.3,1.,.3])/.0060)%1-.5)),st);c=c*(1-.42*np.where(g_,t1,0))[:,None];c=mix(c,c*np.array([1.3,1.27,1.24]),(np.where(g_,q['y'],0)*.55*ss(-.6,.4,n2))[:,None])
    a=k==57;st=np.where(a,stitch(t1-.0045,x,.0070,.0008)*(t0>.5),st);groove=np.where(a,bell(t1,.0014),0)+np.where(f,bell(t1,.0011),0)
    c=c*(1-np.where(k==52,.68,.50)*ss(-6,np.where(k==52,-60,-90),b))[:,None];c=mix(c,raw*((.55+.45*l)*np.where(k==51,.42,np.where(k==57,.55,np.where(k==52,.80,np.where(k==50,.90,1)))))[:,None],(np.clip(rub*.42+rim*.62,0,.8))[:,None])
    crack=ss(.35,1.1,noise(P*[1,2.2,1],95,31)*.6+noise(P,210,32)*.5)*ss(-.2,.6,n4+.4*n1);c=c*(1-.35*crack)[:,None]
    # mud to the ankles, and the white line of salt that melted snow leaves above it
    leg=(P[:,1]<.5)&le;h_=P[:,1]+.022*n1+.012*n2;mud=leg*ss(.115,.020,h_)*(.55+.45*ss(-.6,.5,n2+n3*.4));c=mix(c,np.array([.034,.0235,.0165])*(.65+.45*l)[:,None],(mud*.78)[:,None]);salt=leg*bell(h_-.138-.03*n4,.0075)*ss(-.3,.6,n2+.5*n3);c=mix(c,np.array([.105,.088,.070]),(salt*.42)[:,None])
    c=c*np.where(f&(t0>.5),.62,1)[:,None];c=mix(c,np.array([.105,.078,.050]),(np.clip(st,0,1)*.62)[:,None]);c=c*(1-.55*np.clip(groove,0,1)-.35*tool-.8*hole)[:,None]*(1-.55*(q['inside']>.4))[:,None]
    ro=.66-.13*rub-.05*rim+.05*n2+.10*crack+.16*mud+.12*salt-.05*(l-1);me=0*ro;h=.00042*(l-1)+.00022*n3+.00020*n2-.00035*crack+.0007*np.clip(st,0,1)-.0009*np.clip(groove,0,1)-.0006*tool-.0016*hole+.0005*mud*n3
    # iron: as on his shoulder
    A=smp(IRON,(P[:,2]+P[:,0]*.4)/.10+no*.31,P[:,1]/.10+no*.17);li=lum(A)/IM;pol=np.clip(t2*.75+ss(30,260,b)*.5,0,1)*(.30+.70*ss(-.6,.6,n1+.35*n2));ci=np.array([.034,.029,.026])*np.clip(.62+.38*li,.3,1.8)[:,None];ci=mix(ci,np.array([.33,.29,.245]),(pol**1.4*.80)[:,None]);rust=ss(.35,1.25,n1*.6+n2*.4+(1-ao)*1.1-pol*.7);ci=mix(ci,np.array([.062,.026,.013])*(.6+.6*li)[:,None],(rust*.78)[:,None]);ri=mix(.40-.15*pol+.05*n2,.86,rust*.85)
    c[iron]=ci[iron];ro[iron]=ri[iron];me[iron]=(1-.80*rust)[iron];h[iron]=(.00012*n2+.00010*n3-.0004*rust*ss(0,1,n3))[iron];c=c*(.14+.86*ao**np.where((k==50)|(k==52),1.9,1.4))[:,None]
    finish('d',H|{'ao':back(m,mix(1,ao,.95),1)},back(m,c),back(m,h),back(m,ro,.7),back(m,me),np.where(m,px,1000));say('painted d')
def panes():# scraped horn with a flame behind it: brightest low in the middle, brown at the rims, smoked at the top
    n=256;v,u=np.meshgrid((np.arange(n)+.5)/n,(np.arange(n)+.5)/n,indexing='ij');P=np.stack([u*.042,v*.084,0*u],-1);n1=noise(P,60,51);n2=noise(P*[1,.35,1],240,52);x=np.abs(u-.5)*2;fl=np.exp(-((u-.5)/.30)**2-((v-.66)/.27)**2);g_=np.clip(.30+.85*fl+.10*n1+.06*n2,0,1.2)*(1-.55*ss(.72,1.,x))*(1-.60*ss(.30,.0,v))*(1-.35*ss(.90,1.,v));glow=np.clip(np.stack([g_,g_**1.45*.62,g_**2.1*.30],-1),0,1)
    col=np.array([.22,.125,.055])*(.7+.3*n1)[...,None]*(1-.6*ss(.72,1.,x)-.3*ss(.3,0,v))[...,None];srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055);w=lambda n_,a:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{OUT}/l_{n_}.png');h=n2*.00012+n1*.0002;gy,gx=np.gradient(h);kx=n/.042;w('color',srgb(col));w('glow',srgb(glow));w('orm',np.stack([1+0*u,.42+.10*n1,0*u],-1));N=unit(np.stack([-gx*kx,gy*kx*.5,1+0*u],-1));w('normal',N*.5+.5);say('painted l')
dict(c=smithy,d=saddler,e=linen,l=panes).get(SHEET,lambda:weave(SHEET))()
