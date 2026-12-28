import {getGLTFRuntime} from "../../model/three-runtime.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {modelDocumentFromThree} from "../three-model-import.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {renderModelWorkbench} from "../model-workbench.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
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
