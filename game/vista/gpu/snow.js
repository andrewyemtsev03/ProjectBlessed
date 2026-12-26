// The storm in the air: what flies, where it starts and how much of it there is. How it moves and how it is lit stands in wgsl/snow.wgsl.
import {frame} from './frame.js';
const V=(a,k)=>[0,1,2].map(i=>a.a[i]+(a.b[i]-a.a[i])*k);
export class Snow{
 constructor(g,place){this.g=g;const W=this.p={...(place.weather||{})};frame.uSn.value.set(W.fall??1.1,W.size??1,W.gust??1,W.near??1);if(W.sky)frame.uFlake.value.set(...W.sky);frame.uSheet.value=.25*(W.sheets??1);this.focus=frame.uFocus;
  let q=11;const S=this.S=new Float32Array(4*40000);for(let i=0;i<S.length;i++){q=(q*1664525+1013904223)>>>0;S[i]=q/2**32;}this.s=g.storage('flakes',S);this.none=g.storage('none',new Float32Array(32));this.ft=new Float32Array(48).fill(-99);this.fb=g.buf('boots',this.ft,GPUBufferUsage.UNIFORM);
  const mk=(label,vs,fs)=>g.draw(label,['snow'],{vs,fs,targets:['rgba16float'],blend:'add'});
  // loose snow with a place it comes from
  const sp=place.spill||[],sl=place.slides||[],len=l=>Math.hypot(...[0,1,2].map(i=>l.b[i]-l.a[i]))+.35,tot=sp.reduce((a,l)=>a+len(l)*(l.k??1),0),R=(q=>()=>(q=(q*1664525+1013904223)>>>0)/2**32)(5);
  const fill=(ns,nl,nf)=>{const A=[];for(const l of sp){const n=Math.round(ns*len(l)*(l.k??1)/tot);for(let i=0;i<n;i++)A.push(...V(l,R()),0,0,l.k??1,0,l.w??.12);}for(const l of sl)for(let i=0;i<nl;i++)A.push(...V(l,R()),0,1,l.every??11,l.drop??3,l.at??0);for(let k=0;k<12;k++)for(let i=0;i<nf;i++)A.push(0,0,0,0,2,0,0,k);return[g.storage('loose snow',new Float32Array(A)),A.length/8]};
  const [pa,pn]=fill(1300,240,12),[ba,bn]=fill(5200,1100,26);const [da,dn]=this.drips(place);
  this.l=[[mk('snow sheets','vSheet','fSheet'),this.none,320,'dk'],[mk('snow puffs','vPuff','fPuff'),pa,pn,0],[mk('snow grains','vGrain','fLine'),this.none,14000,'dk'],[mk('snow bits','vBit','fLine'),ba,bn,0],...(dn?[[mk('drops','vDrip','fLine'),da,dn,0]]:[]),[mk('snow','vFar','fSoft'),this.none,26000,'k'],[mk('snow near','vNear','fSoft'),this.none,800,'k']];this.k=W.amount??1;this.dk=W.drift??1;this.on=true;}
 drips(place){const d=place.drips||[];this.drops=[];if(!d.length)return[null,0];const L=d.map(l=>Math.hypot(l.b[0]-l.a[0],l.b[2]-l.a[2])),S=L.reduce((a,b)=>a+b,0),n=Math.min(600,Math.ceil(S*(place.dripRate??7))),fr=x=>x-Math.floor(x),A=[],y=place.dripFloor??0;
  for(let i=0;i<n;i++){let x=(i+.5)/n*S,j=0;while(j<L.length-1&&x>L[j]){x-=L[j];j++;}const a=V(d[j],x/L[j]+((Math.sin(i*12.9)*43758)%1)*.02),T=.9+2.6*fr(Math.sin(i*3.3+1)*437.58),ph=fr(Math.sin(i*1.7+2)*437.58);for(let k=0;k<6;k++)A.push(...a,0,T,ph,y,0);this.drops.push({T,ph,pos:[a[0],y,a[2]],fall:Math.sqrt(Math.max(a[1]-y,.01)/4.9)});}return[this.g.storage('drops',new Float32Array(A)),n*6]}
 kick(x,y,z){this.fi=((this.fi??-1)+1)%12;this.ft.set([x,y,z,frame.uTime.value],this.fi*4);this.g.d.queue.writeBuffer(this.fb,0,this.ft);}
 tier(t){this.t=t.snow}
 draw(pass,tD,tHeat){for(const [k,A,n,by] of this.l){k.use(pass,{tD,tHeat,S:this.s,A,Ft:this.fb});pass.draw(6,Math.round(n*(by?Math.min(by==='k'?1.6:1,this[by])*this.t:1)));}}
}
