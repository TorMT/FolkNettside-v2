// What the scene files of the second-stage packs added after the G260 share: parts laid on the mat,
// moves the engine has no name for, and threads whose direction the manual does not give.
import {KIT,scene,add,names} from "./service-scener.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {progress} from "./montering.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

export const TOOLS_OF=model=>`${model}+${model}-verktoy${KIT}`;
export const step=(navn,gjor,se,feil,kilde,merk)=>({navn,gjor,se,feil,kilde,merk});
export const run=(from,to)=>Array.from({length:to-from+1},(_,i)=>`D${from+i}`);

/* A move is given as a function of the time and written out as points along the way, which the engine
   walks with the same easing as `progress`. */
const eased=e=>e<.5?Math.cbrt(e/4):1-Math.cbrt(2*(1-e))/2;
export const track=(part,fn,n=121)=>({part,at:[0,1],points:Array.from({length:n},(_,i)=>fn(eased(i/(n-1))))});
export const ramp=(u,span)=>progress(u,span);
/** Turns by `angle` about `axis` over `out`, and back over `back`. */
export const there=(part,axis,angle,out,back)=>[{part,axis,turns:angle/(Math.PI*2),at:out},...back?[{part,axis,turns:-angle/(Math.PI*2),at:back}]:[]];
/** How far the middle of a part moves when it swings by `angle` about an axis along `axis` (0 x, 1 y, 2 z)
 *  through `pivot`. */
export function swing(middle,pivot,angle,axis=2){
  const [i,j]=[[1,2],[2,0],[0,1]][axis],a=middle[i]-pivot[i],b=middle[j]-pivot[j],out=[0,0,0];
  out[i]=a*Math.cos(angle)-b*Math.sin(angle)-a;out[j]=a*Math.sin(angle)+b*Math.cos(angle)-b;
  return out;
}

/** Takes away the arrow and the words of a thread: the part still turns, but no direction is claimed. */
export const unmarked=(made,...parts)=>({...made,arrow:made.arrow.filter(arrow=>!parts.includes(arrow.around)),tag:made.tag.filter(tag=>!(tag.arrow&&parts.includes(tag.part)))});
/** A tag at a fixed place. */
export const note=(text,pos,extra={})=>({part:text,text,pos,...extra});

/** The steps of one model. `lie` is where each part lies on the mat, [x, half its height, z], and `top` the
 *  height of the mat; `groups` are the parts that are taken out together and worked on at their own place.
 *  The discs named in `flat` are tipped to lie down when they are on the mat (their axis along x). */
export function bench({model,parts,cuts,lie,top,groups={},flat=[]}){
  const spec={model,parts,cuts,bench:{"Matte":[.005,top-.004,.1]},box:[[-.17,top,.02],[.19,top+.09,.25]]};
  /** `laid` lies on the mat, `apart` has been taken out of its group, `held` names the groups that are at
   *  their place on the mat instead of on the regulator, `carry` the groups that move there or back whole. */
  return ({laid=[],held=[],apart=[]}={},{items=[],off={},carry=[],spots={},tipped=true,...options}={})=>{
    const where={...lie,...spots};
    const lay=list=>Object.fromEntries(list.filter(name=>where[name]).map(name=>[name,[where[name][0],top+where[name][1],where[name][2]]]));
    const carried=Object.fromEntries(carry.flatMap(key=>groups[key].parts.map(name=>[name,groups[key].at])));
    const moving=items.flatMap(item=>[item.parts||[]].flat()).filter(name=>!carried[name]);
    const out=Object.fromEntries(held.flatMap(key=>groups[key].parts.filter(name=>!apart.includes(name)&&!moving.includes(name)&&!laid.includes(name)).map(name=>[name,groups[key].at])));
    let made=scene(spec,{place:lay([...laid,...apart,...moving]),off:{...out,...carried,...off},items,...options});
    /* A group that moves whole has no place of its own on the mat, so the engine's close-ups lose it on the
       way. One view holds both where it starts and where it ends. */
    if(carry.length)made={...made,keys:[{u:0,home:made.have.filter(name=>name!=="Matte"&&!made.place[name]),at:[0,0,0],extra:Object.keys(carried),tools:[],pad:1.08}]};
    if(!tipped)return made;
    // A quarter turn about z: standing on the regulator, lying on the mat.
    const down=[...laid,...apart].filter(name=>flat.includes(name)&&!moving.includes(name)).map(name=>({part:name,axis:[0,0,1],turns:-.25,at:[2,3]}));
    const going=made.in.filter(move=>flat.includes(move.part)&&!carried[move.part]).flatMap(move=>move.take?there(move.part,[0,0,1],Math.PI/2,move.at):[{part:move.part,axis:[0,0,1],turns:-.25,at:move.at}]);
    return {...made,spin:[...made.spin,...down,...going]};
  };
}
export {add,names};
