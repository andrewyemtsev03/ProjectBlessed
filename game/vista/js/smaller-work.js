// A worker: pictures made smaller beside the page (js/smaller.js)
postMessage('here');
onmessage=async({data:{id,i,o}})=>{let small=null;try{small=await createImageBitmap(i,o)}catch{return postMessage({id,big:i},[i])}i.close();postMessage({id,small},[small])};
