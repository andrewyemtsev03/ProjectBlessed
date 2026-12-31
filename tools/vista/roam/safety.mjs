// The fight's own safety after a wound, for tests without a page: out of the text of js/fight.js and of the one line in which each enemy hands on its blows
//   gate(text of fight.js)      a wound() that says yes and no exactly as the real one, and does nothing else. Call it on {safe, byRing}
//   through(text of fight-*.js) (F) => the wound(x,z,w) that enemy's rules are given
export const gate=t=>{const c=t.match(/ wound\(dx,dz,w\)\{if\((.+?)\)return false;this\.byRing=true;/);if(!c)throw Error('js/fight.js: wound() begins otherwise than this test knows');return new Function('dx','dz','w',`if(${c[1]})return false;this.byRing=true;this.safe=1.15;return true`)};
export const through=t=>{const c=t.match(/wound:(\(x,z,w\)=>F\.wound\(x,z,(?:w|\{.*?\.\.\.w\})\))/);if(!c)throw Error('no line wound:(x,z,w)=>F.wound(..) in it');return new Function('F','return '+c[1])};
