// "Ta fra hverandre" for the gear views: the planner works out which way each gear, shaft and cover can leave
// (explode-worker.js). Until it has, the view lays them out as before.
import {createExplodeClient} from "../model/explode-client.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {placeAt} from "../model/explode-plan.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";

/**
 * THREE, the units [{id,object,objects?}] (what moves as one; "objects" when it is several meshes side by side),
 * rest() which puts every rotation where it is at the start and gives a function that puts them back,
 * and update() which lays the view out again.
 */
export function createGearExplode({THREE,target,camera,controls,units,rest=()=>()=>{},update}){
  const list=units.map(unit=>({id:unit.id,objects:unit.objects||[unit.object]}));
  const homes=new Map(list.flatMap(unit=>unit.objects.map(object=>[object,object.position.clone()])));
  const status=document.createElement("p");
  status.className="gear-explode-status";
  status.setAttribute("role","status");
  status.hidden=true;
  target.append(status);
  function parts(){
    const restore=rest(),point=new THREE.Vector3();
    const out=list.map(unit=>{
      const positions=[],index=[];
      for(const object of unit.objects){
        const home=object.position.clone();
        object.position.copy(homes.get(object));
        object.updateWorldMatrix(true,true);
        object.traverse(mesh=>{
          if(!mesh.isMesh)return;
          const source=mesh.geometry.attributes.position,first=positions.length/3;
          for(let i=0;i<source.count;i++){
            point.fromBufferAttribute(source,i).applyMatrix4(mesh.matrixWorld);
            positions.push(point.x,point.y,point.z);
          }
          const own=mesh.geometry.index?.array;
          for(let i=0,n=own?own.length:source.count;i<n;i++)index.push(first+(own?own[i]:i));
        });
        object.position.copy(home);
      }
      return {id:unit.id,name:unit.id,label:"",positions:Float32Array.from(positions),index:Uint32Array.from(index)};
    });
    restore();
    return out;
  }
  const client=createExplodeClient({parts,onState:state=>{
    status.hidden=state!=="planning";
    status.textContent=state==="planning"?"Finner rekkefølgen …":"";
    if(state==="ready")update();
  }});
  const offset=[0,0,0];
  // The camera backs off as the parts spread, and looks at the middle of them.
  let was=null;
  function frame(){
    const box=new THREE.Box3();
    for(const unit of list)for(const object of unit.objects){object.updateWorldMatrix(true,true);box.expandByObject(object)}
    const now={centre:box.getCenter(new THREE.Vector3()),size:box.getSize(new THREE.Vector3()).length()};
    if(was){
      const away=camera.position.clone().sub(controls.target).multiplyScalar(now.size/was.size);
      controls.target.add(now.centre).sub(was.centre);
      camera.position.copy(controls.target).add(away);
      controls.update();
    }
    was=now;
  }
  return {
    /** Lays the units out for a slider value 0..1. False while there is no plan: lay them out as before. */
    place(value){
      const plan=value>0?client.get():null;
      if(plan&&!was){
        for(const unit of list)for(const object of unit.objects)object.position.copy(homes.get(object));
        frame();
      }
      for(const unit of list)for(const object of unit.objects){
        object.position.copy(homes.get(object));
        if(plan){placeAt(plan,unit.id,value,offset);object.position.x+=offset[0];object.position.y+=offset[1];object.position.z+=offset[2]}
      }
      if(was)frame();
      return value===0||Boolean(plan);
    },
    dispose(){client.dispose();status.remove()}
  };
}
