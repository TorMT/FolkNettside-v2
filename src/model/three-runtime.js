// three.js for every viewer except the project scenes, served from this site (src/vendor/three/README.md).
let promise;
const load=()=>promise??=import("../vendor/three/three-full.min.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0").catch(error=>{promise=undefined;throw error});

export async function getThreeRuntime(){
  const THREE=await load();
  return {THREE,OrbitControls:THREE.OrbitControls};
}
export async function getGLTFRuntime(){
  const THREE=await load();
  return {THREE,OrbitControls:THREE.OrbitControls,GLTFLoader:THREE.GLTFLoader,MeshoptDecoder:THREE.MeshoptDecoder};
}
