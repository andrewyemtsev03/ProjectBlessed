// Math.hypot of two numbers, the same to the last bit, but it leaves nothing for the browser to sweep up. The rules ask it some hundred thousand times a second when a pack hunts (tools/vista/roam/same.mjs deep holds the two against each other)
export const len=(x,z)=>{x=Math.abs(x);z=Math.abs(z);const m=x>z?x:z;if(m===0)return 0;x/=m;z/=m;return Math.sqrt(x*x+z*z)*m};
