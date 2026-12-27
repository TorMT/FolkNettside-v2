let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e")
      .then(module=>module.default||module);
  }
  return promise;
}
