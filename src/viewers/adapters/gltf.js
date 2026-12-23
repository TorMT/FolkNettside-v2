import {getGLTFRuntime} from "../../model/three-runtime.js?v=aa656c4c60aca085feb37cd9549a1f08b7b788af";
import {modelDocumentFromThree} from "../three-model-import.js?v=aa656c4c60aca085feb37cd9549a1f08b7b788af";
import {renderModelWorkbench} from "../model-workbench.js?v=aa656c4c60aca085feb37cd9549a1f08b7b788af";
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
