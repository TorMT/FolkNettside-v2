// The DPV-Linje design as a ready-made model: the same 3D file as its Build it and Try it pages.
export const DPV_MODEL={
  id:"dpv",label:"DPV, helt under vann",name:"DPV-Linje, helt under vann",
  format:"GLB",sourcePath:"./assets/builds/dpv-linje/model.glb",partListPath:"./assets/builds/dpv-linje/build.json",
  coordinateSystem:"z-up",unit:"millimeter",defaultHydro:false,
  submerged:{
    pipe:"dpv.roer",plugs:["dpv.frontplugg","dpv.plugg"],ballast:"dpv.trimvekt",
    mass:4.86,massNote:"4,86 kg er prosjektets beregnede masse, 5,58 kg, uten de 0,72 kg trimvekt. Bytt til det du veier.",
    // The design page (assets/demos/dpv): 5.58 kg and +0.03 kg net in sea water.
    reference:{mass:5.58,net:.03,text:"DPV-siden oppgir 5,58 kg og +0,03 kg netto i sjøvann."}
  },
  analysisCapabilities:{
    model:{enabled:true,status:"sourced"},
    hydro:{enabled:true,status:"exploratory"},
    structure:{enabled:false,status:"visual only",reason:"Huset er et rør under ytre trykk, og det regnes ikke her. Prosjektet har ikke trykktestet det."},
    resistance:{enabled:false,status:"not configured",reason:"Dykkeren gir det meste av motstanden, og den er ikke med i modellen."},
    propulsion:{enabled:false,status:"not configured",reason:"Skyvet fra motoren og propellen er bare antatt i prosjektet, ikke målt."}
  }
};

/** Names every part after the project's own part list. */
export async function namedDpvDocument(documentModel,config=DPV_MODEL){
  const response=await fetch(config.partListPath);
  if(!response.ok)throw new Error("HTTP "+response.status+" while loading "+config.partListPath);
  const labels=new Map((await response.json()).bodies.map(body=>[body.name,body.label]));
  documentModel.name=config.name;
  for(const component of documentModel.components)
    if(labels.has(component.sourceObjectId))component.name=labels.get(component.sourceObjectId);
  return documentModel;
}
