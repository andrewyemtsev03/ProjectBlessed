import * as THREE from 'three';
import { Hero } from '../hero.js';
import { weapons } from './equipment.js';
import { metal } from './metal.js';

// A private rig keeps fitting, pose, cloth and preview shots away from the live player.
export function fitting(canvas) {
  const scene = new THREE.Scene(), model = new Hero(scene);
  const camera = new THREE.OrthographicCamera(-2,2,2,-2,.1,30);
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  const blade = metal(true);
  model.chA=0; model.comboTime=0; model.fireTime=-1;
  let yaw = .22, lastX, current;
  const bounds = new THREE.Box3(), tip = new THREE.Vector3(), transform = new THREE.Matrix4();
  // Keep the hero's skinning and cloth vertex shaders. The world fragment pass
  // requires multiple render targets, so use independent portrait lighting here.
  for (const part of model.parts) {
    const mat = part.userData.a;
    mat.fragmentShader = `
      precision highp float;
      in vec3 vN; in vec2 vU; uniform sampler2D tC; out vec4 color;
      void main(){
        vec3 n=normalize(mat3(viewMatrix)*vN);
        if(!gl_FrontFacing)n=-n;
        vec3 c=texture(tC,vU).rgb;
        float key=max(0.,dot(n,normalize(vec3(-.7,.8,.65))));
        float rim=pow(1.-abs(n.z),3.);
        color=vec4(c*(.54+key*.74)+rim*vec3(.38,.23,.1)+.06*max(n.x,0.),1.);
      }`;
  }
  // Omit world occlusion silhouettes and trail passes.
  scene.traverse(o => { if(o.isMesh && !model.parts.includes(o)) o.layers.disableAll(); });
  function draw(){
    if(!canvas.clientWidth || !canvas.clientHeight)return;
    const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h;
    const scale=Math.min(2,devicePixelRatio,1440/Math.max(w,h));
    if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale))
      renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);
    camera.position.set(7*Math.sin(yaw),2,7*Math.cos(yaw));
    camera.lookAt(0,1.15,0); camera.updateMatrixWorld();
    // Include the blade in the framing, even for extended two-handed stances.
    bounds.min.set(-.86,-1.27,-10); bounds.max.set(.86,1.27,0);
    model.blade.updateWorldMatrix(true,false);
    transform.multiplyMatrices(camera.matrixWorldInverse,model.blade.matrixWorld);
    const points=model.blade.geometry.attributes.position;
    for(let i=0;i<points.count;i++)
      bounds.expandByPoint(tip.fromBufferAttribute(points,i).multiplyScalar(2.2).applyMatrix4(transform));
    const center=bounds.getCenter(tip);
    const half=Math.max(bounds.max.y-center.y,(bounds.max.x-center.x)/ratio)+.14;
    camera.left=center.x-half*ratio; camera.right=center.x+half*ratio;
    camera.top=center.y+half; camera.bottom=center.y-half;
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);lastX=e.clientX;};
  canvas.onpointermove=e=>{
    if(canvas.hasPointerCapture(e.pointerId)){yaw-=(e.clientX-lastX)*.012; lastX=e.clientX;draw();}
  };
  canvas.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();yaw+=e.key==='ArrowLeft' ? .25 : -.25;draw();
    }
  };
  new ResizeObserver(draw).observe(canvas);
  return id=>{
    if(id!==current){
      model.root.rotation.y=0; model.equip(id,weapons[id]);
      if(id!=='penitent'){
        blade.uniforms.finish.value=model.blade.material.uniforms.finish.value;
        model.blade.material=blade;
      }
      for(let i=0;i<12;i++) model.update(1/60,0,0);
      if(model.shut?.visible){
        const hand=model.fist2;
        const grip=model.sword.getWorldPosition(tip);
        const direction=new THREE.Vector3(0,1,0).transformDirection(model.sword.matrixWorld);
        grip.addScaledVector(direction,model.combo==='blood' ? .22 : .4);
        hand.position.copy(hand.parent.worldToLocal(grip));
      }
      current=id;
    }
    draw();
  };
}
