// Water at 1 atm, every 10 °C from 0 to 100 °C (standard textbook values).
const WATER_CP=[4217,4192,4182,4178,4179,4181,4184,4190,4196,4205,4216];
const WATER_K=[0.561,0.580,0.598,0.615,0.631,0.644,0.654,0.663,0.670,0.675,0.679];

function table(values,t){
  const x=Math.min(10,Math.max(0,t/10)),i=Math.min(9,Math.floor(x));
  return values[i]+(values[i+1]-values[i])*(x-i);
}

// Kell's formula for the density of liquid water.
function waterDensity(t){
  return (999.83952+16.945176*t-7.9870401e-3*t**2-46.170461e-6*t**3+105.56302e-9*t**4-280.54253e-12*t**5)
    /(1+16.879850e-3*t);
}

// The gases: density follows the ideal gas law from the value at 0 °C, the rest are polynomials in °C.
export const FLUIDS={
  air:{name:"Luft",density0:1.2922,viscosity:[1.716e-5,5e-8,-3e-11,0],cp:[1005,0.017,0.00001,0],k:[0.02428,0.0000758,-1e-8,0],rangeC:[-20,200],note:"Gjelder ved omtrent 1 atm."},
  water:{name:"Vann",liquid:true,rangeC:[0,100],note:"Flytende vann ved 1 atm."},
  co2:{name:"Karbondioksid",density0:1.977,viscosity:[1.37e-5,5e-8,0,0],cp:[820,0.45,0.0005,0],k:[0.0146,0.00007,0,0],rangeC:[0,100],note:"Gjelder ved omtrent 1 atm."},
  argon:{name:"Argon",density0:1.784,viscosity:[2.1e-5,5.5e-8,0,0],cp:[520,0,0,0],k:[0.0163,0.00005,0,0],rangeC:[0,100],note:"Gjelder ved omtrent 1 atm."},
  helium:{name:"Helium",density0:0.1785,viscosity:[1.865e-5,3.8e-8,0,0],cp:[5193,0,0,0],k:[0.142,0.00036,0,0],rangeC:[0,100],note:"Gjelder ved omtrent 1 atm."},
  nitrogen:{name:"Nitrogen",density0:1.251,viscosity:[1.663e-5,5e-8,0,0],cp:[1040,0.01,0,0],k:[0.0242,0.00007,0,0],rangeC:[0,100],note:"Gjelder ved omtrent 1 atm."}
};

export function toCelsius(value,unit="C"){
  const t=String(value??"").trim()===""?NaN:Number(value);
  if(!Number.isFinite(t))throw new Error("Skriv inn en temperatur");
  if(unit==="C")return t;
  if(unit==="F")return (t-32)*5/9;
  if(unit==="K")return t-273.15;
  throw new Error(`Ukjent temperaturenhet: ${unit}`);
}

export function polynomial(coefficients,t){
  return coefficients[0]+coefficients[1]*t+coefficients[2]*t*t+coefficients[3]*t*t*t;
}

export function fluidProperties(fluidId,temperature,unit="C"){
  const fluid=FLUIDS[fluidId];
  if(!fluid)throw new Error(`Ukjent stoff: ${fluidId}`);
  const temperatureC=toCelsius(temperature,unit);
  const temperatureK=temperatureC+273.15;
  if(temperatureK<=0)throw new Error("Temperaturen må være over det absolutte nullpunktet");

  let density,dynamicViscosity,cp,conductivity,thermalExpansion;
  if(fluid.liquid){
    // Outside this span the formulas no longer mean anything.
    const usable=temperatureC>-30&&temperatureC<150;
    density=usable?waterDensity(temperatureC):NaN;
    // Vogel's formula.
    dynamicViscosity=2.414e-5*10**(247.8/(temperatureK-140));
    cp=table(WATER_CP,temperatureC);
    conductivity=table(WATER_K,temperatureC);
    thermalExpansion=-(waterDensity(temperatureC+.01)-waterDensity(temperatureC-.01))/(.02*density);
  }else{
    density=fluid.density0*273.15/temperatureK;
    dynamicViscosity=polynomial(fluid.viscosity,temperatureC);
    cp=polynomial(fluid.cp,temperatureC);
    conductivity=polynomial(fluid.k,temperatureC);
    thermalExpansion=1/temperatureK;
  }

  if(!(density>0&&dynamicViscosity>0&&cp>0&&conductivity>0)){
    throw new Error("Formelen gir ufysiske verdier ved denne temperaturen");
  }

  const warnings=[];
  if((temperatureC<fluid.rangeC[0]||temperatureC>fluid.rangeC[1])){
    warnings.push(`Utenfor gyldighetsområdet ${fluid.rangeC[0]} til ${fluid.rangeC[1]} °C. Bruk tallene med forsiktighet.`);
  }
  const kinematicViscosity=dynamicViscosity/density;
  const thermalDiffusivity=conductivity/(density*cp);
  const prandtl=dynamicViscosity*cp/conductivity;

  return {
    fluidId,name:fluid.name,temperatureC,temperatureK,
    density,dynamicViscosity,kinematicViscosity,cp,conductivity,
    thermalDiffusivity,prandtl,thermalExpansion,
    warnings,note:fluid.note
  };
}
