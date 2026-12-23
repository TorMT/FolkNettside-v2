import {getGLTFRuntime} from "../../model/three-runtime.js?v=d4fa10d7d1b18479226add17ec8eb60ca0c8fe9b";
import {modelDocumentFromThree} from "../three-model-import.js?v=d4fa10d7d1b18479226add17ec8eb60ca0c8fe9b";
import {renderModelWorkbench} from "../model-workbench.js?v=d4fa10d7d1b18479226add17ec8eb60ca0c8fe9b";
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
