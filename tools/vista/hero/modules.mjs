// Lets the scripts here, and the browser modules they borrow from game/vista/js, find their packages: in tools/vista/node_modules, or in the folder HERO_MODULES names.
import {registerHooks} from 'node:module';import {fileURLToPath,pathToFileURL} from 'node:url';import path from 'node:path';
export const base=process.env.HERO_MODULES||fileURLToPath(new URL('..',import.meta.url));const from=pathToFileURL(path.join(base,'x.js')).href;
registerHooks({resolve:(s,c,next)=>/^(@|[a-z][\w-]*(\/|$))/.test(s)&&!c.parentURL?.includes('node_modules')?next(s,{...c,parentURL:from}):next(s,c)});
