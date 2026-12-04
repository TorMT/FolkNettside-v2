import {getGLTFRuntime} from "../../model/three-runtime.js?v=9cadb07441d0974c42c1135c5cad1ae5827e01de";
import {modelDocumentFromThree} from "../three-model-import.js?v=9cadb07441d0974c42c1135c5cad1ae5827e01de";
import {renderModelWorkbench} from "../model-workbench.js?v=9cadb07441d0974c42c1135c5cad1ae5827e01de";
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
