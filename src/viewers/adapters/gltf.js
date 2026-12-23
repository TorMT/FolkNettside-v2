import {getGLTFRuntime} from "../../model/three-runtime.js?v=c6496bd0c69c7da586d6ead90b710f38013bc1d5";
import {modelDocumentFromThree} from "../three-model-import.js?v=c6496bd0c69c7da586d6ead90b710f38013bc1d5";
import {renderModelWorkbench} from "../model-workbench.js?v=c6496bd0c69c7da586d6ead90b710f38013bc1d5";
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
