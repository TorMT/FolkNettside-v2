import {getGLTFRuntime} from "../../model/three-runtime.js?v=591c295688a8f6ffa7c2ab6b50c2cf52531dcadb";
import {modelDocumentFromThree} from "../three-model-import.js?v=591c295688a8f6ffa7c2ab6b50c2cf52531dcadb";
import {renderModelWorkbench} from "../model-workbench.js?v=591c295688a8f6ffa7c2ab6b50c2cf52531dcadb";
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
