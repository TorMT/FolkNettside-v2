import {getGLTFRuntime} from "../../model/three-runtime.js?v=b68394ca5e82e0aa74a5269d86de2ee2b3a847df";
import {modelDocumentFromThree} from "../three-model-import.js?v=b68394ca5e82e0aa74a5269d86de2ee2b3a847df";
import {renderModelWorkbench} from "../model-workbench.js?v=b68394ca5e82e0aa74a5269d86de2ee2b3a847df";
export async function render(container,resource){
  const url=resource.path||resource.url;
  const {GLTFLoader,MeshoptDecoder}=await getGLTFRuntime();
  const loader=new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const model=await loader.loadAsync(url);
  const documentModel=modelDocumentFromThree({
    scene:model.scene,name:resource.label||resource.name||"glTF model",format:"glTF",unit:"meter"
  });
  const viewer=await renderModelWorkbench(container,documentModel);
  return {...viewer,info:"glTF/GLB · "+documentModel.components.length+
    " mesh objects · visual preview, not validated for Hydro"};
}
