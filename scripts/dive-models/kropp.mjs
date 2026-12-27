// The diver the gear is mounted on, as plain numbers: trunk, neck and head. Used by the model scripts
// and their test.
/* ---------- the body nothing may go into ---------- */
/** y, half width, half depth of the trunk, measured around z = .12 */
const TRUNK=[[-.60,.10,.08],[-.52,.16,.10],[-.46,.168,.108],[-.36,.155,.104],[-.22,.162,.108],[-.08,.185,.112],[0,.19,.11],[.045,.17,.10],[.075,.10,.08]];
export const BODY={z:.12,neck:{r:.062,y:[.05,.16]},head:{c:[0,.235,.13],r:.098},mouth:[0,.172,.228]};
export function trunk(y){
  const t=Math.max(TRUNK[0][0],Math.min(TRUNK.at(-1)[0],y));
  let i=0;while(t>TRUNK[i+1][0])i++;
  const k=(t-TRUNK[i][0])/(TRUNK[i+1][0]-TRUNK[i][0]);
  return [TRUNK[i][1]+(TRUNK[i+1][1]-TRUNK[i][1])*k,TRUNK[i][2]+(TRUNK[i+1][2]-TRUNK[i][2])*k];
}
export const POWER=3;
/** How far outside the skin a point is (negative inside): trunk, neck and head. */
export function outside(p){
  let d=Infinity;
  if(p.y>TRUNK[0][0]&&p.y<TRUNK.at(-1)[0]){
    const [a,b]=trunk(p.y),x=p.x,z=p.z-BODY.z;
    const n=(Math.abs(x/a)**POWER+Math.abs(z/b)**POWER)**(1/POWER),r=Math.hypot(x,z);
    d=n<1e-6?-Math.min(a,b):r*(1-1/n);
  }
  if(p.y>=BODY.neck.y[0]&&p.y<=BODY.neck.y[1])d=Math.min(d,Math.hypot(p.x,p.z-BODY.z)-BODY.neck.r);
  const [cx,cy,cz]=BODY.head.c;
  return Math.min(d,Math.hypot(p.x-cx,p.y-cy,p.z-cz)-BODY.head.r);
}
