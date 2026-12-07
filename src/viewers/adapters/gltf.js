import {getGLTFRuntime} from "../../model/three-runtime.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";
import {modelDocumentFromThree} from "../three-model-import.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";
import {renderModelWorkbench} from "../model-workbench.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";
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
