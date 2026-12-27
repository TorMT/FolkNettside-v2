/** Linear (Airy) wave theory at any depth, and a damped system with one degree of freedom. SI units. */
export const DEFAULTS=Object.freeze({rho:1025,g:9.81});
const TAU=2*Math.PI;

/** A typed number: comma or point, spaces allowed. null when empty, NaN when it is not a number. */
export function parseNumber(text){
  const clean=String(text??"").replace(/\s/g,"").replace("−","-").replace(",",".");
  if(!clean)return null;
  return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(clean)?Number(clean):NaN;
}

/** kd from y = ω²d/g by Newton on x·tanh x = y, started from Eckart's approximation. */
export function solveKd(y){
  if(!(y>0))return NaN;
  if(!Number.isFinite(y))return Infinity;
  let x=y/Math.sqrt(Math.tanh(y));
  for(let i=0;i<50;i++){
    const t=Math.tanh(x),step=(x*t-y)/(t+x*(1-t*t));
    x-=step;
    if(Math.abs(step)<=1e-14*x)break;
  }
  return x;
}
/** Wave number for angular frequency ω in depth d (Infinity for deep water). */
export function waveNumber(omega,depth=Infinity,g=DEFAULTS.g){
  return Number.isFinite(depth)?solveKd(omega*omega*depth/g)/depth:omega*omega/g;
}

/** Amplitude factors at height z (0 at still water, negative downwards), written so that large kd does not overflow. */
export function depthFactors(k,depth,z){
  const e=Math.exp(k*z),low=Number.isFinite(depth)?Math.exp(-2*k*(z+depth)):0,all=Number.isFinite(depth)?Math.exp(-2*k*depth):0;
  return {horizontal:e*(1+low)/(1-all),vertical:e*(1-low)/(1-all),pressure:e*(1+low)/(1+all)};
}

/** given: "T" period, "L" wavelength, "f" frequency or "w" angular frequency. depth Infinity is deep water. */
export function solveWave({given="T",value,height,depth=Infinity,z=0,rho=DEFAULTS.rho,g=DEFAULTS.g}){
  if(!(value>0&&Number.isFinite(value)))throw Error(({T:"Perioden",L:"Bølgelengden",f:"Frekvensen",w:"Vinkelfrekvensen"})[given]+" må være et tall større enn null.");
  if(!(height>0&&Number.isFinite(height)))throw Error("Bølgehøyden H må være større enn null.");
  if(!(depth>0))throw Error("Vanndypet d må være større enn null. La feltet stå tomt for dypt vann.");
  if(!(rho>0&&Number.isFinite(rho)))throw Error("Tettheten ρ må være større enn null.");
  if(!(g>0&&Number.isFinite(g)))throw Error("Tyngdeakselerasjonen g må være større enn null.");
  if(!(z<=0))throw Error("z måles opp fra stille vann, så punktet i vannet har z = 0 eller negativ z.");
  if(z<-depth)throw Error("z ligger under bunnen.");
  let omega,k;
  if(given==="L"){k=TAU/value;omega=Math.sqrt(g*k*(Number.isFinite(depth)?Math.tanh(k*depth):1))}
  else{omega=given==="T"?TAU/value:given==="f"?TAU*value:value;k=waveNumber(omega,depth,g)}
  const L=TAU/k,T=TAU/omega,kd=k*depth,a=height/2,c=omega/k;
  const n=.5*(1+(kd>350?0:2*kd/Math.sinh(2*kd))),energy=rho*g*height*height/8,factors=depthFactors(k,depth,z);
  const u=a*omega*factors.horizontal,w=a*omega*factors.vertical;
  const result={given,height,depth,z,rho,g,amplitude:a,omega,k,wavelength:L,period:T,frequency:1/T,kd,
    phaseSpeed:c,groupSpeed:n*c,steepness:height/L,steepnessLimit:.142*(Number.isFinite(depth)?Math.tanh(kd):1),
    regime:depth/L>.5?"deep":depth/L<.05?"shallow":"intermediate",energy,flux:energy*n*c,
    u,w,ax:u*omega,az:w*omega,pressure:rho*g*a*factors.pressure,
    ursell:Number.isFinite(depth)?height*L*L/depth**3:0};
  if(![L,T,u,w,result.flux,result.ax,result.az].every(Number.isFinite)||!(L>0&&T>0))throw Error("Tallene er for store eller for små til å regne med.");
  result.warnings=waveWarnings(result);
  return result;
}
export function waveWarnings({height,depth,steepness,steepnessLimit,ursell}){
  const list=[],ratio=steepness/steepnessLimit;
  if(ratio>1)list.push({level:"danger",text:"Bølgen er brattere enn brytningsgrensen 0,142·tanh(kd) og kan ikke finnes. Tallene gjelder ikke."});
  if(height/depth>.78)list.push({level:"danger",text:"H/d er over 0,78: bølgen bryter på dette dypet. Tallene gjelder ikke."});
  if(!list.length&&ratio>.5)list.push({level:"warn",text:"Bratt bølge, "+Math.round(ratio*100)+" % av brytningsgrensen. Lineær teori er unøyaktig; bruk Stokes eller strømfunksjonsteori."});
  if(!list.length&&ursell>26)list.push({level:"warn",text:"Ursell-tallet Hλ²/d³ er "+Math.round(ursell)+" (over 26). I så grunt vann beskriver lineær teori bølgeformen dårlig."});
  return list;
}

