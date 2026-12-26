import {getGLTFRuntime} from "../../model/three-runtime.js?v=db63f5cc3d97cbf5ed61d8a09d6b07ada2cbb3ea";
import {modelDocumentFromThree} from "../three-model-import.js?v=db63f5cc3d97cbf5ed61d8a09d6b07ada2cbb3ea";
import {renderModelWorkbench} from "../model-workbench.js?v=db63f5cc3d97cbf5ed61d8a09d6b07ada2cbb3ea";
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
