// A gloved hand laid round what it holds.
import {hand} from "./hender.mjs";
import {THREE,V,clean} from "./dykking-drakt-lib.mjs";
const made=new Map();
/** The hand of `shape` (see hender.mjs), its point `local` put on `p`, the thumb towards `u` and the
 *  fingers towards `w`. `left` mirrors it. */
export function placed(shape,p,u,w,{local=[0,.022,.078],left=false,scale=1}={}){
  if(!made.has(shape))made.set(shape,hand(shape));
  const g=clean(made.get(shape)),W=V(...w).normalize(),U=V(...u).addScaledVector(W,-V(...u).dot(W)).normalize(),N=V().crossVectors(W,U);
  g.translate(-local[0],-local[1],-local[2]);
  if(left){g.scale(-1,1,1);const i=g.index.array;for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t}}
  g.scale(scale,scale,scale);
  g.applyMatrix4(new THREE.Matrix4().makeBasis(left?U.clone().negate():U,N,W).setPosition(...p));
  if(left)g.applyMatrix4(new THREE.Matrix4());
  return g;
}
