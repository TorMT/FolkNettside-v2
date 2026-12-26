import test from "node:test";
import assert from "node:assert/strict";
import {fluidProperties,toCelsius} from "../src/tools/fluid-properties.js";

const near=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);

test("temperature units map to the same Celsius value",()=>{
  near(toCelsius(20,"C"),20);
  near(toCelsius(68,"F"),20);
  near(toCelsius(293.15,"K"),20);
});

test("air legacy fit returns derived properties consistently",()=>{
  const r=fluidProperties("air",20,"C");
  near(r.density,1.204,1e-3);
  near(r.kinematicViscosity,r.dynamicViscosity/r.density,1e-16);
  near(r.thermalDiffusivity,r.conductivity/(r.density*r.cp),1e-16);
  near(r.prandtl,r.dynamicViscosity*r.cp/r.conductivity,1e-12);
  assert.equal(r.warnings.length,0);
});

test("water fit warns outside documented range while still physical",()=>{
  const r=fluidProperties("water",-5,"C");
  assert.equal(r.warnings.length,1);
});

test("water far outside liquid range is rejected, not given nonsense values",()=>{
  assert.throws(()=>fluidProperties("water",500,"C"),/ufysiske verdier/);
});

test("invalid absolute temperature is rejected",()=>{
  assert.throws(()=>fluidProperties("air",0,"K"),/absolutte nullpunktet/);
});

test("values agree with textbook tables",()=>{
  const close=(a,b,percent)=>assert.ok(Math.abs(a-b)/b<=percent/100,`${a} != ${b}`);
  // [density, viscosity, cp, conductivity]
  for(const [fluid,t,expected] of [
    ["water",20,[998.2,1.002e-3,4182,.598]],
    ["water",80,[971.8,.354e-3,4196,.670]],
    ["air",20,[1.204,1.82e-5,1006,.0257]],
    ["air",100,[.946,2.19e-5,1009,.0317]],
    ["nitrogen",20,[1.165,1.76e-5,1040,.0256]],
    ["co2",20,[1.842,1.47e-5,844,.0162]]
  ]){
    const r=fluidProperties(fluid,t);
    [r.density,r.dynamicViscosity,r.cp,r.conductivity].forEach((value,i)=>close(value,expected[i],3));
  }
  close(fluidProperties("water",20).thermalExpansion,.207e-3,2);
  assert.throws(()=>fluidProperties("air",""),/temperatur/);
});
