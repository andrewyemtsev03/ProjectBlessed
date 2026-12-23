G.enter(true);for(let i=0;i<30;i++)G.step(.03);
const g=G.game,U=G.U;g.hero.root.visible=false;g.hero.cloak.m.visible=false;for(const c of g.crows)c.g.visible=false;for(const b of g.breaks)b.m.visible=false;g.chipM.visible=false;
G.scene.traverse(o=>{if(o.material&&o.material.uniforms&&o.material.uniforms.uBox)o.visible=false;if(o.geometry&&o.geometry.attributes.aS)o.visible=false});
const P=G.ink.print;if(!P.userData.c){P.userData.c=1;P.fragmentShader=P.fragmentShader.replace("C*=1.+(g-.5)*.42*mid;","mid=0.;").replace("smoothstep(.35,1.4,vg)*.5","0.");P.needsUpdate=true}
P.uniforms.frame.value=0;P.uniforms.dim.value=0;U.uFog.value.set(400,900,0);U.uCut.value.w=0;U.uDC.value[0].set(0,0,0);U.uDC.value[1].set(0,0,0);
window.SHOT=(t,h,amb,moon)=>{U.uAmb.value.setRGB(...amb);U.uMoonCol.value.setRGB(...moon);const c=G.cam,D=120,p=.76,y=Math.PI/4;c.position.set(t[0]+Math.sin(y)*Math.cos(p)*D,t[1]+Math.sin(p)*D,t[2]+Math.cos(y)*Math.cos(p)*D);c.lookAt(...t);c.fov=2*Math.atan(h/2/D)*180/Math.PI;c.near=40;c.far=260;c.updateProjectionMatrix();c.updateMatrixWorld(true)};
