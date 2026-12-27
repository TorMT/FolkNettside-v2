/** Numbers as Norwegians write them, with a prefix that keeps them readable. */
export function num(value,digits=4){
  if(value===null||value===undefined||Number.isNaN(value))return "–";
  if(!Number.isFinite(value))return value<0?"−∞":"∞";
  const size=Math.abs(value);
  if(size!==0&&(size<1e-3||size>=1e7)){
    const [mantissa,exponent]=value.toExponential(digits-1).split("e");
    return mantissa.replace(/\.?0+$/,"").replace(".",",").replace("-","−")+"·10"+String(Number(exponent)).replace(/./g,char=>"⁰¹²³⁴⁵⁶⁷⁸⁹"["0123456789".indexOf(char)]??"⁻");
  }
  return value.toLocaleString("nb-NO",{maximumSignificantDigits:size>=10000?Math.floor(Math.log10(size))+1:digits});
}
/** [number, unit] with k or M in front when the value is large. */
export function scaled(value,unit){
  const size=Math.abs(value);
  if(Number.isFinite(value)&&size>=1e6)return [num(value/1e6),"M"+unit];
  if(Number.isFinite(value)&&size>=1e3)return [num(value/1e3),"k"+unit];
  return [num(value),unit];
}
/** [number, unit] for a displacement in metres. */
export function length(value){
  const size=Math.abs(value);
  if(size>0&&size<1)return [num(value*1000),"mm"];
  return [num(value),"m"];
}
