// facts about the way out: where Lantern Row and the west gate fall in the picture
const o={};for(const [n,x,y,z] of [['gate',-43.6,0,3.5],['gate top',-43.6,8,3.5],['tower N',-43.6,0,-.8],['tower S',-43.6,0,7.8],['x-40',-40,0,3.5],['x-36',-36,0,3.5],['x-32',-32,0,3.5],['x-28',-28,0,3.5],['x-24',-24,0,3.5],['x-20',-20,0,3.5]]){const p=G.toPx(x,y,z);o[n]=[(p[0]+1024)|0,(p[1]+1280)|0]}console.log(JSON.stringify(o));
const g=G.game;let s='';for(let z=-3;z<10;z+=1){s+=z+': ';for(let x=-46;x<-14;x+=1){s+=g.blocked(x,z)?'#':'.'}s+='\n'}console.log(s);
console.log(JSON.stringify(g.T.lights.filter(l=>l.x<-17).map(l=>[l.x,l.y,l.z,l.r,l.i].map(v=>+v.toFixed(1))).slice(0,60)));
