// works out where a frozen one will break, off the page (frost-break.js: ask)
import {Ice} from './frost-break.js';
self.onmessage=({data:{n,o}})=>self.postMessage({n,ice:{...new Ice(o)}});
