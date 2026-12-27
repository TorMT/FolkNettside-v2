let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646")
      .then(module=>module.default||module);
  }
  return promise;
}