/* ---------- One degree of freedom: (m+a)·ü + c·u̇ + k·u = P0·sin ωt ---------- */

/** damping: {xi} or {c}. */
export function solveSystem({mass,added=0,stiffness,xi,c}){
  if(!(mass>0&&Number.isFinite(mass)))throw Error("Massen m må være større enn null.");
  if(!(added>=0&&Number.isFinite(added)))throw Error("Tilleggsmassen a kan ikke være negativ.");
  if(!(stiffness>0&&Number.isFinite(stiffness)))throw Error("Stivheten k må være større enn null.");
  const total=mass+added,omega0=Math.sqrt(stiffness/total),critical=2*total*omega0;
  const ratio=c!==undefined?c/critical:xi,damping=c!==undefined?c:xi*critical;
  if(!(ratio>=0&&Number.isFinite(ratio)))throw Error("Dempingen kan ikke være negativ.");
  if(!(omega0>0&&Number.isFinite(omega0)&&Number.isFinite(critical)))throw Error("Tallene er for store eller for små til å regne med.");
  const under=ratio<1,root=under?Math.sqrt(1-ratio*ratio):0;
  return {mass,added,total,stiffness,omega0,frequency0:omega0/TAU,period0:TAU/omega0,critical,xi:ratio,c:damping,
    omegaD:under?omega0*root:null,periodD:under?TAU/(omega0*root):null,
    decrement:under?TAU*ratio/root:null};
}
export function dlf(beta,xi){return 1/Math.hypot(1-beta*beta,2*xi*beta)}
/** How far the response lags the load, 0 to π. */
export function phaseLag(beta,xi){
  // Undamped on resonance the response lags a quarter period.
  return xi===0&&Math.abs(beta-1)<1e-9?Math.PI/2:Math.atan2(2*xi*beta,1-beta*beta);
}
export function transmissibility(beta,xi){return Math.hypot(1,2*xi*beta)*dlf(beta,xi)}

export function solveHarmonic(system,{load,omega}){
  if(!(load>=0&&Number.isFinite(load)))throw Error("Lasten P0 kan ikke være negativ.");
  if(!(omega>0&&Number.isFinite(omega)))throw Error("Lastfrekvensen må være større enn null.");
  const beta=omega/system.omega0,factor=dlf(beta,system.xi),static_=load/system.stiffness;
  const result={load,omega,beta,dlf:factor,phase:phaseLag(beta,system.xi),static:static_,
    amplitude:load?static_*factor:0,transmitted:load?load*transmissibility(beta,system.xi):0,
    peak:system.xi<Math.SQRT1_2&&system.xi>0?{beta:Math.sqrt(1-2*system.xi**2),dlf:1/(2*system.xi*Math.sqrt(1-system.xi**2))}:null};
  return result;
}

/** Closed form u(t) from u0 and v0. Returns {total(t), steady(t)}. */
export function timeResponse(system,{load=0,omega=0,u0=0,v0=0}={}){
  const {omega0:w0,xi,stiffness:k}=system;
  const beta=load?omega/w0:0;
  // Undamped exactly on resonance: the particular solution grows with time.
  const resonant=load&&xi===0&&Math.abs(beta-1)<1e-9;
  let steady,steady0=0,slope0=0;
  if(resonant)steady=t=>load/(2*k)*(Math.sin(w0*t)-w0*t*Math.cos(w0*t));
  else if(load){
    const U=load/k*dlf(beta,xi),lag=phaseLag(beta,xi);
    steady=t=>U*Math.sin(omega*t-lag);
    steady0=U*Math.sin(-lag);slope0=U*omega*Math.cos(-lag);
  }else steady=()=>0;
  const A=u0-steady0,B=v0-slope0;
  let free;
  if(Math.abs(xi-1)<1e-6)free=t=>Math.exp(-w0*t)*(A+(B+w0*A)*t);
  else if(xi<1){
    const wd=w0*Math.sqrt(1-xi*xi),C=(B+xi*w0*A)/wd;
    free=t=>Math.exp(-xi*w0*t)*(A*Math.cos(wd*t)+C*Math.sin(wd*t));
  }else{
    const s=Math.sqrt(xi*xi-1),r1=-w0/(xi+s),r2=-w0*(xi+s),C1=(B-r2*A)/(r1-r2),C2=A-C1;
    free=t=>C1*Math.exp(r1*t)+C2*Math.exp(r2*t);
  }
  return {total:t=>free(t)+steady(t),steady,resonant:Boolean(resonant)};
}

/** How long a time plot should be, and how many points it needs. */
export function timeWindow(system,{load=0,omega=0}={}){
  const T0=system.period0,TL=load?TAU/omega:0;
  const settle=system.xi>0?4/(Math.min(system.xi,1)*system.omega0):0;
  let span=Math.max(6*T0,Math.min(settle,20*T0),4*TL);
  if(system.xi>1)span=Math.max(span,4*(system.xi+Math.sqrt(system.xi**2-1))/system.omega0);
  const shortest=load?Math.min(T0,TL):T0;
  return {span,points:Math.min(6000,Math.max(600,Math.ceil(30*span/shortest)))};
}
