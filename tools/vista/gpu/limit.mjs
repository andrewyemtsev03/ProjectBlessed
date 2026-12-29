// How a test script lets go of its browser: once, waited for, and in time. Whoever starts a browser of his own takes this; gpu/lib.mjs and the other shared launchers do. It needs no package.
//   const K=keep({limit:o.limit,after:()=>srv.kill()}),end=K.end;try{b=await K.start(()=>chromium.launch(..));..}catch(e){await end();throw e}      and the script itself: try{..}finally{await end()}
//   end closes once, however often it is called, and every call waits for that same closing: a second one of its own would return at once, and the script would be over before the studio hears that the browser is gone and frees its lock. after: what else has to go, the server
//   limit: seconds, counted from keep. None if it is not given; true is USUAL. TEST_LIMIT=60 before a command gives it to any script whose launcher asks here (TEST_LIMIT=0 or nothing: none)
//   When they are over it says so, closes, waits for that, and ends the script with a code of its own (124, not a failed check's 1). Never stop a script from outside instead: nothing is closed then
export const USUAL=150;
/* whoever reads the output may go away (| head): a script that dies of that never reaches its finally, and leaves the browser and the studio's lock behind. It runs on unheard */for(const s of [process.stdout,process.stderr])s.on('error',e=>{if(!/EPIPE|EOF|DESTROYED/.test(e.code))throw e});
const never=()=>new Promise(()=>{}),quiet=()=>{};
// the limit alone; it returns what calls it off. What breaks meanwhile because the page is gone is not told
export function hardLimit(seconds,end,code=124){const t=setTimeout(async()=>{process.on('uncaughtException',quiet);process.on('unhandledRejection',quiet);console.log(`TIME LIMIT: ${seconds} s are over, the browser is closed and the script ends with code ${code}`);
  let slow;const how=await Promise.race([Promise.resolve().then(end).then(()=>'',e=>'closing failed: '+e.message),new Promise(r=>slow=setTimeout(r,20000,'the browser did not close within 20 s: it and its lock may still be there'))]);clearTimeout(slow);if(how)console.log('TIME LIMIT:',how);process.exit(code)},seconds*1000);return()=>clearTimeout(t)}
export function keep({limit,code,after}={}){let born,over,late=false,off;
 const shut=()=>over??=(async()=>{off?.();try{await(await born?.catch(()=>null))?.close()}finally{await after?.()}})(),s=limit??process.env.TEST_LIMIT,n=s===true||s==='true'?USUAL:+s;if(n>0)off=hardLimit(n,()=>{late=true;return shut()},code);
 return{/* past the limit nobody goes on behind end: the script would finish with a code of its own */end:()=>late?(shut(),never()):shut(),start:f=>{if(over)throw Error('closed before the browser was there');return born=f()}}}
