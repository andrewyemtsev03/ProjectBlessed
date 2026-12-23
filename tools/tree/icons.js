const L=require('fs').readFileSync('icons.txt','utf8').split('\n'),d=require('@iconify-json/game-icons/icons.json').icons,C=88,n=18;let s='';
L.forEach((i,k)=>{s+=`<svg x="${(k%n)*C+4}" y="${(k/n|0)*C+4}" width="${C-8}" height="${C-8}" viewBox="0 0 512 512">${d[i].body}</svg>`});
const h=Math.ceil(L.length/n)*C;require('fs').writeFileSync('icons.html',`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${n*C}" height="${h}" style="color:#fff;display:block">${s}</svg>`);console.log(L.length,n*C,h)
