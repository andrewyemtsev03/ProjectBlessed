// A worker: builds the tree of boxes the rays run through (wgsl/rays.wgsl). Binned surface area heuristic, up to three triangles in a leaf, the two children of a branch side by side
onmessage=({data:{tri,col,n}})=>{const Cx=new Float32Array(n*3),id=new Uint32Array(n);const T=tri;for(let i=0;i<n;i++){id[i]=i;for(let k=0;k<3;k++)Cx[i*3+k]=(Math.min(T[i*9+k],T[i*9+3+k],T[i*9+6+k])+Math.max(T[i*9+k],T[i*9+3+k],T[i*9+6+k]))*.5;}
 const N=new Float32Array(n*2*8),U=new Uint32Array(N.buffer);let nodes=1;const K=12,bl=new Float64Array(K*6),bc=new Int32Array(K),R=new Float64Array(K),st=[0,0,n];const m=new Float64Array(6);
 while(st.length){const e=st.pop(),s=st.pop(),q=st.pop(),o=q*8;let ax=1e9,ay=1e9,az=1e9,bx=-1e9,by=-1e9,bz=-1e9;const ca=[1e9,1e9,1e9],cb=[-1e9,-1e9,-1e9];
  for(let i=s;i<e;i++){const t=id[i],p=t*9;for(let j=0;j<9;j+=3){const x=T[p+j],y=T[p+j+1],z=T[p+j+2];if(x<ax)ax=x;if(x>bx)bx=x;if(y<ay)ay=y;if(y>by)by=y;if(z<az)az=z;if(z>bz)bz=z;}for(let k=0;k<3;k++){const c=Cx[t*3+k];if(c<ca[k])ca[k]=c;if(c>cb[k])cb[k]=c;}}
  N[o]=ax;N[o+1]=ay;N[o+2]=az;N[o+4]=bx;N[o+5]=by;N[o+6]=bz;if(e-s<=3){U[o+3]=s;U[o+7]=e-s;continue;}
  let best=1e30,bk=-1,bs=0;for(let k=0;k<3;k++){const w=cb[k]-ca[k];if(w<1e-6)continue;bc.fill(0);for(let j=0;j<K;j++){for(let c=0;c<3;c++){bl[j*6+c]=1e9;bl[j*6+3+c]=-1e9;}}const f=K/w*.9999,a0=ca[k];
   for(let i=s;i<e;i++){const t=id[i],p=t*9,j=((Cx[t*3+k]-a0)*f|0)*6;bc[j/6]++;for(let c=0;c<3;c++){const x=T[p+c],y=T[p+3+c],z=T[p+6+c],lo=x<y?(x<z?x:z):(y<z?y:z),hi=x>y?(x>z?x:z):(y>z?y:z);if(lo<bl[j+c])bl[j+c]=lo;if(hi>bl[j+3+c])bl[j+3+c]=hi;}}
   let c=0;const reset=()=>{c=0;m[0]=m[1]=m[2]=1e9;m[3]=m[4]=m[5]=-1e9},eat=j=>{c+=bc[j];for(let x=0;x<3;x++){if(bl[j*6+x]<m[x])m[x]=bl[j*6+x];if(bl[j*6+3+x]>m[x+3])m[x+3]=bl[j*6+3+x];}const x=m[3]-m[0],y=m[4]-m[1],z=m[5]-m[2];return c?c*(x*y+y*z+z*x):0};reset();for(let j=K-1;j>0;j--)R[j]=eat(j);reset();for(let j=0;j<K-1;j++){const v=eat(j)+R[j+1];if(c&&c<e-s&&v<best){best=v;bk=k;bs=j;}}}
  let mid;if(bk<0)mid=(s+e)>>1;else{const f=K/(cb[bk]-ca[bk])*.9999,a0=ca[bk];let i=s,j=e-1;while(i<=j){if(((Cx[id[i]*3+bk]-a0)*f|0)<=bs)i++;else{const t=id[i];id[i]=id[j];id[j--]=t;}}mid=i;if(mid===s||mid===e)mid=(s+e)>>1;}
  const l=nodes;nodes+=2;U[o+3]=l;U[o+7]=0;st.push(l,s,mid,l+1,mid,e);}
 const P=new Float32Array(n*12),Q=new Uint32Array(P.buffer);for(let i=0;i<n;i++){const t=id[i]*9,o=i*12;for(let k=0;k<3;k++){P[o+k]=T[t+k];P[o+4+k]=T[t+3+k]-T[t+k];P[o+8+k]=T[t+6+k]-T[t+k];}Q[o+3]=col[id[i]];}
 const nd=N.slice(0,nodes*8);postMessage({nodes:nd,tris:P,count:nodes},[nd.buffer,P.buffer])};
