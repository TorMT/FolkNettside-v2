export const INPUTS={
  P:{label:"Trykk"},
  T:{label:"Temperatur"},
  H:{label:"Entalpi"},
  U:{label:"Indre energi"},
  S:{label:"Entropi"},
  D:{label:"Tetthet"},
  Q:{label:"Dampkvalitet"}
};

export const OUTPUTS=[
  ["T","Temperatur"],
  ["P","Trykk"],
  ["D","Tetthet"],
  ["H","Entalpi"],
  ["S","Entropi"],
  ["U","Indre energi"],
  ["Cp","Cp"],
  ["Cv","Cv"],
  ["viscosity","Viskositet"],
  ["conductivity","Varmeledningsevne"],
  ["speed_sound","Lydhastighet"],
  ["Prandtl","Prandtls tall"],
  ["Q","Dampkvalitet"]
];

export const COOLPROP_OUTPUT_ALIASES={
  Cp:["Cp","Cpmass","C","CPMASS"],
  Cv:["Cv","Cvmass","O","CVMASS"],
  speed_sound:["speed_sound","speed_of_sound","A","SPEED_OF_SOUND"],
  viscosity:["viscosity","V","VISCOSITY"],
  conductivity:["conductivity","L","CONDUCTIVITY"],
  Prandtl:["Prandtl","PRANDTL"]
};

export function propsSIOutput(engine,key,input1,value1SI,input2,value2SI,fluid){
  const candidates=COOLPROP_OUTPUT_ALIASES[key]||[key];
  let lastError=null;
  for(const candidate of candidates){
    try{
      const value=engine.propsSI(candidate,input1,value1SI,input2,value2SI,fluid);
      if(Number.isFinite(Number(value)))return {value:Number(value),key:candidate};
      lastError=new Error(`${candidate} ga ingen endelig verdi`);
    }catch(error){
      lastError=error;
    }
  }
  throw lastError||new Error(`CoolProp har ingen verdi for ${key}`);
}

export const DEFAULT_FLUIDS=["Air","Water","Ammonia","Propane","CO2","Nitrogen","Oxygen","Helium","Methane","R134a"];

export const FLUID_NAMES={Air:"Luft",Water:"Vann",Ammonia:"Ammoniakk",Propane:"Propan",CO2:"CO₂",Nitrogen:"Nitrogen",Oxygen:"Oksygen",Helium:"Helium",Methane:"Metan",R134a:"R134a"};

export const TABLE4_R_SPEC={
  Air:287.058,
  Water:461.526,
  Nitrogen:296.803,
  CO2:188.924,
  CarbonDioxide:188.924
};

export const TABLE4_PRESETS={
  Air:{
    label:"Tabell 4, luft",
    fluid:"Air",
    format:"TP",
    units:{pressure:"bar",temperature:"C"},
    rows:"25,1\n790,1\n30,12\n810,12\n-120,40\n390,40"
  },
  Water:{
    label:"Tabell 4, vanndamp",
    fluid:"Water",
    format:"TP",
    units:{pressure:"bar",temperature:"C"},
    rows:"90,0.5\n310,0.5\n150,3\n410,3\n410,300\n880,300"
  }
};

export const DEFAULT_UNITS={
  pressure:"bar",
  temperature:"C",
  energy:"kJkg",
  entropy:"kJkgK"
};

export const PROCESS_TYPES={
  isobaric:{label:"Isobar (konstant trykk)",constant:"P",targets:["T","H","S","Q","D"]},
  isothermal:{label:"Isoterm (konstant temperatur)",constant:"T",targets:["P","H","S","Q","D"]},
  isentropic:{label:"Isentrop (konstant entropi)",constant:"S",targets:["P","T","H","Q","D"]},
  isochoric:{label:"Isokor (konstant volum)",constant:"D",targets:["P","T","H","S"]},
  isenthalpic:{label:"Isentalp (konstant entalpi)",constant:"H",targets:["P","T","S","Q"]}
};

