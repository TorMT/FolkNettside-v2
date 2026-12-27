import test from "node:test";
import assert from "node:assert/strict";
import {parseNumber,solveKd,solveWave,solveSystem,solveHarmonic,dlf,phaseLag,transmissibility,timeResponse,timeWindow} from "../src/tools/waves-core.js";
import {num} from "../src/tools/waves-format.js";
import {computeWave,computeSystem,readHash,writeHash,wavesToolHTML,waveGroups,systemGroups,resultsText,
  WAVE_DEFAULTS,SYSTEM_DEFAULTS,WAVE_EXAMPLES,SYSTEM_EXAMPLES} from "../src/tools/waves-tool.js";
import {courseToolLinks} from "../src/tools/tools-index.js";

const near=(actual,expected,tolerance=1e-9,message)=>assert.ok(Math.abs(actual-expected)<=tolerance*Math.max(1,Math.abs(expected)),`${message||""} ${actual} ≠ ${expected}`);
const g=9.81,PI=Math.PI;

test("deep water, T = 10 s: λ = gT²/2π = 156.13 m, c = gT/2π = 15.61 m/s, cg = c/2",()=>{
  const r=solveWave({value:10,height:2});
  near(r.wavelength,g*100/(2*PI));assert.equal(r.wavelength.toFixed(1),"156.1");assert.equal(r.phaseSpeed.toFixed(1),"15.6");
  near(r.groupSpeed,r.phaseSpeed/2);assert.equal(r.regime,"deep");
});
test("a very large finite depth gives the deep-water wave, without overflow",()=>{
  const r=solveWave({value:5,height:1,depth:1e5,z:-1e4});
  near(r.wavelength,g*25/(2*PI));near(r.groupSpeed,r.phaseSpeed/2);assert.equal(r.u,0);assert.equal(r.pressure,0);
});
test("shallow water, T = 200 s on 5 m: c and cg tend to √(gd) = 7.004 m/s",()=>{
  const r=solveWave({value:200,height:.1,depth:5});
  near(r.phaseSpeed,Math.sqrt(g*5),3e-4);near(r.groupSpeed,Math.sqrt(g*5),1e-3);assert.equal(r.regime,"shallow");
  near(r.u,r.amplitude*Math.sqrt(g/5),1e-3,"u = a·√(g/d)");
});
test("textbook intermediate case, T = 10 s on d = 10 m: L = 92.37 m (Dean & Dalrymple tables, d/L0 = 0.0641 gives d/L = 0.1083)",()=>{
  near(solveWave({value:10,height:1,depth:10}).wavelength,92.37,1e-3);
});
test("dispersion: Newton satisfies x·tanh x = y from 1e-10 to 1e4",()=>{
  for(let power=-10;power<=4;power+=.25){const y=10**power,x=solveKd(y);near(x*Math.tanh(x)/y,1,1e-12,"y="+y)}
});
test("the four ways of giving the wave agree",()=>{
  const r=solveWave({value:8,height:1,depth:20});
  for(const [given,value] of [["L",r.wavelength],["f",1/8],["w",2*PI/8]])near(solveWave({given,value,height:1,depth:20}).period,8,1e-12,given);
});
test("energy per m²: ρgH²/8 = 1025·9.81·4/8 = 5027.6 J/m²; flux = E·cg = 39.2 kW/m for T = 10 s, H = 2 m",()=>{
  const r=solveWave({value:10,height:2});
  near(r.energy,5027.625);near(r.flux,5027.625*g*10/(4*PI));assert.equal((r.flux/1000).toFixed(1),"39.2");
});
test("deep water at the surface: u = w = πH/T, a = ωu, p = ρgH/2; all fall as e^(kz)",()=>{
  const r=solveWave({value:10,height:2});
  near(r.u,PI*2/10);near(r.w,r.u);near(r.ax,r.u*2*PI/10);near(r.pressure,1025*g);
  const down=solveWave({value:10,height:2,z:-r.wavelength/2});
  near(down.u/r.u,Math.exp(-PI),1e-12);near(down.pressure/r.pressure,Math.exp(-PI),1e-12);
});
test("at the bottom the vertical velocity is zero and u = aω/sinh kd, p = ρga/cosh kd",()=>{
  const r=solveWave({value:9,height:1.5,depth:15,z:-15});
  near(r.w,0);near(r.u,.75*r.omega/Math.sinh(r.kd));near(r.pressure,1025*g*.75/Math.cosh(r.kd));
});
test("breaking limits: H/λ above 0.142·tanh kd, H/d above 0.78, and Ursell above 26 are warned",()=>{
  assert.equal(solveWave({value:10,height:2}).warnings.length,0);
  assert.equal(solveWave({value:5,height:6}).warnings[0].level,"danger","H/λ = 0.154");
  assert.match(solveWave({value:5,height:4}).warnings[0].text,/Bratt/,"H/λ = 0.102");
  assert.ok(solveWave({value:10,height:2.4,depth:3}).warnings.some(w=>/0,78/.test(w.text)),"H/d = 0.8");
  assert.match(solveWave({value:10,height:.5,depth:3}).warnings[0].text,/Ursell/,"Ur = 0.5·53.5²/27 = 53");
});
test("impossible wave input is refused with a message",()=>{
  for(const bad of [{value:0},{value:-1},{height:0},{depth:0},{depth:-5},{z:1},{z:-20,depth:10},{rho:0},{g:-1},{value:1e-200}])
    assert.throws(()=>solveWave({value:10,height:1,...bad}),Error,JSON.stringify(bad));
});

