// The hand of the flat figures: one light from the upper left, shaded metal and rubber, hatching where a
// part is cut, and labels on thin leaders. Every figure has its own ids, as several can be in a page.
export const INK="#e8f4fa",LINE="#0a1216",DIM="#8fa3ad";

const GRADIENTS={
  steel:[["0","#eef4f7"],[".35","#b7c5cd"],[".75","#71828c"],["1","#4a5961"]],
  brass:[["0","#f4e2ad"],[".4","#cbaa62"],[".8","#8f7136"],["1","#66501f"]],
  dark:[["0","#55646d"],[".45","#2b363d"],["1","#161d21"]],
  water:[["0","#6fc3ee",".75"],["1","#2a6c9c",".75"]],
  air:[["0","#ffd29a"],["1","#f09a3e"]],
  high:[["0","#ffa04d"],["1","#c65a12"]],
  paint:[["0","#f7fafb"],[".5","#cfd9df"],["1","#8796a0"]],
  zinc:[["0","#d9e1e5"],["1","#8a979e"]],
  suit:[["0","#3f5866"],["1","#1d2d37"]],
  wood:[["0","#e3b878"],["1","#9a6e38"]],
  red:[["0","#ff8a6e"],["1","#b93a2a"]],
  green:[["0","#8fe8b8"],["1","#2f8f66"]]
};
/** `fill("steel")` and the rest for one figure; `across` turns the light along a standing cylinder. */
export function figure(id,label,width,height,draw){
  const used=new Set();
  const fill=(name,across=false)=>{used.add(`${name}${across?"-x":""}`);return `url(#${id}-${name}${across?"-x":""})`};
  const hatch=(colour="brass")=>{used.add(`hatch-${colour}`);return `url(#${id}-hatch-${colour})`};
  const body=draw({fill,hatch});
  const defs=[...used].map(key=>{
    if(key.startsWith("hatch-")){
      const [base,stripe]={brass:["#a98a48","#e7d093"],steel:["#7d8d96","#c6d3d9"],dark:["#27323a","#4a5a63"]}[key.slice(6)];
      return `<pattern id="${id}-${key}" width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="${base}"/><rect width="2" height="7" fill="${stripe}"/></pattern>`;
    }
    const across=key.endsWith("-x"),name=across?key.slice(0,-2):key;
    return `<linearGradient id="${id}-${key}" x1="0" y1="0" x2="${across?1:.25}" y2="${across?0:1}">${GRADIENTS[name].map(([at,colour,alpha])=>`<stop offset="${at}" stop-color="${colour}"${alpha?` stop-opacity="${alpha}"`:""}/>`).join("")}</linearGradient>`;
  }).join("");
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}" font-family="system-ui,sans-serif" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>${body}</svg>`;
}
export const word=(x,y,text,anchor="middle",size=14,colour=INK,weight=600)=>
  `<text x="${x}" y="${y}" fill="${colour}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${text}</text>`;
/** A name beside the drawing with a thin line to a dot on the part: [x,y] of the text, then of the part.
 *  The line leaves from the end of the word that faces the part, so it never strikes the word through. */
export const leader=(text,[tx,ty],[px,py],anchor="start")=>{
  const wide=text.length*8.7,left=anchor==="start"?tx:anchor==="end"?tx-wide:tx-wide/2,right=left+wide;
  const [x,y]=px>right+2?[right+5,ty-5]:px<left-2?[left-5,ty-5]:[(left+right)/2,py>ty?ty+6:ty-15];
  return `<path d="M${x.toFixed(0)} ${y}L${px} ${py}" stroke="${INK}" stroke-width="1" opacity=".65" fill="none"/><circle cx="${px}" cy="${py}" r="2.6" fill="${INK}" stroke="${LINE}" stroke-width="1"/>${word(tx,ty,text,anchor)}`;
};
/** A coil spring standing from y0 to y1, seen from the side: the far halves first, darker. */
export function spring(x,y0,y1,radius,turns,fill){
  const step=(y1-y0)/turns,far=[],near=[];
  for(let i=0;i<turns;i++){
    const y=y0+i*step;
    far.push(`M${x+radius} ${y+step*.5}C${x+radius*.4} ${y+step*.35} ${x-radius*.4} ${y+step*.8} ${x-radius} ${y+step}`);
    near.push(`M${x-radius} ${y}C${x-radius*.4} ${y-step*.15} ${x+radius*.4} ${y+step*.3} ${x+radius} ${y+step*.5}`);
  }
  return `<g fill="none"><path d="${far.join("")}" stroke="#55646d" stroke-width="5"/><path d="${near.join("")}" stroke="${LINE}" stroke-width="7"/><path d="${near.join("")}" stroke="${fill}" stroke-width="4.6"/></g>`;
}
/** A round arrow along a path ending at [x,y], pointing `turn` degrees (0 to the right, 90 down). */
export const arrow=(path,[x,y],turn,colour="#fff",width=3)=>
  `<path d="${path}" fill="none" stroke="${LINE}" stroke-width="${width+2.5}"/><path d="${path}" fill="none" stroke="${colour}" stroke-width="${width}"/><path transform="translate(${x} ${y}) rotate(${turn})" d="M2 0L-8 -6L-6 0L-8 6Z" fill="${colour}" stroke="${LINE}" stroke-width="1.2"/>`;