export const TABLE_REFERENCE_PROFILES={
  Air:{
    id:"air-table-a22",
    fluid:"Air",
    label:"Luft · tabell A-22",
    shortLabel:"Luft A-22",
    source:"Tabell A-22 · Luft som ideell gass",
    calibration:{
      T:1000,
      P:1e5,
      inputs:["T",1000,"P",1e5],
      H:1046.04e3,
      U:758.94e3,
      S:2.96770e3
    },
    checkpoints:[
      {inputs:["T",300,"P",1e5],T:300,H:300.19e3,U:214.07e3,S:1.70203e3},
      {inputs:["T",400,"P",1e5],T:400,H:400.98e3,U:286.16e3,S:1.99194e3},
      {inputs:["T",1000,"P",1e5],T:1000,H:1046.04e3,U:758.94e3,S:2.96770e3},
      {inputs:["T",1200,"P",1e5],T:1200,H:1277.79e3,U:933.33e3,S:3.17888e3}
    ]
  },
  Ammonia:{
    id:"ammonia-tables-a13-a15",
    fluid:"Ammonia",
    label:"Ammoniakk · tabell A-13 / A-14 / A-15",
    shortLabel:"Ammoniakk A-13–A-15",
    source:"Tabell A-13 til A-15 · Mettet og overhetet ammoniakk",
    calibration:{
      T:243.15,
      P:1e5,
      inputs:["T",243.15,"P",1e5],
      H:1406.44e3,
      U:1290.71e3,
      S:5.8723e3
    },
    checkpoints:[
      {inputs:["T",243.15,"P",1e5],T:243.15,P:1e5,H:1406.44e3,U:1290.71e3,S:5.8723e3},
      {inputs:["T",373.15,"P",5e5],T:373.15,P:5e5,H:1679.56e3,U:1501.46e3,S:6.0020e3},
      {inputs:["T",373.15,"P",10e5],T:373.15,P:10e5,H:1664.10e3,U:1490.20e3,S:5.6332e3},
      {inputs:["T",323.15,"Q",1],T:323.15,Q:1,H:1471.26e3,U:1342.42e3,S:4.7604e3}
    ]
  }
};

export const COURSE_TABLE_CONFIGS={
  Air:{
    label:"Luft · tabell A-22",
    tables:[
      {id:"A-22",label:"Luft som ideell gass",mode:"ideal-gas",defaultRows:"300\n400\n600\n800\n1000\n1200",inputHint:"One temperature per line",temperatureBasis:"K",pressurePa:1e5}
    ]
  },
  Water:{
    label:"Vann · tabell A-2 / A-3 / A-4 / A-5",
    tables:[
      {id:"A-2",label:"Mettet vann · etter temperatur",mode:"sat-T",defaultRows:"1\n20\n50\n100",inputHint:"One temperature per line"},
      {id:"A-3",label:"Mettet vann · etter trykk",mode:"sat-P",defaultRows:"0.5\n1\n5\n10",inputHint:"One pressure per line"},
      {id:"A-4",label:"Overhetet vanndamp",mode:"superheated",defaultRows:"150,1\n200,5\n400,10",inputHint:"Temperature, pressure per line"},
      {id:"A-5",label:"Underkjølt vann",mode:"compressed",defaultRows:"25,50\n100,100\n200,200",inputHint:"Temperature, pressure per line"}
    ]
  },
  Ammonia:{
    label:"Ammoniakk · tabell A-13 / A-14 / A-15",
    tables:[
      {id:"A-13",label:"Mettet ammoniakk · etter temperatur",mode:"sat-T",defaultRows:"-40\n-20\n0\n20",inputHint:"One temperature per line"},
      {id:"A-14",label:"Mettet ammoniakk · etter trykk",mode:"sat-P",defaultRows:"1\n5\n10\n15",inputHint:"One pressure per line"},
      {id:"A-15",label:"Overhetet ammoniakk",mode:"superheated",defaultRows:"-20,1\n20,5\n100,10",inputHint:"Temperature, pressure per line"}
    ]
  },
  R134a:{
    label:"R134a · tabell A-10 / A-11 / A-12",
    tables:[
      {id:"A-10",label:"Mettet R134a · etter temperatur",mode:"sat-T",defaultRows:"-30\n-10\n10\n30",inputHint:"One temperature per line"},
      {id:"A-11",label:"Mettet R134a · etter trykk",mode:"sat-P",defaultRows:"1\n3\n6\n10",inputHint:"One pressure per line"},
      {id:"A-12",label:"Overhetet R134a",mode:"superheated",defaultRows:"-10,2\n20,5\n60,10",inputHint:"Temperature, pressure per line"}
    ]
  }
};

export const COURSE_TABLE_LABELS=Object.fromEntries(
  Object.entries(COURSE_TABLE_CONFIGS).map(([fluid,config])=>[fluid,config.label])
);

export function courseTableConfig(fluid){
  if(COURSE_TABLE_CONFIGS[fluid])return COURSE_TABLE_CONFIGS[fluid];
  if(!DEFAULT_FLUIDS.includes(fluid))return null;
  // No arbitrary textbook "A-" numbers: these are native tables generated
  // from the fluid EOS, not independently calibrated textbook tables.
  const phaseChange=["Propane","CO2","Methane","Oxygen","Nitrogen"].includes(fluid);
  const lowT=["CO2","Oxygen","Nitrogen","Methane"].includes(fluid);
  // Saturation presets must lie strictly between each fluid's triple and
  // critical temperatures. In particular CO2 has no liquid-vapour saturation
  // below ~5.18 bar (the triple-point pressure).
  const saturationTemperatures={
    CO2:"-50\n-30\n-10\n10",
    Oxygen:"-200\n-190\n-170\n-140",
    Nitrogen:"-205\n-190\n-170\n-150",
    Methane:"-175\n-150\n-125\n-100",
    Propane:"-40\n-20\n0\n20"
  };
  return {
    label:`${FLUID_NAMES[fluid]||fluid} · CoolProps egen referanse`,
    native:true,
    tables:[
      {
        id:"Native-TP",
        label:"Egenskaper etter temperatur og trykk",
        mode:"native-tp",
        defaultRows:lowT?"-50,1\n0,5\n50,10":"0,1\n25,1\n100,5\n200,10",
        inputHint:"Temperature, pressure per line"
      },
      ...(phaseChange?[
        {id:"Native-sat-T",label:"Metning · etter temperatur",
          mode:"sat-T",defaultRows:saturationTemperatures[fluid]},
        {id:"Native-sat-P",label:"Metning · etter trykk",
          mode:"sat-P",defaultRows:fluid==="CO2"?"6\n10\n20\n40":"1\n2\n5\n10"},
        {id:"Native-vapour",label:"Damp · etter temperatur og trykk",
          mode:"superheated",defaultRows:lowT?"-50,1\n0,3\n50,5":"25,1\n60,2\n100,5"}
      ]:[])
    ]
  };
}

