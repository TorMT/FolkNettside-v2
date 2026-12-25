// Text in the dive map is written as t("norsk","English"). The visitor's browser
// decides, and a choice made on the page wins. Changing it reloads the page.
export const DIVE_LANGUAGE_KEY="folknettside.dive-language";
export function pickDiveLanguage(stored,preferred=[]){
  if(stored==="no"||stored==="en")return stored;
  // Danes and Swedes read Norwegian more easily than most others read English.
  for(const tag of preferred){
    const language=String(tag||"").toLowerCase().split("-")[0];
    if(["nb","nn","no","da","sv"].includes(language))return "no";
    if(language==="en")return "en";
  }
  return "en";
}
const stored=()=>{try{return globalThis.localStorage?.getItem(DIVE_LANGUAGE_KEY)??null}catch{return null}};
export const diveLanguage=pickDiveLanguage(stored(),globalThis.navigator?.languages||[]);
export const diveLocale=diveLanguage==="no"?"nb-NO":"en-GB";
export const t=(norwegian,english)=>diveLanguage==="no"?norwegian:english;
// At most one decimal, which is all these sources can support.
export const num=value=>Number(value).toLocaleString(diveLocale,{maximumFractionDigits:1});
export function saveDiveLanguage(language){
  try{globalThis.localStorage.setItem(DIVE_LANGUAGE_KEY,language)}catch{}
}
