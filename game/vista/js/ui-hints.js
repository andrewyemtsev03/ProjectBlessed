// The keys, in a few lines at the lower left, as a fight or a place begins (#keys; mounted by fight-hud.js, placed by fight-orb.js).
//   a line goes as soon as he has done everything it names. All of them go when he has, and in any case SECS after he can play
//   no box behind them: the dark rim of each letter (--ink) carries them over noon sand, and a faint breath of soot behind each line
// Gone is style.opacity 0 on #keys: fight-orb.js, unique/help.js and loot-reveal.js make use of the room then. Time is the fight's: paused, or hidden (.bare), it stands still.
const SECS=8,HOLD=.2,PAIR=.6;/* so long a button is held, and so soon the other one follows, seconds, for the moves of its third line */
const CSS=`#keys p{position:relative;margin:0;width:max-content;transition:opacity .6s}#keys p.done{opacity:0}#keys p:before{content:"";position:absolute;z-index:-1;inset:0 -8px;background:#0605042e;filter:blur(9px)}#fight #keys{color:#d8ccb0;transition:opacity .8s}#fight #keys b{color:#f0e4c6}`;
const WALK=/^(Key[WASD]|Arrow\w+)$/,KEYS={Space:'roll',ShiftLeft:'sprint',ShiftRight:'sprint',KeyE:'take',KeyQ:'relic'};
export class Hints{
 constructor(box,place){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);this.box=box;this.t=0;this.down=[];this.last=null;
  this.lines=[[['walk','sprint','roll'],'<b>WASD</b> move, <b>Shift</b> sprint, <b>Space</b> roll'],[['left','right'],'<b>Mouse</b> aims, <b>left</b> and <b>right click</b> attack'],[['other'],'<b>Hold</b> or <b>combine clicks</b> for other moves'],[['take'],'<b>E</b> take up'+(place?', open a chest':' or swap, hold to lay down')],place?[['relic','bag'],'<b>Q</b> use your relic, <b>middle click</b> inventory']:[['relic'],'<b>Q</b> use your relic']].map(([needs,html])=>{const e=document.createElement('p');e.innerHTML=html;box.append(e);return{needs:new Set(needs),e}});
  const may=()=>globalThis.FIGHT?.ready&&!this.gone,now=()=>performance.now()/1000;
  addEventListener('keydown',e=>{const d=WALK.test(e.code)?'walk':KEYS[e.code];if(d&&!e.repeat&&may())this.did(d)},true);
  /* mousedown hears the second button also while the first is down; only what is pressed on the picture counts, not on a menu */addEventListener('mousedown',e=>{if(!may())return;if(e.button===1)return this.did('bag');if(e.target?.tagName!=='CANVAS'||e.button!==0&&e.button!==2)return;const t=now();this.did(e.button?'right':'left');if(this.last&&this.last.b!==e.button&&t-this.last.t<PAIR)this.did('other');this.last={b:e.button,t};this.down[e.button]=t},true);
  addEventListener('mouseup',e=>{const t=this.down[e.button];this.down[e.button]=0;if(t&&may()&&now()-t>HOLD)this.did('other')},true)}
 did(k){for(const l of this.lines)if(l.needs.delete(k)&&!l.needs.size)l.e.className='done';if(this.lines.every(l=>!l.needs.size))this.end()}
 end(){this.gone=true;this.box.style.opacity=0}
 step(dt){if(this.gone||!globalThis.FIGHT?.ready||document.body.classList.contains('bare'))return;if((this.t+=dt)>=SECS||this.box.style.opacity==='0')this.end()}
}