test("m = 100 kg, k = 10 kN/m: ω0 = 10 rad/s, T0 = 0.628 s, c_cr = 2·√(km) = 2000 Ns/m",()=>{
  const s=solveSystem({mass:100,stiffness:1e4,xi:.1});
  near(s.omega0,10);near(s.period0,2*PI/10);near(s.critical,2000);near(s.c,200);near(s.omegaD,10*Math.sqrt(.99));
  near(s.decrement,2*PI*.1/Math.sqrt(.99),1e-12,"δ = 2πξ/√(1−ξ²)");
});
test("added mass lengthens the natural period by √((m+a)/m)",()=>{
  const dry=solveSystem({mass:500,stiffness:11400,xi:0}),wet=solveSystem({mass:500,added:350,stiffness:11400,xi:0});
  near(wet.period0/dry.period0,Math.sqrt(1.7));
});
test("damping given as c or as ξ is the same system",()=>{
  near(solveSystem({mass:100,stiffness:1e4,c:200}).xi,.1);
});
test("DLF: static limit 1, resonance 1/(2ξ), β = 2 undamped 1/3, peak 1/(2ξ√(1−ξ²)) at √(1−2ξ²)",()=>{
  near(dlf(0,.05),1);near(dlf(1,.05),10);near(dlf(2,0),1/3);
  const h=solveHarmonic(solveSystem({mass:1,stiffness:1,xi:.2}),{load:1,omega:1});
  near(h.peak.beta,Math.sqrt(.92));near(h.peak.dlf,1/(.4*Math.sqrt(.96)));near(dlf(h.peak.beta,.2),h.peak.dlf);
});
test("phase: 0 statically, 90° at resonance, 180° far above",()=>{
  near(phaseLag(0,.1),0);near(phaseLag(1,0),PI/2);near(phaseLag(1,.1),PI/2);near(phaseLag(100,.1),PI,1e-2);
});
test("transmitted force: ratio 1 at β = √2 for any damping",()=>{
  for(const xi of [0,.05,.3,1])near(transmissibility(Math.SQRT2,xi),1,1e-12,"ξ="+xi);
});

/** Classic fourth order Runge–Kutta of ü = (P sin ωt − c u̇ − k u)/m. */
function rk4(s,load,omega,u,v,end,steps){
  const h=end/steps,f=(t,u,v)=>(load*Math.sin(omega*t)-s.c*v-s.stiffness*u)/s.total,path=[[0,u]];
  for(let i=0;i<steps;i++){
    const t=i*h,a1=f(t,u,v),a2=f(t+h/2,u+h/2*v,v+h/2*a1),a3=f(t+h/2,u+h/2*v+h*h/4*a1,v+h/2*a2),a4=f(t+h,u+h*v+h*h/2*a2,v+h*a3);
    u+=h*v+h*h/6*(a1+a2+a3);v+=h/6*(a1+2*a2+2*a3+a4);path.push([t+h,u]);
  }
  return path;
}
test("closed-form time response equals RK4: under-, critically, over- and undamped, resonance and free",()=>{
  for(const [xi,load,omega] of [[.05,50,7],[.1,0,0],[0,20,4],[0,20,10],[1,50,7],[2.5,50,13],[.05,50,10],[.999999999,5,3]]){
    const s=solveSystem({mass:2,stiffness:200,xi}),response=timeResponse(s,{load,omega,u0:.1,v0:-.4});
    let worst=0,size=0;
    for(const [t,u] of rk4(s,load,omega,.1,-.4,6,6000)){worst=Math.max(worst,Math.abs(u-response.total(t)));size=Math.max(size,Math.abs(u))}
    assert.ok(worst<1e-6*Math.max(size,.1),`ξ=${xi} ω=${omega}: ${worst} of ${size}`);
  }
});
test("logarithmic decrement is what the free response shows between two peaks",()=>{
  const s=solveSystem({mass:1,stiffness:100,xi:.08}),r=timeResponse(s,{u0:1});
  near(Math.log(r.total(0)/r.total(s.periodD)),s.decrement,1e-12);
});
test("the time window stays drawable",()=>{
  for(const [xi,omega] of [[0,1],[.001,1000],[50,.001]]){
    const w=timeWindow(solveSystem({mass:1,stiffness:100,xi}),{load:1,omega});
    assert.ok(w.span>0&&Number.isFinite(w.span)&&w.points>=600&&w.points<=6000);
  }
});

