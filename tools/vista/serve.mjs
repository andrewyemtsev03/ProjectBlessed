// The static server of the test scripts, on a port the system says is free. (With a port picked at random, two copies of the project could meet, and one photographed the other.)
import {createRequire} from 'node:module';const hs=createRequire(import.meta.url)('http-server');
export const serve=root=>new Promise((ok,no)=>{const s=hs.createServer({root,cache:-1,showDir:false});s.server.on('error',no);s.listen(0,'127.0.0.1',()=>ok({port:s.server.address().port,kill(){s.server.closeAllConnections?.();s.close()}}))});
