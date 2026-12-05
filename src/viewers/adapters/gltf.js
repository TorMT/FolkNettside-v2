import {getGLTFRuntime} from "../../model/three-runtime.js?v=b251c1b19753bdc63cdacd9bb8d8c7236a816cb3";
import {modelDocumentFromThree} from "../three-model-import.js?v=b251c1b19753bdc63cdacd9bb8d8c7236a816cb3";
import {renderModelWorkbench} from "../model-workbench.js?v=b251c1b19753bdc63cdacd9bb8d8c7236a816cb3";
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
