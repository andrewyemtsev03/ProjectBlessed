/* The last head is still. Only the invitation survives the sweep.
   All animations belong to this subtree so R can dismiss it in one step. */
const css=`
.bare #serpent-victory{display:none}
#serpent-victory{position:absolute;inset:0;overflow:hidden;text-align:center;pointer-events:none}
#serpent-victory section{
 position:absolute;top:25%;width:100%;transform:translateY(-50%);
 font-size:min(13vw,10vh,144px);line-height:1;isolation:isolate;
 animation:serpent-salute 3.35s both}
#serpent-victory section:before{
 content:"";position:absolute;inset:-.8em 0;z-index:-1;
 background:radial-gradient(ellipse closest-side,#100a06dc,#100a0699 43%,transparent)}
#serpent-victory strong{
 display:block;letter-spacing:.13em;padding-left:.13em;font-weight:700;
 color:transparent;text-shadow:none;filter:drop-shadow(0 2px 1px #230f03) drop-shadow(0 0 6px #000);
 background:linear-gradient(174deg,#91572a 27%,#ffeab0 43%,#e9bc6a 51%,#b77a34 58%,#ffdf95 72%,#975322 82%);
 background-clip:text;animation:serpent-inscription 2.9s ease-out both}
#serpent-victory span{
 display:block;font-size:clamp(17px,min(4.9vw,3.6vh),42px);letter-spacing:.035em;
 color:#f5e3c1;animation:serpent-reveal .5s .3s both}
#serpent-victory hr{
 width:min(6.5em,86vw);height:1px;border:none;margin:.01em auto .16em;
 background:linear-gradient(90deg,transparent,#ab743b,#ffe1a2,#ab743b,transparent);
 animation:serpent-rule .75s ease-out both}
#serpent-victory hr:after{content:"";display:block;margin:auto;width:.065em;height:.065em;
 transform:translateY(-50%) rotate(45deg);background:#edca87;box-shadow:0 0 0 2px #432911}
#serpent-victory small{
 position:absolute;top:76%;left:0;width:100%;color:#ded0ad;letter-spacing:.045em;
 font-size:clamp(16px,2.2vh,28px);animation:serpent-reveal .6s 1s backwards}
@media(max-height:500px){#serpent-victory small{top:62%}#serpent-victory section{top:29%}}
#serpent-victory i{
 position:absolute;z-index:-1;width:var(--size);height:var(--height);border-radius:60% 20%;
 background:currentColor;box-shadow:0 0 3px var(--halo),0 0 9px var(--halo);
 animation:serpent-drift var(--life) var(--delay) both}
@keyframes serpent-salute{0%,100%{opacity:0}13%,77%{opacity:1}}
@keyframes serpent-reveal{from{opacity:0}to{opacity:1}}
@keyframes serpent-inscription{from{letter-spacing:.065em;padding-left:.065em}}
@keyframes serpent-rule{from{transform:scaleX(0)}}
@keyframes serpent-drift{
 0%{opacity:0;transform:translate(0,var(--start))}
 17%{opacity:1}
 58%{opacity:.85;transform:translate(var(--mid),0) rotate(var(--spin))}
 100%{opacity:0;transform:translate(var(--end),var(--lift)) rotate(320deg) scale(.35)}}
`;

export function serpentVictory(hud){
 const root=document.createElement('div');
 root.id='serpent-victory';
 root.innerHTML=`<style>${css}</style><section role="status"><strong>VICTORY</strong><hr><span>You slew the Two-Headed Serpent</span></section><small>Press R to face her again</small>`;
 const banner=root.querySelector('section');
 // Hot fragments rise from the left, cold grains sink from the right.
 const r=Math.random;
 for(const side of [1,-1])for(let j=0;j<76;j++){
  const hot=side===1,bit=document.createElement('i'),size=1+3*r()**2;
  const end=side*(18+30*r()),y=r()-.5;
  bit.style.cssText=`
   ${hot?'left':'right'}:0;top:${50+y*115}%;
   color:${hot?(j%3?'#ffac4c':'#ffdf91'):'#dff6ff'};--halo:${hot?'#fa4d09':'#84cfff'};
   --size:${size}px;--height:${size*(hot ? .5+r()*1.8 : .6+r()*.65)}px;
   --start:${side*(.1+r())}em;--mid:${end*.83}vw;--end:${end}vw;
   --lift:${y*1.6-side*(.3+r())}em;--spin:${r()*260}deg;
   --life:${1.2+r()*1.25}s;--delay:${r()*.72}s`;
  banner.append(bit);
 }
 banner.addEventListener('animationend',e=>{if(e.target===banner)banner.remove()});
 hud.append(root);
 return root;
}
