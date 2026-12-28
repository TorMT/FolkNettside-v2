// Lays the discs and rings of the S600, Cyklon and Jetstream flat wherever they are on the mat. Run on the
// finished scenes, so that a step's own turns cannot undo it.

/** A quarter turn: about z for a part whose axis is along x, about x for one that faces +z. */
export const ALONG_X={axis:[0,0,1],turns:.25},FACING={axis:[1,0,0],turns:-.25};

/** `tips` names each part with its quarter turn. `upright` names, per step, parts that stand on the mat on purpose. */
export function liggFlatt(scenes,tips,upright={}){
  for(const [id,scene] of Object.entries(scenes)){
    const spin=[];
    for(const [part,{axis,turns}] of Object.entries(tips)){
      // Not on the mat in this step: mounted, or carried along with its group.
      if(!scene.place?.[part]||upright[id]?.includes(part))continue;
      const move=scene.in?.find(item=>item.part===part);
      if(!move){spin.push({part,axis,turns:-turns,at:[2,3]});continue}
      // It turns in the middle of the way, while it is still well above the mat.
      const [from,to]=move.at,at=share=>from+(to-from)*share;
      if(move.take)spin.push({part,axis,turns:-turns,at:[2,3]},{part,axis,turns,at:[at(.3),at(.6)]});
      else if(move.put)spin.push({part,axis,turns:-turns,at:[at(.4),at(.7)]});
    }
    if(spin.length)scenes[id]={...scene,spin:[...scene.spin||[],...spin]};
  }
  return scenes;
}
