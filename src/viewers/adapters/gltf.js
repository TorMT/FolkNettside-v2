import {getGLTFRuntime} from "../../model/three-runtime.js?v=2f1f1febb69f72d91fda7d3c299f453114ecf76b";
import {modelDocumentFromThree} from "../three-model-import.js?v=2f1f1febb69f72d91fda7d3c299f453114ecf76b";
import {renderModelWorkbench} from "../model-workbench.js?v=2f1f1febb69f72d91fda7d3c299f453114ecf76b";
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