export function courseTableLabel(fluid){
  return courseTableConfig(fluid)?.label||`${fluid||"Stoff"} · CoolProps egen referanse`;
}

export function courseTableById(fluid,tableId){
  return courseTableConfig(fluid)?.tables?.find(table=>table.id===tableId)||null;
}

function convertPresetTemperature(value,units={}){
  const selected=unitsWithDefaults(units).temperature;
  return selected==="K"?Number(value)+273.15:Number(value);
}

function convertPresetPressure(value,units={}){
  const selected=unitsWithDefaults(units).pressure;
  const pa=Number(value)*1e5;
  if(selected==="Pa")return pa;
  if(selected==="kPa")return pa/1e3;
  if(selected==="MPa")return pa/1e6;
  return Number(value);
}

function presetNumber(value){
  const number=Number(value);
  if(!Number.isFinite(number))return String(value);
  return Number(number.toFixed(6)).toString();
}

export function courseTableDefaultRows(fluid,tableId,units=DEFAULT_UNITS){
  const table=courseTableById(fluid,tableId);
  if(!table)return "";
  const raw=String(table.defaultRows||"").split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  if(table.mode==="ideal-gas")return raw.join("\n");
  if(table.mode==="sat-T")return raw.map(value=>presetNumber(convertPresetTemperature(value,units))).join("\n");
  if(table.mode==="sat-P")return raw.map(value=>presetNumber(convertPresetPressure(value,units))).join("\n");
  if(table.mode==="superheated"||table.mode==="compressed"||table.mode==="native-tp"){
    return raw.map(line=>{
      const [temperature,pressure]=line.split(/[,;\s]+/);
      return presetNumber(convertPresetTemperature(temperature,units))+","+presetNumber(convertPresetPressure(pressure,units));
    }).join("\n");
  }
  return raw.join("\n");
}

function parseReferenceScalars(text){
  return String(text||"").split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map((line,index)=>{
    const value=Number(line.split(/[,;\s]+/)[0]);
    return Number.isFinite(value)
      ?{index:index+1,status:"OK",value}
      :{index:index+1,status:"FAIL",raw:line,error:"Trenger ett tall"};
  });
}

function referenceValue(engine,fluid,prop,input1,value1,input2,value2,bookBasis){
  const raw=Number(engine.propsSI(prop,input1,value1,input2,value2,fluid));
  if(!Number.isFinite(raw))throw new Error(`${prop} ga ingen endelig verdi`);
  return applyBookBasis(engine,fluid,prop,raw,bookBasis);
}

function saturatedReferenceRow(engine,{fluid,inputKey,inputValueSI,units,bookBasis,index}){
  const other=inputKey==="T"?"P":"T";
  const q=(quality,prop)=>referenceValue(engine,fluid,prop,inputKey,inputValueSI,"Q",quality,bookBasis);
  const rawOther=Number(engine.propsSI(other,inputKey,inputValueSI,"Q",0,fluid));
  if(!Number.isFinite(rawOther))throw new Error(`${other} ga ingen endelig verdi`);
  const densityF=q(0,"D"),densityG=q(1,"D");
  return {
    Row:index,
    T:outputFromSI("T",inputKey==="T"?inputValueSI:rawOther,units),
    P:outputFromSI("P",inputKey==="P"?inputValueSI:rawOther,units),
    vf:densityF>0?1/densityF:null,
    vg:densityG>0?1/densityG:null,
    uf:outputFromSI("U",q(0,"U"),units),
    ug:outputFromSI("U",q(1,"U"),units),
    hf:outputFromSI("H",q(0,"H"),units),
    hg:outputFromSI("H",q(1,"H"),units),
    sf:outputFromSI("S",q(0,"S"),units),
    sg:outputFromSI("S",q(1,"S"),units),
    Status:"OK"
  };
}

