// The six things the workshop does with a zip, drawn as one sheet: the same piece of suit in every
// frame, seen at an angle, with the tool that does the work.
import {figure,word,arrow,LINE,INK} from "./figur-stil.js?v=2de50623495ccb059754474b55a24fd868197ddf";

const edge=`stroke="${LINE}" stroke-width="1.3"`;
/** The plane of the suit: u along the zip, v across it, h up from the fabric. */
const at=(u,v,h=0)=>`${(u+v*.5).toFixed(1)} ${(-v*.62+u*.1-h).toFixed(1)}`;
const quad=(u0,u1,v0,v1,h=0)=>`M${at(u0,v0,h)}L${at(u1,v0,h)}L${at(u1,v1,h)}L${at(u0,v1,h)}Z`;
/** A piece of the drysuit with its thickness. */
const cloth=fill=>`<path d="M${at(-50,-26)}L${at(50,-26)}l0 7L${(-50-13).toFixed(1)} ${(26*.62-5+7).toFixed(1)}Z" fill="#14222b" ${edge}/><path d="${quad(-50,50,-26,26)}" fill="${fill("suit")}" ${edge}/>`;
const slot=`<path d="${quad(-42,42,-5,5)}" fill="#0b141a" ${edge}/>`;
/** A zip: two tapes and the teeth between them; `lift` raises it, more at the end or in the middle. */
function zip(fill,{lift=()=>0,tape="brass",slider=true}={}){
  const n=14,side=(v0,v1)=>{
    const near=[],far=[];
    for(let i=0;i<=n;i++){const u=-42+84*i/n,h=lift(i/n);near.push(at(u,v0,h));far.unshift(at(u,v1,h))}
    return `<path d="M${near.join("L")}L${far.join("L")}Z" fill="${fill(tape)}" ${edge}/>`;
  };
  let teeth="";
  for(let i=0;i<26;i++){const u=-41+82*i/25,h=lift(i/25)+1;teeth+=`<path d="${quad(u-1.2,u+1.2,-3.2,3.2,h)}" fill="${fill("steel")}" stroke="${LINE}" stroke-width=".6"/>`}
  return side(-10,-2)+side(2,10)+teeth+(slider?`<path d="${quad(30,39,-5,5,lift(.9)+4)}" fill="${fill("steel")}" ${edge}/><path d="M${at(36,0,lift(.9)+5)}l7 9" stroke="${LINE}" stroke-width="5" fill="none"/><path d="M${at(36,0,lift(.9)+5)}l7 9" stroke="#c9d4da" stroke-width="3" fill="none"/>`:"");
}
const rod=(x1,y1,x2,y2,colour,w)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${LINE}" stroke-width="${w+2.4}" fill="none"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${colour}" stroke-width="${w}" fill="none"/>`;

const FRAMES=[
  ["Varm og ta ut",fill=>`${cloth(fill)}${slot}${zip(fill,{lift:t=>Math.max(0,t-.45)**2*58,slider:false})}
    <g transform="translate(14 -40) rotate(24)"><path d="M-14 -9H16q8 0 8 9t-8 9H-14z" fill="${fill("red")}" ${edge}/><path d="M-27 -5h13v10h-13z" fill="${fill("steel")}" ${edge}/><path d="M6 9l4 17h11l-4-17z" fill="${fill("dark")}" ${edge}/><path d="M6 -4h12M6 0h12M6 4h12" stroke="${LINE}" stroke-width="1.4"/></g>
    <path d="M-21 -38q-6 5 0 9t-2 10M-12 -33q-6 5 0 9t-2 9M-31 -39q-6 5 0 9t-2 9" stroke="#ffb35c" stroke-width="2.4" fill="none"/>`],
  ["Slip og rens",fill=>`${cloth(fill)}<path d="${quad(-44,44,-11,11)}" fill="#7a5a34" ${edge}/>${slot}
    <path d="${quad(-44,4,-11,-5,.5)}M${at(-44,11,.5)}L${at(4,11,.5)}L${at(4,5,.5)}L${at(-44,5,.5)}Z" fill="#40545f"/>
    <g transform="translate(14 -18) rotate(-12)"><path d="M-15 -8h30q4 0 4 4v6h-38v-6q0-4 4-4z" fill="${fill("wood")}" ${edge}/><path d="M-19 2h38v7h-38z" fill="#c4763a" ${edge}/><path d="M-15 4v3M-8 4v3M-1 4v3M6 4v3M13 4v3" stroke="#f0c9a0" stroke-width="1.2"/></g>
    ${arrow("M-6 -34H34",[36,-34],0,"#fff",2.2)}${arrow("M24 -41H-14",[-16,-41],180,"#fff",2.2)}
    <circle cx="-8" cy="-8" r="1.6" fill="#c8a06a"/><circle cx="-16" cy="-13" r="1.1" fill="#c8a06a"/><circle cx="40" cy="-4" r="1.4" fill="#c8a06a"/>`],
  ["Merk midten",fill=>`${cloth(fill)}${slot}
    <path d="M${at(0,-24,.5)}L${at(0,-6,.5)}M${at(0,6,.5)}L${at(0,24,.5)}" stroke="#7fe0a8" stroke-width="2.6" fill="none"/>
    <g transform="translate(0 -34)">${zip(fill,{slider:false})}<path d="M${at(0,-10,2)}L${at(0,10,2)}" stroke="#7fe0a8" stroke-width="2.6"/></g>
    <g transform="translate(14 -13) rotate(38)"><path d="M-3.5 -26h7v22h-7z" fill="${fill("green")}" ${edge}/><path d="M-3.5 -4h7L0 7z" fill="#f1e4c8" ${edge}/><path d="M-1.4 3h2.8L0 7z" fill="${LINE}"/></g>`],
  ["Lim i tynne lag",fill=>`${cloth(fill)}<path d="${quad(-44,44,-11,11)}" fill="#40545f" ${edge}/><path d="${quad(-44,6,-10,-5,.4)}M${at(-44,10,.4)}L${at(6,10,.4)}L${at(6,5,.4)}L${at(-44,5,.4)}Z" fill="#e8b04a"/>${slot}
    ${rod(9,-10,27,-38,"#c48a52",5)}<path d="M2 -1q1-10 6-12l6 5q-3 7-12 7z" fill="#e8b04a" ${edge}/><path d="M7 -14l7 6" stroke="#c9d4da" stroke-width="4"/>
    <g transform="translate(-33 -36)"><path d="M-12 -8v17q12 7 24 0V-8z" fill="${fill("zinc",true)}" ${edge}/><ellipse cy="-8" rx="12" ry="5" fill="#e8b04a" ${edge}/><path d="M-12 -2q12 7 24 0" stroke="#e8761f" stroke-width="5" fill="none"/></g>`],
  ["Midten først",fill=>`${cloth(fill)}<path d="${quad(-44,44,-11,11)}" fill="#c9953c" ${edge}/>${slot}
    <g transform="translate(0 -13)">${zip(fill,{lift:t=>(t-.5)**2*66,slider:false})}</g>
    ${arrow("M2 -45v18",[2,-25],90,"#fff")}${arrow("M-8 0Q-22 3 -34 -4",[-36,-5],212,"#fff",2.2)}${arrow("M14 2Q28 7 40 5",[42,5],-6,"#fff",2.2)}`],
  ["Rull og teip",fill=>`${cloth(fill)}<path d="${quad(-44,44,-11,11)}" fill="#40545f" ${edge}/>${zip(fill,{slider:false})}
    <path d="${quad(-44,8,-15,-6,1.5)}" fill="${fill("zinc")}" ${edge}/>
    <g transform="translate(13 -11)"><path d="M-9 -6a9 9 0 1 0 .1 0zM-9 -6l10-5a9 9 0 0 1 0 18L-9 12" fill="${fill("steel")}" ${edge}/><ellipse cx="-9" cy="3" rx="6" ry="9" fill="${fill("zinc")}" ${edge}/><circle cx="-9" cy="3" r="2.4" fill="${LINE}"/>
    ${rod(-3,0,13,-20,"#c9d4da",3)}${rod(13,-20,27,-33,"#c48a52",7)}</g>`]
];

export const stagesArt=()=>figure("glidelas","Seks steg når verkstedet bytter glidelås: varme av den gamle, slipe og rense, merke midten, lime i tynne lag, legge den nye fra midten, og rulle og teipe.",360,300,({fill})=>
  FRAMES.map(([name,draw],i)=>{
    const x=62+(i%3)*118,y=82+Math.floor(i/3)*142;
    return `<g transform="translate(${x} ${y})">${draw(fill)}
      <circle cx="${-48}" cy="${-62}" r="11" fill="#ffb35c"/>${word(-48,-57,String(i+1),"middle",14,"#1a1208",700)}
      ${word(0,54,name,"middle",14,INK)}</g>`;
  }).join(""));
