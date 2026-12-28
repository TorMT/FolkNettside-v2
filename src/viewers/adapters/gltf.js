import {getGLTFRuntime} from "../../model/three-runtime.js?v=26aac752a8980b550002c8b2546956192624adba";
import {modelDocumentFromThree} from "../three-model-import.js?v=26aac752a8980b550002c8b2546956192624adba";
import {renderModelWorkbench} from "../model-workbench.js?v=26aac752a8980b550002c8b2546956192624adba";
export async function render(container,resource){
  const url=resource.path||resource.url;
  const {GLTFLoader,MeshoptDecoder}=await getGLTFRuntime();
  const loader=new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const model=await loader.loadAsync(url);
  // glTF is Y-up by definition; the viewer is Z-up.
  model.scene.rotation.x=Math.PI/2;
  const documentModel=modelDocumentFromThree({
    scene:model.scene,name:resource.label||resource.name||"glTF model",format:"glTF",unit:"meter"
  });
  const viewer=await renderModelWorkbench(container,documentModel);
  return {...viewer,info:"glTF/GLB · "+documentModel.components.length+
    (documentModel.components.length===1?" del":" deler")+" · kun visning, ikke kontrollert for Hydro"};
}
