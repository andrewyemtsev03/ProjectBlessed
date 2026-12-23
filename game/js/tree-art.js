// Art for the two non-cathedral trees. World codes are independent of palette.
export const MODE = { dark: 0, retro: 1, ink: 2 };
export const landscape = `
in vec2 w;
uniform vec3 uModes;
uniform float uThird;
uniform sampler2D uRetro, uInk;
float stripe(float x,float width){return 1.-smoothstep(width,width+max(1.,.9/uS),abs(x));}
void main(){
  float r=length(w), angle=atan(w.y,w.x);
  int band=min(2,int(r/uThird));
  float mode=uModes[band];
  bool solo=uModes.x==uModes.y;
  float outer=float(band+1)*uThird+(band==2?54.:0.);
  if(mode==0. || r>outer) discard;
  float radius=solo ? uThird*3.+54. : outer;
  vec2 uv=.5+.5*w/radius;
  float rim=solo ? radius-r : min(outer-r,r-float(band)*uThird);
  vec3 c;
  if(mode==1.){
    c=texture(uRetro,uv).rgb;
    c=mix(c,vec3(.015,.02,.115),.35+.18*uZ);
    c*=1.-.09*uZ*step(.5,fract(w.y/7.));
    // Twin phosphor traces, intermittent edge ticks and a bevel.
    c=mix(c,vec3(.02,.02,.12),1.-smoothstep(8.,29.,rim));
    c=mix(c,vec3(.98,.17,.72),stripe(rim-4.,2.5));
    c=mix(c,vec3(.17,.89,1.),max(stripe(rim-13.,1.5),stripe(rim-24.,4.)*step(.70,fract(angle*57.29578/3.))));
  }else{
    c=texture(uInk,uv).rgb;
    c=mix(c,vec3(1.,.915,.765),.23+.19*uZ);
    // Feathered brushwork on the rim of the print.
    float brush=sin(53.*angle)*2.+sin(119.*angle)*1.4+sin(417.*angle)*1.2;
    c=mix(c,vec3(.105,.08,.09),max(stripe(rim-5.+brush,5.),stripe(rim-15.-brush,1.2)));
    c=mix(c,vec3(.69,.1,.06),stripe(rim-22.+brush*.7,1.5));
  }
  o=vec4(c,1.);
}`;

export const marks = `
  if(A.w==1.){
    // Chunky stepped housings and a pixel-sampled icon.
    vec2 q=abs(v);
    float side=max(q.x,q.y), size=R*(t>2.2?1.17:1.);
    d=max(side,(q.x+q.y)*.62);
    vec3 neon=t>2.2?vec3(1.,.28,.68):t>1.5?vec3(1.,.83,.22):vec3(.24,.93,1.);
    if(t>2.2&&t<2.5) d=(q.x+q.y)*.77;
    lay(vec3(.015,.015,.11),DISC(size+4.));
    lay(own>.5?vec3(1.):neon,DISC(size));
    if(own<.5)lay(mix(vec3(.04,.055,.21),neon,far*(t>1.5?.65:.18)),DISC(size-max(3.,px*1.12)));
    if(t>2.5)lay(neon,RING(size+8.,4.,1.));
    if(t>.5)lay(own>.5?vec3(.04,.05,.16):vec3(.93,1.,1.),ico(H.a,(floor(v/R*9.)+.5)/7.)*smoothstep(.09,.32,uS));
    else if(own<.5)lay(neon,DISC(size*.32));
    if(own>.5)lay(vec3(1.,.32,.86),RING(size+6.,3.,1.1));
    d=length(v);
  }else if(A.w==2.){
    // Woodblock blossoms, red seal diamonds and uneven sumi outlines.
    float a=atan(v.y,v.x), norm=length(v);
    float brush=.036*sin(5.*a)+.03*sin(9.*a)+.018*cos(17.*a);
    bool seal=t>2.2&&t<2.5;
    float scale=t>2.5?1.24:1.;
    d=seal?(abs(v.x)+abs(v.y))*.73:norm*(1.+brush-(t>1.5?.13*cos(5.*a+1.57):0.))/scale;
    vec3 red=vec3(.77,.09,.055), black=vec3(.09,.065,.075), paper=vec3(1.,.916,.76);
    lay(paper,DISC(R+5.));
    lay(black,DISC(R+1.+far*1.8));
    lay(own>.5||t>2.2?red:paper,DISC(R-max(2.,.74*px)));
    if(t>1.5&&!seal)lay(red,RING(R*.8,2.5,.6));
    if(t>.5)lay(own>.5||t>2.2?paper:black,ico(H.a,v/(R*.69))*smoothstep(.08,.26,uS));
    else lay(own>.5?paper:red,DISC(R*.39));
    if(own>.5)lay(red,RING(R+7.,4.,1.2));
    d=norm;
  }else`;

// Artwork for the focal point and the six outer path labels is cached per world.
export function emblems(id, paths) {
  const canvas = (w,h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
  const c = canvas(1024,1024), labels = canvas(1024,1536), retro = id === 'retro';
  c.translate(512,512); c.scale(512/335,512/335);
  const disc = (r,color) => { c.fillStyle=color; c.beginPath(); c.arc(0,0,r,0,Math.PI*2); c.fill(); };
  if (retro) {
    disc(239,'#060521'); disc(228,'#ee32a4'); disc(219,'#0b0a38'); disc(207,'#60f2ff'); disc(200,'#090b2c');
    for(let i=0;i<48;i++){ c.rotate(Math.PI/24); c.fillStyle=i%4?'#356fbf':'#85ffff'; c.fillRect(-4,180,8,i%4?9:23); }
    // An original arcade interceptor, mirrored from a half sprite.
    const sprite=['0000001','0000001','0000012','0000013','0000124','0100124','0101234','0212332','0123332','1233323','1222222','1110133','1000011','0000025','0000005'];
    for(let j=0;j<sprite.length;j++)for(let i=0;i<7;i++){
      const k=Number(sprite[j][i]); if(!k)continue;
      c.fillStyle=['','#5252bb','#8df6ff','#fff','#f230a6','#ffad25'][k];
      for(const x of [i,12-i]) c.fillRect((x-6.5)*20,(j-7.5)*20,20.4,20.4);
    }
  } else {
    disc(243,'#242022'); disc(234,'#f6deb2'); disc(207,'#242022'); disc(200,'#ffe6bc'); disc(164,'#ce301e');
    c.fillStyle='#171619';
    c.fill(new Path2D('M-178 -97 Q0 -60 178 -97 L158 -68 Q0 -36 -158 -68Z M-144 -59 H144 L137 -42 H-137Z M-133 -10 H133 V6 H-133Z M-92 -54 H-65 L-78 153 L-110 138Z M65 -54 H92 L110 138 L78 153Z M-9 -49 H9 V0 H-9Z M-151 108 Q-87 93 -24 121 L50 113 L145 109 Q0 242 -151 108Z'));
    for(let i=0;i<16;i++){
      c.strokeStyle='#281920af'; c.lineWidth=1+i%4; c.beginPath(); c.arc(0,0,209+i*.85,i*1.4,i*1.4+1.65); c.stroke();
    }
  }
  paths.forEach((name,i)=>{
    labels.fillStyle=retro?'#6efbff':'#ffbba7'; labels.textAlign='center'; labels.textBaseline='middle';
    labels.font=retro?'900 154px monospace':'italic bold 162px Georgia,serif';
    labels.fillText(retro?name.toUpperCase():name,512,i*256+128,988);
  });
  return { heart:c.canvas, names:labels.canvas };
}
