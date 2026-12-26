import {getGLTFRuntime} from "../../model/three-runtime.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {modelDocumentFromThree} from "../three-model-import.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {renderModelWorkbench} from "../model-workbench.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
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
