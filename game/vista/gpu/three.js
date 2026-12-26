// What the shared modules of the Vista (hero, cloth, chains, the shrine itself) get when they ask for 'three' on this page: the same release with the WebGPU renderer in it.
// One name is ours: hero.js wraps its bent vertices in a GLBufferAttribute. Here that is a storage buffer the graphics card writes in a compute pass (skin.js).
export * from './lib/three.webgpu.js';
import {StorageBufferAttribute} from './lib/three.webgpu.js';
export class GLBufferAttribute{constructor(buffer,type,size,bytes,count){return buffer.attribute??=Object.assign(new StorageBufferAttribute(new Float32Array(count*4),4),{shared:buffer})}}
