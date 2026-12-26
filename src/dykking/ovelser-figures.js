// One drawing per session. A diver is a few paths; draw(root, seconds) sets their shape,
// so the same code gives a still picture at 0 seconds and a loop when the session is open.
const f=p=>p.map(v=>v.toFixed(1)).join(" ");
const dir=a=>[Math.cos(a),Math.sin(a)];
const along=(p,a,len)=>[p[0]+Math.cos(a)*len,p[1]+Math.sin(a)*len];
const smooth=x=>x*x*(3-2*x);
// A limb as a soft curve. The bend moves the middle sideways, so limbs are not straight sticks.
const limb=(a,b,bend=0)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;
  const cx=(a[0]+b[0])/2-dy/L*bend,cy=(a[1]+b[1])/2+dx/L*bend;
  return `M${f(a)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${f(b)}`;
};
const BASE=`<path class="dy-ov-surface" d="M0 16Q40 8 80 16T160 16T240 16T320 16"/><path class="dy-ov-sand" d="M0 178Q80 168 160 178T320 174V200H0Z"/>`;
const KEYS=["tank","legA","legB","torso","armA","armB","head"];
const diverMarkup=p=>`<g class="dy-ov-diver">${KEYS.map(k=>`<path data-p="${p}-${k}"/>`).join("")}</g>`;

/** Where the head of a diver is. Used by the drawings that need the mouth. */
export const headOf=(x,y,rot)=>along(along([x,y],rot,56),rot,14);

/** Sets the shape of one diver. p is the prefix, so two divers can share one drawing. */
function pose(root,p,{x,y,rot=0,arms=[0,0],legs=[Math.PI,Math.PI],kb=[0,0]}){
  const H=[x,y],S=along(H,rot,56),Hd=headOf(x,y,rot),D=dir(rot);
  // The tank sits on the back, which is the side pointing up on screen.
  let n=[-Math.sin(rot),Math.cos(rot)];if(n[1]>0)n=[-n[0],-n[1]];
  const T=d=>[H[0]+n[0]*8+D[0]*d,H[1]+n[1]*8+D[1]*d];
  const arm=(a,side)=>{const E=along(S,a,22),Wr=along(E,a+(side?-.2:.2),20);return limb(S,E)+limb(E,Wr)};
  const leg=(a,k)=>{const K=along(H,a,30),F=along(K,a+k,30);return limb(H,K)+limb(K,F)};
  const set={
    tank:`M${f(T(-8))}L${f(T(40))}`,
    torso:`M${f(H)}L${f(S)}`,
    head:`M${(Hd[0]-10).toFixed(1)} ${Hd[1].toFixed(1)}A10 10 0 1 0 ${(Hd[0]+10).toFixed(1)} ${Hd[1].toFixed(1)}A10 10 0 1 0 ${(Hd[0]-10).toFixed(1)} ${Hd[1].toFixed(1)}Z`,
    armA:arm(arms[0],0),armB:arm(arms[1],1),
    legA:leg(legs[0],kb[0]),legB:leg(legs[1],kb[1])
  };
  for(const k of KEYS)root.querySelector(`[data-p="${p}-${k}"]`)?.setAttribute("d",set[k]);
}
const setAt=(root,key,attrs)=>{const el=root.querySelector(`[data-p="${key}"]`);if(el)for(const[k,v]of Object.entries(attrs))el.setAttribute(k,v)};
const svg=(label,scene,divers)=>`<svg class="dy-ov-svg" viewBox="0 0 320 200" role="img" aria-label="${label}" focusable="false">${BASE}${scene}${divers.map(diverMarkup).join("")}</svg>`;

