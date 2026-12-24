import {eclipseParts, finishes as fanFinishes} from './eclipse.js';
import * as T from 'three';
import {cherryParts, finishes} from './cherry.js';

// Pack the separate parts into one draw call for gallery thumbnails and inspection.
export function assembly(fan=false){
  const pattern=[], positions=[], normals=[], colors=[], surfaces=[], indices=[], travel=[];
  const p=new T.Vector3(),n=new T.Vector3();
  for(const {g,finish,shift} of (fan?eclipseParts():cherryParts())){
    const [hex,metal,rough]=(fan?fanFinishes:finishes)[finish], start=positions.length/3;
    const rgb=new T.Color(hex).convertLinearToSRGB();
    const {position,normal}=g.attributes;
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i); n.fromBufferAttribute(normal,i);
      if(fan){
        positions.push(-p.x/2800,-p.y/2800,p.z/2800);
        normals.push(-n.x,-n.y,n.z);
        travel.push(-shift.x/2800,-shift.y/2800,shift.z/2800);
        const uv=g.attributes.uv;
        pattern.push(...(finish==='silk'?[uv.getX(i),uv.getY(i)]:[-1,-1]));
      } else {
        positions.push((-p.y-300)/2800,(730-p.x)/2800,-p.z/2800);
        normals.push(-n.y,-n.x,-n.z);
        travel.push(-shift.y/2800,-shift.x/2800,-shift.z/2800);
      }
      colors.push(rgb.r,rgb.g,rgb.b);
      surfaces.push(rough,metal);
    }
    for(const index of g.index.array) indices.push(start+index);
    g.dispose();
  }
  const g=new T.BufferGeometry();
  for(const [key,values,size] of [['position',positions,3],['rest',positions,3],['normal',normals,3],['color',colors,3],['finish',surfaces,2]])
    g.setAttribute(key,new T.Float32BufferAttribute(values,size));
  if(fan) g.setAttribute('uv',new T.Float32BufferAttribute(pattern,2));
  g.setIndex(indices);
  g.computeBoundingBox();
  const pos=g.attributes.position;
  return {geometry:g, spread(amount){
    for(let i=0;i<positions.length;i++) pos.array[i]=positions[i]+travel[i]*amount;
    pos.needsUpdate=true;
  }};
}
