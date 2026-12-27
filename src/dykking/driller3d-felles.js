// The words the 3D drills are written in. A state only holds numbers, so the timeline can blend any two:
// where each second stage and each hand is, is a set of weights over named places.
export const VALVE_PLACES=["mouth","out","other","hang","reserve","away"];
export const HAND_PLACES=["rest","main","give","their","back","throat","clasp","ok","infl","maskTop","low"];
export const LOOKS=["ahead","other","up","hand"];
export const CAM_PLACES=["mid","aMain","aBack","aMouth","bMouth","aR","bR","bThroat","face","chest","bChest","station","buoy","span","legs","body","line","wake"];
const weights=names=>pick=>{
  const list=typeof pick==="string"?{[pick]:1}:pick;
  return Object.fromEntries(names.map(n=>[n,list[n]||0]));
};
export const at=weights(VALVE_PLACES),hand=weights(HAND_PLACES),look=weights(LOOKS);
const aim=weights(CAM_PLACES);
/** Camera: what it looks at, degrees round (0 is straight from +Z) and up, and the distance in metres. */
export const cam=(target,az,el,d)=>({t:aim(target),az,el,d});

export const diver=(p,{x=0,y=0,z=0,yaw=0,pitch=8}={})=>({[`${p}Pos`]:[x,y,z],[`${p}Yaw`]:yaw,[`${p}Pitch`]:pitch,
  [`${p}Look`]:look("ahead"),[`${p}Main`]:at("mouth"),[`${p}Back`]:at("reserve"),[`${p}R`]:hand("rest"),[`${p}L`]:hand("rest")});

export const SUITS=[{suit:"#132c4c",panel:"#d9741f",fins:"#e8913a"},{suit:"#6e2438",panel:"#454b55",fins:"#9aa3ab"}];
export const comma=v=>v.toFixed(1).replace(".",",");