export function computeCourseReferenceTable(engine,{
  fluid,
  tableId,
  rows="",
  units=DEFAULT_UNITS,
  bookBasis=false
}={}){
  if(!engine?.propsSI)throw new Error("CoolProp er ikke lastet ennå");
  const table=courseTableById(fluid,tableId);
  if(!table)throw new Error(`Tabell ${tableId||""} finnes ikke for ${fluid||"dette stoffet"}`);

  if(table.mode==="ideal-gas"){
    return parseReferenceScalars(rows).map(parsed=>{
      if(parsed.status!=="OK")return {Row:parsed.index,Status:"FAIL",Error:parsed.error};
      try{
        const temperatureK=table.temperatureBasis==="K"
          ?Number(parsed.value)
          :inputToSI("T",parsed.value,units);
        if(!(temperatureK>0))throw new Error("Temperaturen må være over 0 K");
        const pressurePa=Number(table.pressurePa||1e5);
        const state=computeStateSI(engine,{
          fluid,input1:"T",value1SI:temperatureK,input2:"P",value2SI:pressurePa,units,bookBasis
        });
        return {
          Row:parsed.index,
          T_K:temperatureK,
          H:state.values.H,
          U:state.values.U,
          S:state.values.S,
          Cp:state.values.Cp,
          Cv:state.values.Cv,
          Phase:state.phase,
          Status:"OK"
        };
      }catch(error){
        return {Row:parsed.index,Status:"FAIL",Error:String(error?.message||error)};
      }
    });
  }

  if(table.mode==="sat-T"||table.mode==="sat-P"){
    const inputKey=table.mode==="sat-T"?"T":"P";
    return parseReferenceScalars(rows).map(parsed=>{
      if(parsed.status!=="OK")return {Row:parsed.index,Status:"FAIL",Error:parsed.error};
      try{
        const inputValueSI=inputToSI(inputKey,parsed.value,units);
        return saturatedReferenceRow(engine,{fluid,inputKey,inputValueSI,units,bookBasis,index:parsed.index});
      }catch(error){
        return {Row:parsed.index,Status:"FAIL",Error:String(error?.message||error)};
      }
    });
  }

  const parsed=parseBatchRows(rows);
  return parsed.map(row=>{
    if(row.status!=="OK")return {Row:row.index,Status:"FAIL",Error:row.error};
    try{
      const state=computeState(engine,{
        fluid,input1:"T",value1:row.value1,input2:"P",value2:row.value2,units,bookBasis
      });
      const density=Number(state.valuesSI.D);
      return {
        Row:row.index,
        T:state.values.T,
        P:state.values.P,
        v:density>0?1/density:null,
        U:state.values.U,
        H:state.values.H,
        S:state.values.S,
        Cp:state.values.Cp,
        Cv:state.values.Cv,
        Phase:state.phase,
        Status:"OK"
      };
    }catch(error){
      return {Row:row.index,Status:"FAIL",Error:String(error?.message||error)};
    }
  });
}

const tableReferenceOffsetCache=new WeakMap();

function unitsWithDefaults(units={}){
  return {...DEFAULT_UNITS,...units};
}

export function unitLabel(param,units={}){
  const u=unitsWithDefaults(units);
  if(param==="P")return u.pressure;
  if(param==="T")return u.temperature==="C"?"°C":"K";
  if(param==="H"||param==="U")return u.energy==="kJkg"?"kJ/kg":"J/kg";
  if(param==="S"||param==="Cp"||param==="Cv")return u.entropy==="kJkgK"?"kJ/(kg·K)":"J/(kg·K)";
  if(param==="D")return "kg/m³";
  if(param==="viscosity")return "Pa·s";
  if(param==="conductivity")return "W/(m·K)";
  if(param==="speed_sound")return "m/s";
  return "";
}

export function inputToSI(param,value,units={}){
  const v=Number(value);
  if(!Number.isFinite(v))throw new Error(`Ugyldig verdi for ${param}`);
  const u=unitsWithDefaults(units);
  if(param==="P"){
    if(u.pressure==="bar")return v*1e5;
    if(u.pressure==="kPa")return v*1e3;
    if(u.pressure==="MPa")return v*1e6;
    return v;
  }
  if(param==="T")return u.temperature==="C"?v+273.15:v;
  if(param==="H"||param==="U")return u.energy==="kJkg"?v*1e3:v;
  if(param==="S"||param==="Cp"||param==="Cv")return u.entropy==="kJkgK"?v*1e3:v;
  return v;
}

export function outputFromSI(param,value,units={}){
  const v=Number(value);
  if(!Number.isFinite(v))return null;
  const u=unitsWithDefaults(units);
  if(param==="P"){
    if(u.pressure==="bar")return v/1e5;
    if(u.pressure==="kPa")return v/1e3;
    if(u.pressure==="MPa")return v/1e6;
    return v;
  }
  if(param==="T")return u.temperature==="C"?v-273.15:v;
  if(param==="H"||param==="U")return u.energy==="kJkg"?v/1e3:v;
  if(param==="S"||param==="Cp"||param==="Cv")return u.entropy==="kJkgK"?v/1e3:v;
  return v;
}


