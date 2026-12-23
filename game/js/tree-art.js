// A low contrast field for each world. There are no textures behind the graph.
export const MODE = { dark: 0, retro: 1, ink: 2 };
export const board = `
in vec2 w;
uniform vec3 uModes;
uniform float uThird;
void main(){
  float r=length(w), outer=uThird*3.+52.;
  if(r>outer)discard;
  float mode=uModes[min(2,int(r/uThird))];
  vec3 base=mode==1.?vec3(.027,.065,.11):mode==2.?vec3(.10,.062,.082):vec3(.093,.073,.053);
  float edge=outer-r;
  if(uModes.x!=uModes.y)edge=min(edge,min(abs(r-uThird),abs(r-2.*uThird)));
  float rim=1.-smoothstep(0.,max(2.,1.2/uS),edge);
  o=vec4(base+vec3(.13)*rim,1.);
}`;

export const marks = `
  if(A.w==1.){
    // Square arcade sockets, clipped corners and a pixel-sampled symbol.
    vec2 q=abs(v);
    float size=R*(t>2.2?1.12:1.);
    d=max(max(q.x,q.y),(q.x+q.y)*.61);
    vec3 neon=t>2.2?vec3(1.,.33,.73):t>1.5?vec3(1.,.86,.24):vec3(.22,.92,1.);
    if(t>2.2&&t<2.5) d=(q.x+q.y)*.77;
    lay(vec3(.01,.03,.07),DISC(size+max(3.,.7*px)));
    lay(own>.5?vec3(1.):neon,DISC(size));
    if(own<.5)lay(mix(vec3(.025,.085,.15),neon,far*(t>1.5?.72:.25)),DISC(size-max(3.5,px*1.12)));
    if(t>2.5)lay(neon,RING(size+8.,4.,1.));
    if(t>.5)lay(own>.5?vec3(.04,.05,.16):vec3(.93,1.,1.),ico(H.a,(floor(v/R*10.)+.5)/7.8)*smoothstep(4.,9.,R*uS));
    else if(own<.5)lay(neon,DISC(size*.34));
    d=length(v);
  }else if(A.w==2.){
    // Brush-edged petals and vermilion seals on a dark ground.
    float a=atan(v.y,v.x), norm=length(v);
    float brush=.035*sin(5.*a)+.025*sin(9.*a)+.017*cos(17.*a);
    bool seal=t>2.2&&t<2.5;
    float scale=t>2.5?1.24:1.;
    d=seal?(abs(v.x)+abs(v.y))*.73:norm*(1.+brush-(t>1.5?.15*cos(5.*a+1.57):0.))/scale;
    vec3 red=vec3(.88,.19,.12), black=vec3(.12,.055,.075), paper=vec3(1.,.9,.77);
    vec3 petal=t>1.5?vec3(1.,.52,.48):vec3(1.,.76,.69);
    lay(black,DISC(R+max(4.,.7*px)));
    lay(own>.5||t>2.2?paper:petal,DISC(R+1.));
    vec3 fill=t>2.2?red:mix(black,petal,far*(t>1.5?.78:.28));
    lay(own>.5?paper:fill,DISC(R-max(2.,.87*px)));
    if(t>1.5&&!seal)lay(red,RING(R*.81,2.5,.65));
    if(t>.5)lay(own>.5?black:paper,ico(H.a,v/(R*.72))*smoothstep(4.,9.,R*uS));
    else lay(own>.5?red:paper,DISC(R*.39));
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