const FIGURES={
  // Breathing: the diver rises on the in-breath and sinks on the out-breath.
  pust:{
    svg:svg("Dykker som stiger og synker med pusten",`<path class="dy-ov-ref" d="M222 176q4-16 18-17t20 14z"/><circle class="dy-ov-bubble" data-p="b0" r="2.5"/><circle class="dy-ov-bubble" data-p="b1" r="3"/><circle class="dy-ov-bubble" data-p="b2" r="3.5"/>`,["d"]),
    draw(root,t){
      const up=Math.sin(2*Math.PI*t/5);
      pose(root,"d",{x:160,y:104-9*up,rot:-.04,arms:[.4,-.4],legs:[Math.PI-.15,Math.PI+.15]});
      for(let i=0;i<3;i++){
        const r=(t*26+i*36)%110;
        setAt(root,`b${i}`,{cx:190+i*8,cy:150-r,opacity:(1-r/110)*(up<0?.9:.35)});
      }
    }
  },
  // Up and down: the depth follows a slow loop between 6 and 9 m, resting at 6 m.
  "opp-ned":{
    svg:svg("Dykker som går mellom 9 og 6 m langs en line",`<path class="dy-ov-line" d="M70 20V176"/><path class="dy-ov-tick" data-p="t6" d="M58 104H82"/><path class="dy-ov-tick" data-p="t9" d="M58 146H82"/>`,["d"]),
    draw(root,t){
      const depth=7.5-1.5*Math.cos(2*Math.PI*t/10);
      pose(root,"d",{x:160,y:20+depth*14,rot:-.2,arms:[-.3,.3],legs:[Math.PI-.2,Math.PI+.2]});
    }
  },
  // Balance: the diver opens into a star and closes into a spike, slowly.
  balanse:{
    svg:svg("Dykker som veksler mellom sjøstjerne og spiker",``,["d"]),
    draw(root,t){
      const k=.5+.5*Math.sin(2*Math.PI*t/8);
      const L=(a,b)=>a+(b-a)*k;
      pose(root,"d",{x:160,y:104,rot:0,arms:[L(-.12,-1.1),L(.12,Math.PI+1.1)],legs:[L(Math.PI-.05,.9),L(Math.PI+.05,Math.PI-.9)]});
    }
  },
  // Trim: the arms, legs and head move one at a time; two dots show the balance points.
  trim:{
    svg:svg("Dykker som flytter armer, bein og hode hver for seg",`<circle class="dy-ov-cog" data-p="cog" r="5"/><circle class="dy-ov-buoy" data-p="buoy" r="5"/>`,["d"]),
    draw(root,t){
      const w=2*Math.PI*t/6,s1=Math.max(0,Math.sin(w)),s2=Math.max(0,Math.sin(w+2.1)),rot=.12*Math.sin(w+4.2);
      const x=160,y=104;
      pose(root,"d",{x,y,rot,arms:[-.1-.6*s1,.1+.6*s1],legs:[Math.PI-.05-.5*s2,Math.PI+.05+.5*s2]});
      const D=dir(rot),H=[x,y];
      setAt(root,"cog",{cx:(H[0]+D[0]*26).toFixed(1),cy:(H[1]+D[1]*26).toFixed(1)});
      setAt(root,"buoy",{cx:(H[0]+D[0]*44-Math.sin(rot)*-8).toFixed(1),cy:(H[1]+D[1]*44+Math.cos(rot)*-8).toFixed(1)});
    }
  },
  // Flutter kick: the legs beat up and down out of step, and the diver moves in a slow loop.
  flutter:{
    svg:svg("Dykker som sparker med flutterspark langs bunnen",`<circle class="dy-ov-puff" data-p="p0" r="4"/><circle class="dy-ov-puff" data-p="p1" r="5"/><circle class="dy-ov-puff" data-p="p2" r="6"/>`,["d"]),
    draw(root,t){
      const x=160+90*Math.sin(2*Math.PI*t/16),y=150;
      const beat=Math.sin(2*Math.PI*t/.9),vel=Math.abs(Math.cos(2*Math.PI*t/.9));
      pose(root,"d",{x,y,rot:0,arms:[-.3,.3],legs:[Math.PI-.1+.4*beat,Math.PI+.1-.4*beat]});
      for(let i=0;i<3;i++)setAt(root,`p${i}`,{cx:(x-24-i*14).toFixed(1),cy:(170-i*4).toFixed(1),opacity:(.15+.6*vel*(1-i/3)).toFixed(2)});
    }
  },
  // Frog kick: the knees bend for a short push, then the legs rest while the diver glides.
  frosk:{
    svg:svg("Dykker som sparker med froskespark",`<circle class="dy-ov-puff" data-p="p0" r="5"/>`,["d"]),
    draw(root,t){
      const p=(t%3)/3,kick=p<.35?Math.sin(Math.PI*p/.35):0;
      pose(root,"d",{x:160+14*Math.sin(2*Math.PI*t/3),y:150,rot:0,arms:[-.3,.3],legs:[Math.PI-.25+.2*kick,Math.PI+.25-.2*kick],kb:[1.6*kick,-1.6*kick]});
      setAt(root,"p0",{cx:(160-30).toFixed(1),cy:170,opacity:(.1+.5*kick).toFixed(2)});
    }
  },
  // Five skills: the active arm moves to the valve, the reserve, out to a buddy, and to the mask.
  grunnferdigheter:{
    svg:svg("Dykker som gjør fem grunnferdigheter",`<path class="dy-ov-mask" data-p="mask" d=""/>`,["d"]),
    draw(root,t){
      const targets=[-1.9,2.6,.1,-1.6,-2.1];
      const k=Math.floor(t/3)%5,fr=smooth((t%3)/3),i2=(k+1)%5;
      const a=targets[k]+(targets[i2]-targets[k])*fr;
      pose(root,"d",{x:160,y:150,rot:-Math.PI/2,arms:[a,Math.PI/2+.4],legs:[Math.PI/2-.12,Math.PI/2+.12]});
      const Hd=headOf(160,150,-Math.PI/2),mask=k===3||(k===4&&fr<.5);
      setAt(root,"mask",{d:`M${(Hd[0]-8).toFixed(1)} ${(Hd[1]+1).toFixed(1)}Q${Hd[0].toFixed(1)} ${(Hd[1]+8).toFixed(1)} ${(Hd[0]+8).toFixed(1)} ${(Hd[1]+1).toFixed(1)}`,opacity:mask?1:0});
    }
  },
  // Gas sharing: the mouthpiece goes from one diver to the other on a hose and back.
  gass:{
    svg:svg("To dykkere, der den ene gir ventilen til den andre",`<path class="dy-ov-hose" data-p="hose" d=""/><circle class="dy-ov-reg" data-p="reg" r="5"/>`,["a","b"]),
    draw(root,t){
      const bob=Math.sin(2*Math.PI*t/4);
      const A=[105,120+2*bob],B=[215,120-2*bob];
      pose(root,"a",{x:A[0],y:A[1],rot:.05,arms:[.1,-.1],legs:[Math.PI-.1,Math.PI+.1]});
      pose(root,"b",{x:B[0],y:B[1],rot:Math.PI-.05,arms:[Math.PI-.2,Math.PI+.2],legs:[.1,-.1]});
      // Ten seconds: give over for three, hold for two, give back for three, hold for two.
      const c=t%10;
      const s=c<3?smooth(c/3):c<5?1:c<8?1-smooth((c-5)/3):0;
      const hA=headOf(A[0],A[1],.05),hB=headOf(B[0],B[1],Math.PI-.05);
      const M=[hA[0]+(hB[0]-hA[0])*s,hA[1]+(hB[1]-hA[1])*s];
      setAt(root,"hose",{d:limb(hA,M,14)});
      setAt(root,"reg",{cx:M[0].toFixed(1),cy:M[1].toFixed(1)});
    }
  }
};

/** The drawing and its animation for one session id. */
export function figureFor(id){return FIGURES[id]??null}