// Preserve the *physical* state when display units are switched. These
// conversions must happen before the next calculation, not after its result
// has silently changed (e.g. 1 bar becoming 1 kPa).
export function convertCoolPropInputUnit(key,raw,oldUnits,newUnits){
  if(raw===null||raw===undefined||String(raw).trim()==="")return raw;
  const number=Number(raw);
  if(!Number.isFinite(number))return raw; // preserve an invalid draft for correction
  const si=inputToSI(key,number,oldUnits);
  const converted=outputFromSI(key,si,newUnits);
  return Number(converted.toPrecision(12));
}

export function convertCoolPropInputRows(rows,keys,oldUnits,newUnits){
  return String(rows??"").split(/(\r?\n)/).map(line=>{
    if(/^\r?\n$/.test(line)||!line.trim())return line;
    const parts=line.trim().split(/[,;\s]+/);
    if(parts.length!==keys.length||parts.some(part=>part===""||!Number.isFinite(Number(part))))
      return line; // invalid/incomplete drafts stay invalid; never fabricate a state
    return parts.map((part,i)=>convertCoolPropInputUnit(keys[i],part,oldUnits,newUnits)).join(",");
  }).join("");
}

export function convertCoolPropDraftUnits(draft,newUnits){
  const oldUnits=unitsWithDefaults(draft.units);
  const nextUnits=unitsWithDefaults(newUnits);
  const point=entry=>({
    ...entry,
    value1:convertCoolPropInputUnit(entry.input1,entry.value1,oldUnits,nextUnits),
    value2:convertCoolPropInputUnit(entry.input2,entry.value2,oldUnits,nextUnits)
  });
  const batch=draft.batch||{};
  const reference=draft.reference||{};
  const process=draft.process||{};
  const table=courseTableById(draft.fluid,reference.tableId);
  const referenceKeys=table?.mode==="ideal-gas"?null:
    table?.mode==="sat-T"?["T"]:
    table?.mode==="sat-P"?["P"]:
    ["T","P"];
  const pair=batchFormat(batch.format||"TP");
  return {
    ...draft,units:nextUnits,
    single:point(draft.single||{input1:"P",input2:"T"}),
    explore:point(draft.explore||{input1:"T",input2:"P"}),
    batch:{...batch,rows:pair?
      convertCoolPropInputRows(batch.rows,pair,oldUnits,nextUnits):batch.rows},
    reference:{...reference,rows:referenceKeys?
      convertCoolPropInputRows(reference.rows,referenceKeys,oldUnits,nextUnits):
      reference.rows},
    process:{
      ...process,
      start:process.start?point(process.start):process.start,
      steps:(process.steps||[]).map(step=>({
        ...step,targetValue:convertCoolPropInputUnit(
          step.targetType,step.targetValue,oldUnits,nextUnits)
      }))
    }
  };
}

export const COOLPROP_PHASE_INDEX={
  0:"liquid",
  1:"supercritical",
  2:"supercritical_gas",
  3:"supercritical_liquid",
  4:"critical_point",
  5:"gas",
  6:"twophase",
  7:"unknown",
  8:"not_imposed"
};

export function phaseDescription(raw){
  const numeric=Number(raw);
  const normalized=Number.isFinite(numeric)&&String(raw).trim()!==""?
    (COOLPROP_PHASE_INDEX[Math.round(numeric)]||"unknown"):
    String(raw||"").toLowerCase();
  if(!Number.isFinite(numeric)&&/^-?(inf|nan)/.test(normalized))return "Ukjent";
  if(normalized.includes("twophase"))return "Tofase";
  if(normalized.includes("critical_point"))return "Kritisk punkt";
  if(normalized.includes("supercritical_gas"))return "Superkritisk gass";
  if(normalized.includes("supercritical_liquid"))return "Superkritisk væske";
  if(normalized.includes("supercritical"))return "Superkritisk";
  if(normalized.includes("gas"))return "Gass / overhetet damp";
  if(normalized.includes("liquid"))return "Væske / underkjølt";
  return normalized&&normalized!=="unknown"&&normalized!=="not_imposed"?String(raw):"Ukjent";
}

export function tableReferenceProfile(fluid){
  const normalized=String(fluid||"").toLowerCase();
  return Object.values(TABLE_REFERENCE_PROFILES).find(profile=>
    String(profile.fluid||"").toLowerCase()===normalized
    ||profile.id.startsWith(normalized+"-")
    ||profile.label.toLowerCase().startsWith(normalized+" ")
  )||null;
}

