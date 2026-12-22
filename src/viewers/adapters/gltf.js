import {getGLTFRuntime} from "../../model/three-runtime.js?v=2a3c42056948020572ee2552440732a640b58d0f";
import {modelDocumentFromThree} from "../three-model-import.js?v=2a3c42056948020572ee2552440732a640b58d0f";
import {renderModelWorkbench} from "../model-workbench.js?v=2a3c42056948020572ee2552440732a640b58d0f";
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
