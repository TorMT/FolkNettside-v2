// Holtrop & Mennen (1982), "An approximate power prediction method", Int. Shipbuilding Progress 29.
// Checked against the paper's worked example in tests/holtrop.test.mjs.
// SI units; lcb in percent of the waterline length, positive forward of mid length.
import {ittc1957} from "./ittc1957.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";

export function holtropMennen({
  length,breadth,draft,draftForward=draft,volume,lcb,midshipCoefficient,waterplaneCoefficient,
  prismaticCoefficient=volume/(midshipCoefficient*breadth*draft*length),
  wettedSurface,speed,transomArea=0,bulbArea=0,bulbHeight=0,appendageArea=0,appendageFactor=1,sternShape=0,
  density=1025,kinematicViscosity=1.18831e-6,gravity=9.81
}){
  const L=length,B=breadth,T=draft,V=volume,Cp=prismaticCoefficient,Cm=midshipCoefficient,Cwp=waterplaneCoefficient;
  const Cb=V/(L*B*T),S=wettedSurface,q=.5*density*speed*speed;
  if(!(L>0&&B>0&&T>0&&V>0&&S>0&&speed>0))throw new Error("Holtrop-Mennen needs positive hull dimensions and speed");
  const {cf,froude:Fn}=ittc1957({length:L,wettedSurface:S,speed,density,kinematicViscosity,gravity});
  const LR=L*(1-Cp+.06*Cp*lcb/(4*Cp-1));
  const tl=T/L;
  const c12=tl>.05?tl**.2228446:tl>.02?48.2*(tl-.02)**2.078+.479948:.479948;
  const formFactor=(1+.003*sternShape)*(.93+c12*(B/LR)**.92497*(.95-Cp)**-.521448*(1-Cp+.0225*lcb)**.6906);
  const friction=q*S*cf;
  const appendage=q*appendageArea*appendageFactor*cf;

  const bl=B/L;
  const c7=bl<.11?.229577*bl**.33333:bl<=.25?bl:.5-.0625*L/B;
  const entranceAngle=1+89*Math.exp(-((L/B)**.80856*(1-Cwp)**.30484*(1-Cp-.0225*lcb)**.6367*(LR/B)**.34574*(100*V/L**3)**.16302));
  const c1=2223105*c7**3.78613*(T/B)**1.07961*(90-entranceAngle)**-1.37565;
  const c3=bulbArea>0?.56*bulbArea**1.5/(B*T*(.31*Math.sqrt(bulbArea)+draftForward-bulbHeight)):0;
  const c2=Math.exp(-1.89*Math.sqrt(c3));
  const c5=1-.8*transomArea/(B*T*Cm);
  const c16=Cp<.8?8.07981*Cp-13.8673*Cp**2+6.984388*Cp**3:1.73014-.7067*Cp;
  const m1=.0140407*L/T-1.75254*Math.cbrt(V)/L-4.79323*B/L-c16;
  const slender=L**3/V;
  const c15=slender<512?-1.69385:slender>1727?0:-1.69385+(L/Math.cbrt(V)-8)/2.36;
  const m2=c15*Cp**2*Math.exp(-.1*Fn**-2);
  const lambda=L/B<12?1.446*Cp-.03*L/B:1.446*Cp-.36;
  const wave=c1*c2*c5*V*density*gravity*Math.exp(m1*Fn**-.9+m2*Math.cos(lambda*Fn**-2));

  let bulb=0;
  if(bulbArea>0){
    const pb=.56*Math.sqrt(bulbArea)/(draftForward-1.5*bulbHeight);
    const fni=speed/Math.sqrt(gravity*(draftForward-bulbHeight-.25*Math.sqrt(bulbArea))+.15*speed**2);
    bulb=.11*Math.exp(-3*pb**-2)*fni**3*bulbArea**1.5*density*gravity/(1+fni**2);
  }
  let transom=0;
  if(transomArea>0){
    const fnt=speed/Math.sqrt(2*gravity*transomArea/(B+B*Cwp));
    transom=q*transomArea*(fnt<5?.2*(1-.2*fnt):0);
  }
  const c4=Math.min(draftForward/L,.04);
  const ca=.006*(L+100)**-.16-.00205+.003*Math.sqrt(L/7.5)*Cb**4*c2*(.04-c4);
  const correlation=q*(S+appendageArea)*ca;
  const total=friction*formFactor+appendage+wave+bulb+transom+correlation;
  return {froude:Fn,cf,formFactor,entranceAngle,friction,appendage,wave,bulb,transom,correlation,ca,total,
    effectivePower:total*speed};
}