export function tableReferenceOffsets(engine,fluid="Air"){
  const profile=tableReferenceProfile(fluid);
  if(!profile||!engine?.propsSI)return {};
  let byFluid=tableReferenceOffsetCache.get(engine);
  if(!byFluid){
    byFluid=new Map();
    tableReferenceOffsetCache.set(engine,byFluid);
  }
  if(byFluid.has(profile.id))return byFluid.get(profile.id);

  const offsets={};
  const inputs=profile.calibration.inputs||["T",profile.calibration.T,"P",profile.calibration.P];
  const [input1,value1,input2,value2]=inputs;
  for(const prop of ["H","U","S"]){
    const target=Number(profile.calibration[prop]);
    if(!Number.isFinite(target))continue;
    try{
      const raw=Number(engine.propsSI(prop,input1,value1,input2,value2,fluid));
      if(Number.isFinite(raw))offsets[prop]=target-raw;
    }catch{}
  }
  byFluid.set(profile.id,offsets);
  return offsets;
}

function supportsTableReference(fluid,prop){
  return Boolean(tableReferenceProfile(fluid))&&["H","U","S"].includes(prop);
}

export function applyBookBasis(engine,fluid,prop,value,enabled=false){
  if(!enabled||!supportsTableReference(fluid,prop))return value;
  return Number(value)+(tableReferenceOffsets(engine,fluid)[prop]||0);
}

export function removeBookBasis(engine,fluid,prop,value,enabled=false){
  if(!enabled||!supportsTableReference(fluid,prop))return value;
  return Number(value)-(tableReferenceOffsets(engine,fluid)[prop]||0);
}

export function courseCalibrationSummary(engine,fluid,{energyTolerance=500,entropyTolerance=2}={}){
  const config=courseTableConfig(fluid);
  if(!config)return {fluid,status:"unavailable",tables:[]};
  const profile=tableReferenceProfile(fluid);
  if(!profile)return {fluid,status:"native-only",tables:config.tables,
    note:"Tabellverdiene er ikke kontrollert mot læreboktabeller. Verdiene bruker CoolProps egen referanse."};
  const rows=verifyTableReference(engine,fluid).map(point=>{
    const dH=Number(point.errors.H),dU=Number(point.errors.U),dS=Number(point.errors.S);
    const valid=[point.errors.H,point.errors.U,point.errors.S].every(
      x=>x!==null&&x!==undefined&&Number.isFinite(Number(x)));
    const within=valid&&Math.abs(dH)<=energyTolerance&&Math.abs(dU)<=energyTolerance&&
      Math.abs(dS)<=entropyTolerance;
    return {T:point.T??point.inputs?.[1],P:point.P??null,valid,within,
      dH:valid?dH:null,dU:valid?dU:null,dS:valid?dS:null,
      status:!valid?"FAIL":within?"WITHIN TOLERANCE":"REVIEW"};
  });
  return {fluid,status:rows.every(row=>row.within)?"within-tolerance":"review",
    profileId:profile.id,profileLabel:profile.label,source:profile.source,
    calibration:profile.calibration,tables:config.tables,rows,
    energyTolerance,entropyTolerance,
    note:"H, U og S er flyttet med en konstant slik at ett tilstandspunkt stemmer med tabellen. Det gjør ikke CoolProps reelle gass om til lærebokens ideelle gass."};
}

export function verifyTableReference(engine,fluid="Air"){
  const profile=tableReferenceProfile(fluid);
  if(!profile)throw new Error(`Ingen tabellreferanse for ${fluid}`);
  return profile.checkpoints.map(reference=>{
    const values={},errors={};
    const inputs=reference.inputs||profile.calibration.inputs||["T",reference.T,"P",profile.calibration.P];
    const [input1,value1,input2,value2]=inputs;
    for(const prop of ["H","U","S"]){
      try{
        const raw=engine.propsSI(prop,input1,value1,input2,value2,fluid);
        const adjusted=applyBookBasis(engine,fluid,prop,raw,true);
        values[prop]=adjusted;
        errors[prop]=adjusted-reference[prop];
      }catch(error){
        values[prop]=null;
        errors[prop]=null;
      }
    }
    return {...reference,values,errors};
  });
}

// Pairs CoolProp has no solver for.
const UNSUPPORTED_PAIRS=new Set(["H+T","T+U","H+U","S+U","H+Q","Q+U","Q+S"]);

function unsolvedMessage(input1,input2){
  const names=[input1,input2].map(key=>(INPUTS[key]?.label||key).toLowerCase()).join(" og ");
  return UNSUPPORTED_PAIRS.has([input1,input2].sort().join("+"))
    ?`CoolProp kan ikke regne ut en tilstand fra ${names}. Bytt ut én av dem, for eksempel med trykk.`
    :`Fant ingen tilstand med disse verdiene av ${names}. Sjekk enhetene, og at verdiene er innenfor det stoffet kan ha (over trippelpunktet, dampkvalitet mellom 0 og 1).`;
}

