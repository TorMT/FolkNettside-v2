import {getGLTFRuntime} from "../../model/three-runtime.js?v=4913c46f29ccf266bf7eb9b5e530fff5764e4678";
import {modelDocumentFromThree} from "../three-model-import.js?v=4913c46f29ccf266bf7eb9b5e530fff5764e4678";
import {renderModelWorkbench} from "../model-workbench.js?v=4913c46f29ccf266bf7eb9b5e530fff5764e4678";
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
