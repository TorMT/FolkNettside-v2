let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=fe880fc9931b46c7c047d6471d94838b381189c7")
      .then(module=>module.default||module);
  }
  return promise;
}