export function computeStateSI(engine,{
  fluid,
  input1,
  value1SI,
  input2,
  value2SI,
  units=DEFAULT_UNITS,
  bookBasis=false
}){
  if(!engine?.propsSI)throw new Error("CoolProp er ikke lastet ennå");
  if(input1===input2)throw new Error("Velg to forskjellige, uavhengige størrelser");

  const engineValuesSI={};
  const valuesSI={};
  const values={};
  const errors={};

  for(const [key] of OUTPUTS){
    try{
      const {value:raw}=propsSIOutput(engine,key,input1,value1SI,input2,value2SI,fluid);
      engineValuesSI[key]=raw;
      const adjusted=applyBookBasis(engine,fluid,key,raw,bookBasis);
      valuesSI[key]=adjusted;
      values[key]=outputFromSI(key,adjusted,units);
    }catch(error){
      engineValuesSI[key]=null;
      valuesSI[key]=null;
      values[key]=null;
      errors[key]=String(error?.message||error);
    }
  }

  let phaseRaw="";
  let phase="Unknown";
  if(engine.phaseSI){
    try{
      phaseRaw=engine.phaseSI(input1,value1SI,input2,value2SI,fluid);
      phase=phaseDescription(phaseRaw);
    }catch{}
  }
  if(phase==="Unknown"){
    try{
      phaseRaw=engine.propsSI("Phase",input1,value1SI,input2,value2SI,fluid);
      phase=phaseDescription(phaseRaw);
    }catch{}
  }

  // CoolProp answers an impossible state with Infinity and only echoes the inputs.
  const solved=OUTPUTS.some(([key])=>key!==input1&&key!==input2&&key!=="Q"&&Number.isFinite(values[key]));
  if(!solved)throw new Error(unsolvedMessage(input1,input2));

  return {
    fluid,input1,input2,value1SI,value2SI,
    engineValuesSI,valuesSI,values,phase,phaseRaw,errors
  };
}

export function saturationWarning(engine,{
  fluid,
  input1,
  value1,
  input2,
  value2,
  units=DEFAULT_UNITS
}){
  const pair=new Set([input1,input2]);
  if(!(pair.has("P")&&pair.has("T"))||!engine?.propsSI)return null;

  const pressureInput=input1==="P"?value1:value2;
  const temperatureInput=input1==="T"?value1:value2;
  const pressureSI=inputToSI("P",pressureInput,units);
  const temperatureSI=inputToSI("T",temperatureInput,units);

  try{
    const saturationTemperature=engine.propsSI("T","P",pressureSI,"Q",0,fluid);
    if(!Number.isFinite(saturationTemperature))return null;
    const deltaK=Math.abs(temperatureSI-saturationTemperature);
    if(deltaK>=5)return null;
    return {
      severity:deltaK<.5?"critical":"warning",
      deltaK,
      saturationTemperatureK:saturationTemperature,
      saturationTemperature:outputFromSI("T",saturationTemperature,units),
      pressure:pressureInput,
      temperature:temperatureInput,
      message:deltaK<.5
        ?"P og T ligger på eller svært nær metning. I tofaseområdet bestemmer ikke P og T dampkvaliteten; bruk Q, H, S eller D i stedet for den ene."
        :"P og T ligger nær metning. Er tilstanden tofase, må du bruke Q, H, S eller D for å bestemme den entydig."
    };
  }catch{
    return null;
  }
}

export function computeState(engine,{
  fluid,
  input1,
  value1,
  input2,
  value2,
  units=DEFAULT_UNITS,
  bookBasis=false
}){
  const value1SI=removeBookBasis(engine,fluid,input1,inputToSI(input1,value1,units),bookBasis);
  const value2SI=removeBookBasis(engine,fluid,input2,inputToSI(input2,value2,units),bookBasis);
  return computeStateSI(engine,{
    fluid,input1,value1SI,
    input2,value2SI,
    units,bookBasis
  });
}

export function batchFormat(format){
  const map={TP:["T","P"],PT:["P","T"],PH:["P","H"],PU:["P","U"]};
  return map[format]||null;
}

export function parseBatchRows(text){
  return String(text||"").split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map((line,index)=>{
    const values=line.split(/[,;\s]+/).filter(Boolean).map(Number);
    if(values.length<2||!Number.isFinite(values[0])||!Number.isFinite(values[1])){
      return {index:index+1,status:"FAIL",error:"Trenger to gyldige tall",raw:line};
    }
    return {index:index+1,status:"OK",value1:values[0],value2:values[1],raw:line};
  });
}

export function computeBatch(engine,{
  fluid,
  format="TP",
  rows="",
  outputs=["H","S","Phase"],
  units=DEFAULT_UNITS,
  bookBasis=false
}){
  const pair=batchFormat(format);
  if(!pair)throw new Error(`Formatet ${format} støttes ikke`);
  const [input1,input2]=pair;
  return parseBatchRows(rows).map(parsed=>{
    if(parsed.status!=="OK")return parsed;
    try{
      const state=computeState(engine,{
        fluid,input1,value1:parsed.value1,input2,value2:parsed.value2,units,bookBasis
      });
      const values={};
      for(const key of outputs){
        if(key==="Phase")values.Phase=state.phase;
        else values[key]=state.values[key];
      }
      return {
        ...parsed,
        input1,input2,
        inputs:{[input1]:parsed.value1,[input2]:parsed.value2},
        values,
        state,
        status:"OK"
      };
    }catch(error){
      return {...parsed,status:"FAIL",error:String(error?.message||error)};
    }
  });
}

