// A worker: the long part of the Lost Shore's ground (js/shore-ground.js), done beside the page
import {work} from './shore-ground.js';
onmessage=async({data:base})=>{try{const w=await work(base),all=[];for(const o of [w.G,...w.sand,w.floor])for(const k in o)if(ArrayBuffer.isView(o[k]))all.push(o[k].buffer);postMessage(w,all)}catch(e){postMessage({error:e.message})}};
