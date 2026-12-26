/** The viewer's extra spread depends on the place in the list, and places five apart move alike.
 *  Puts every companion in such a place from its host. follows: {companion:host}, by name. */
export function arrange(parts,follows,name=part=>part[0]){
  const groups=new Map();
  for(const part of parts){
    const host=follows[name(part)]||name(part);
    if(!groups.has(host))groups.set(host,[]);
    groups.get(host).push(part);
  }
  const slots=Array.from({length:5},(_,r)=>parts.map((_,i)=>i).filter(i=>i%5===r)),out=new Array(parts.length),loose=[];
  // The largest families first, each into the emptiest row of places.
  for(const family of [...groups.values()].sort((a,b)=>b.length-a.length)){
    if(family.length===1){loose.push(family[0]);continue}
    const row=slots.reduce((a,b)=>b.length>a.length?b:a);
    if(row.length<family.length)throw new Error(`Ikke plass til ${name(family[0])}`);
    for(const part of family)out[row.shift()]=part;
  }
  // The others keep their order.
  loose.sort((a,b)=>parts.indexOf(a)-parts.indexOf(b));
  for(const i of slots.flat().sort((a,b)=>a-b))out[i]=loose.shift();
  return out;
}