test("comma and point, spaces and minus signs are read; anything else is not",()=>{
  for(const [text,value] of [["1,5",1.5],["1.5",1.5]," 10 000".length?["10 000",10000]:[],["−5",-5],[",5",.5],["1e3",1000]])assert.equal(parseNumber(text),value,text);
  assert.equal(parseNumber("  "),null);
  for(const text of ["1.234,5","abc","5m","Infinity","0x10"])assert.ok(Number.isNaN(parseNumber(text)),text);
});
test("messages name the field that is wrong",()=>{
  assert.throws(()=>computeWave({...WAVE_DEFAULTS,x:""}),{message:"Fyll inn perioden T.",field:"x"});
  assert.throws(()=>computeWave({...WAVE_DEFAULTS,H:"to"}),{field:"H"});
  assert.throws(()=>computeSystem({...SYSTEM_DEFAULTS,m:"-1"}),/Massen/);
  assert.throws(()=>computeSystem({...SYSTEM_DEFAULTS,P:"-1"}),/P0/);
  assert.equal(computeWave({...WAVE_DEFAULTS,d:""}).depth,Infinity);
});
test("units and the ways of giving the load frequency",()=>{
  const r=computeSystem({...SYSTEM_DEFAULTS,m:"0,5",mu:"t",a:"0,35"});
  near(r.system.total,850);near(r.system.stiffness,11400);near(r.harmonic.omega,PI/2);near(r.harmonic.load,2000);
  near(computeSystem({...SYSTEM_DEFAULTS,load:"beta",w:"1"}).harmonic.dlf,10);
  near(computeSystem({...SYSTEM_DEFAULTS,load:"f",w:"2"}).harmonic.omega,4*PI);
  assert.equal(computeSystem({...SYSTEM_DEFAULTS,P:"0",w:""}).harmonic,null);
});
test("every example calculates and every result has a number",()=>{
  for(const [name,values] of WAVE_EXAMPLES){
    const groups=waveGroups(computeWave({...WAVE_DEFAULTS,...values}));
    assert.ok(groups.every(group=>group.rows.every(row=>row[1]!=="–")),name);
  }
  for(const [name,values] of SYSTEM_EXAMPLES){
    const result=computeSystem({...SYSTEM_DEFAULTS,...values});
    assert.ok(result.harmonic&&systemGroups(result).length===3,name);
  }
  assert.match(resultsText("Bølge",waveGroups(computeWave(WAVE_DEFAULTS)),["T = 10 s"],"x#/tools/waves"),/Bølgelengde λ: 156 m[\s\S]*x#\/tools\/waves/);
});
test("Norwegian numbers",()=>{
  assert.equal(num(156.131),"156,1");assert.equal(num(Infinity),"∞");assert.equal(num(2.5e-7),"2,5·10⁻⁷");assert.equal(num(0),"0");
});
test("the address holds the calculation and is read back; unknown units fall back",()=>{
  const state={...SYSTEM_DEFAULTS,k:"11,4",xi:"0.1"},hash=writeHash("system",state);
  assert.match(hash,/^#\/tools\/waves\?tab=svingninger&/);
  const back=readHash(hash);assert.equal(back.tab,"system");assert.deepEqual(back.system,state);assert.deepEqual(back.wave,WAVE_DEFAULTS);
  assert.equal(readHash("#/tools/waves?tab=svingninger&mu=lb").system.mu,"kg");
  assert.equal(readHash("#/tools/waves?given=zz").wave.given,"T");
  const html=wavesToolHTML(readHash('#/tools/waves?H="><img>'));
  assert.doesNotMatch(html,/<img/);
});
test("course pages for marine dynamics and hydrodynamics link to the tool, others do not",()=>{
  for(const title of ["Marin dynamikk","Marin hydrodynamikk","Marin-Dynamikk"])assert.match(courseToolLinks({code:"X",title}),/#\/tools\/waves/,title);
  assert.equal(courseToolLinks({code:"TMA4100",title:"Matematikk 1"}),"");
});
