// What time it is in the game. Plain numbers, nothing of the renderer in here: whoever wants to know or to change it (rules, enemies, events, menus) asks world.clock.
//  hours    0..24, 22.5 is half past ten at night
//  rate     minutes of the game for one real second
//  paused   time stands still
//  dark     0..1 how dark it is just now, 1 in the deepest hour (written by hours.js)
//  name     what one would call this time of the night (written by hours.js)
//  set(h)   at once   step(n)  n hours on or back, within about a second   pause(yes)  without yes it changes over   on(h, fn)  calls fn(clock) each time the clock itself runs past hour h; gives back what takes that away again
// Nobody comes here for the day: between its two hours time hurries (haste times as fast). haste=1 makes it even.
// The world lets it run with the game's own seconds (tick), so it stands still while the game does.
export class Clock{
 constructor(o={}){this.hours=22.5;this.rate=.7;this.paused=false;this.day=[8.5,16.25];this.haste=6;this.dark=0;this.name='';this.to=null;this.calls=[];Object.assign(this,o)}
 static wrap(h){return(h%24+24)%24}
 set(h){this.hours=Clock.wrap(+h||0);this.to=null;return this}
 step(n){this.to=(this.to??0)+n;return this}
 pause(on=!this.paused){this.paused=!!on;return this}
 on(h,fn){const c=[Clock.wrap(h),fn];this.calls.push(c);return()=>{this.calls=this.calls.filter(q=>q!==c)}}
 get inDay(){return this.hours>=this.day[0]&&this.hours<this.day[1]}
 tick(dt){if(!(dt>0))return;let d=this.paused?0:dt*this.rate/60*(this.inDay?this.haste:1);const at=this.hours;
  /* a step of the hour that is under way: quick, and soft at its end */if(this.to!==null){const q=Math.sign(this.to)*Math.min(Math.abs(this.to),Math.max(Math.abs(this.to)*3.4,.18)*dt);this.to-=q;d+=q;if(Math.abs(this.to)<1e-4)this.to=null}
  if(!d)return;this.hours=Clock.wrap(at+d);if(d>0)for(const [h,fn] of [...this.calls])if(Clock.wrap(h-at)<=d&&h!==at)fn(this)}
 get text(){const m=Math.floor(this.hours*60+1e-6);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
}