export function computeTable4(engine,{
  fluid,
  format="TP",
  rows="",
  units=DEFAULT_UNITS
}){
  if(!engine?.propsSI)throw new Error("CoolProp er ikke lastet ennå");
  if(!["TP","PT"].includes(format))throw new Error("Tabell 4 krever T/P eller P/T");
  const R=TABLE4_R_SPEC[fluid];
  if(!Number.isFinite(R))throw new Error(`Mangler gasskonstant R for ${fluid}. Tabell 4 finnes for luft, vann, nitrogen og CO₂.`);

  return parseBatchRows(rows).map(parsed=>{
    if(parsed.status!=="OK")return parsed;
    const temperatureRaw=format==="TP"?parsed.value1:parsed.value2;
    const pressureRaw=format==="TP"?parsed.value2:parsed.value1;
    try{
      const temperatureK=inputToSI("T",temperatureRaw,units);
      const pressurePa=inputToSI("P",pressureRaw,units);
      if(!(temperatureK>0)||!(pressurePa>0))throw new Error("Ugyldig T/P");
      const vIdeal=R*temperatureK/pressurePa;
      const density=engine.propsSI("D","T",temperatureK,"P",pressurePa,fluid);
      if(!(Number.isFinite(density)&&density>0))throw new Error("Ugyldig tetthet");
      const vReal=1/density;
      const diffPercent=Math.abs(vReal-vIdeal)/vIdeal*100;
      const Z=vReal/vIdeal;
      return {
        ...parsed,
        status:"OK",
        fluid,
        temperatureRaw,
        pressureRaw,
        temperatureK,
        pressurePa,
        density,
        vIdeal,
        vReal,
        diffPercent,
        Z
      };
    }catch(error){
      return {...parsed,status:"FAIL",error:String(error?.message||error)};
    }
  });
}

export function processTargetOptions(type){
  return [...(PROCESS_TYPES[type]?.targets||[])];
}

export function computeProcess(engine,{
  fluid,
  start,
  steps=[],
  units=DEFAULT_UNITS,
  bookBasis=false
}){
  const results=[];
  let previous=null;

  try{
    const state=computeState(engine,{...start,fluid,units,bookBasis});
    previous=state;
    results.push({step:1,description:start.description||"Punkt 1",status:"OK",state});
  }catch(error){
    return [{step:1,description:start.description||"Punkt 1",status:"FAIL",error:String(error?.message||error)}];
  }

  for(let index=0;index<steps.length;index++){
    const step=steps[index];
    const rule=PROCESS_TYPES[step.processType];
    if(!rule){
      results.push({step:index+2,description:step.description||`Punkt ${index+2}`,status:"FAIL",error:"Ukjent prosesstype"});
      previous=null;
      continue;
    }
    if(!previous){
      results.push({step:index+2,description:step.description||`Punkt ${index+2}`,status:"FAIL",error:"Forrige punkt mangler"});
      continue;
    }
    if(!rule.targets.includes(step.targetType)){
      results.push({step:index+2,description:step.description||`Punkt ${index+2}`,status:"FAIL",error:`${step.targetType} kan ikke brukes i denne prosessen`});
      previous=null;
      continue;
    }

    const constantValue=previous.engineValuesSI?.[rule.constant]??removeBookBasis(
      engine,fluid,rule.constant,previous.valuesSI[rule.constant],bookBasis
    );
    if(!Number.isFinite(constantValue)){
      results.push({step:index+2,description:step.description||`Punkt ${index+2}`,status:"FAIL",error:`Forrige punkt mangler ${rule.constant}`});
      previous=null;
      continue;
    }

    try{
      const state=computeStateSI(engine,{
        fluid,
        input1:rule.constant,
        value1SI:constantValue,
        input2:step.targetType,
        value2SI:removeBookBasis(
          engine,fluid,step.targetType,inputToSI(step.targetType,step.targetValue,units),bookBasis
        ),
        units,bookBasis
      });
      previous=state;
      results.push({step:index+2,description:step.description||`Punkt ${index+2}`,status:"OK",processType:step.processType,state});
    }catch(error){
      results.push({step:index+2,description:step.description||`Punkt ${index+2}`,status:"FAIL",error:String(error?.message||error)});
      previous=null;
    }
  }

  return results;
}

export function rowsToCSV(rows){
  if(!rows?.length)return "";
  const keys=[...new Set(rows.flatMap(row=>Object.keys(row)))];
  const quote=value=>{
    if(value===null||value===undefined)return "";
    const text=typeof value==="object"?JSON.stringify(value):String(value);
    return /[",\n]/.test(text)?`"${text.replaceAll('"','""')}"`:text;
  };
  return [keys.join(","),...rows.map(row=>keys.map(key=>quote(row[key])).join(","))].join("\n");
}

export function rowsToJSON(rows){
  return JSON.stringify(rows??[],null,2);
}
