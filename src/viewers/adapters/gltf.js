import {getGLTFRuntime} from "../../model/three-runtime.js?v=07292e2ef316d00c1b89d63b6ff7251b6478f9df";
import {modelDocumentFromThree} from "../three-model-import.js?v=07292e2ef316d00c1b89d63b6ff7251b6478f9df";
import {renderModelWorkbench} from "../model-workbench.js?v=07292e2ef316d00c1b89d63b6ff7251b6478f9df";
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
