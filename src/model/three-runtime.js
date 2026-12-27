// three.js for every viewer except the project scenes, served from this site (src/vendor/three/README.md).
let promise;
const load=()=>promise??=import("../vendor/three/three-full.min.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e").catch(error=>{promise=undefined;throw error});

export async function getThreeRuntime(){
  const THREE=await load();
  return {THREE,OrbitControls:THREE.OrbitControls};
}
export async function getGLTFRuntime(){
  const THREE=await load();
  return {THREE,OrbitControls:THREE.OrbitControls,GLTFLoader:THREE.GLTFLoader,MeshoptDecoder:THREE.MeshoptDecoder};
}
