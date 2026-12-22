import {getGLTFRuntime} from "../../model/three-runtime.js?v=fe04759497af6221cc61a98950f3233e97dbb4a8";
import {modelDocumentFromThree} from "../three-model-import.js?v=fe04759497af6221cc61a98950f3233e97dbb4a8";
import {renderModelWorkbench} from "../model-workbench.js?v=fe04759497af6221cc61a98950f3233e97dbb4a8";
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
