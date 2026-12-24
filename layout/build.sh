#!/bin/bash
# build.sh OUT.html: one file with everything in it. Needs a folder with esbuild, three and polygon-clipping in node_modules (default /tmp/esb)
D=$(cd "$(dirname "$0")" && pwd); N=${NODE_MODULES:-/tmp/esb/node_modules}
NODE_PATH=$N $N/.bin/esbuild "$D/main.js" --bundle --minify --format=iife --outfile=/tmp/layout-app.js --log-level=warning && python3 - "$D" "$1" <<'P'
import sys,base64
d,o=sys.argv[1:];f=lambda n:base64.b64encode(open(f'{d}/../game/fonts/{n}','rb').read()).decode();s=open(d+'/page.html').read()
s=s.replace('/*FONTS*/',''.join("@font-face{font-family:Grenze;font-weight:%d;src:url(data:font/woff2;base64,%s) format('woff2')}"%(w,f(n)) for w,n in((500,'grenze-500.woff2'),(700,'grenze-700.woff2'))))
s=s.replace('/*APP*/',open('/tmp/layout-app.js').read().replace('</script','<\\/script'));open(o,'w').write(s);print(round(len(s)/1024),'KB')
P
