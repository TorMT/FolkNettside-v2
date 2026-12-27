// The drawings of the service guide, where a flat picture says more than the 3D: gauges, the baths, the water film. They move in a slow loop that can be paused.
const svg=(label,body,view="0 0 400 300")=>`<svg class="dy-service-art" viewBox="${view}" role="img" aria-label="${label}">${body}</svg>`;
const text=(x,y,words,cls="")=>`<text x="${x}" y="${y}" text-anchor="middle" class="${cls}">${words}</text>`;
const point=(cx,cy,r,deg)=>[cx+Math.cos(deg*Math.PI/180)*r,cy+Math.sin(deg*Math.PI/180)*r].map(v=>v.toFixed(1));
const arc=(cx,cy,r,a,b)=>`M${point(cx,cy,r,a)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${point(cx,cy,r,b)}`;
/* 0 to 16 bar over three quarters of a turn. */
const angle=bar=>135+bar/16*270;
function dial(cx,cy,r,{move="",band=true,bar=9.5}={}){
  const ticks=Array.from({length:17},(_,i)=>`<path class="t" d="M${point(cx,cy,r-7,angle(i))}L${point(cx,cy,r-(i%4?12:17),angle(i))}"/>`).join("");
  return `<circle class="face" cx="${cx}" cy="${cy}" r="${r}"/>${band?`<path class="band" d="${arc(cx,cy,r-4,angle(9),angle(10))}"/>`:""}${ticks}
    ${[0,4,8,12,16].map(n=>`<text class="small" x="${point(cx,cy,r-29,angle(n))[0]}" y="${+point(cx,cy,r-29,angle(n))[1]+5}" text-anchor="middle">${n}</text>`).join("")}
    <g transform="rotate(${angle(bar)} ${cx} ${cy})"><g class="needle ${move}" style="transform-origin:${cx}px ${cy}px"><path d="M${cx-10} ${cy}L${cx+r-16} ${cy}"/></g></g><circle class="hub" cx="${cx}" cy="${cy}" r="7"/>
    ${text(cx,cy+r*.55,"bar","small")}`;
}
const drop=(x,y)=>`<path class="water" d="M${x} ${y-14}C${x+9} ${y-2} ${x+9} ${y+6} ${x} ${y+6}S${x-9} ${y-2} ${x} ${y-14}Z"/>`;
const cross=(x,y)=>`<path class="bad" d="M${x-9} ${y-9}l18 18M${x+9} ${y-9}l-18 18"/>`;
const tick=(x,y)=>`<path class="good" d="M${x-10} ${y}l7 8 13-16"/>`;

export const ART={
  creep:svg("To manometre. På det ene står nålen stille, på det andre kryper den sakte oppover.",
    `${dial(105,130,85)}${dial(295,130,85,{move:"is-creep"})}${text(105,250,"Står stille","good-text")}${text(295,250,"Kryper","bad-text")}
     ${text(200,285,"Se 15 sekunder. Høyst 0,25 bar (AP5824 utg. 3).","small")}`),
  still:svg("Manometeret etter at dusjen er trykket. Nålen faller, kommer tilbake til samme sted og står stille.",
    `${dial(200,135,105,{move:"is-cycle"})}${text(200,272,"9–10 bar (AP5824 utg. 3)","good-text")}`),
  adjust:svg("Manometer med grønt felt. Justeringsskruen med klokka gir høyere trykk, mot klokka lavere.",
    `${dial(200,130,105,{move:"is-rise"})}${text(200,262,"Med klokka: opp. Mot klokka: ned.")}${text(200,290,"Mål 9–10 bar (AP5824 utg. 3)","small")}`),
  baths:svg("Tre kar på rad: rensemiddel for oksygen, skyll én og skyll to i rent ferskvann.",
    ["Rensemiddel","Skyll 1","Skyll 2"].map((name,i)=>{const x=22+i*128;return `<path class="glass" d="M${x} 90v100a14 14 0 0 0 14 14h72a14 14 0 0 0 14-14V90"/><path class="${i?"water":"soap"} surface" d="M${x+3} 126q24-8 47 0t47 0v64a11 11 0 0 1-11 11h-72a11 11 0 0 1-11-11Z"/>${text(x+50,234,name)}${i<2?`<path class="go" d="M${x+102} 66q13-16 26 0m-9-1 9 1 1-9"/>`:""}`}).join("")+text(200,278,"Flaten skal ikke tørke mellom badene.","small")),
  film:svg("Til venstre en hel vannfilm som holder seg. Til høyre perler vannet seg i dråper, som betyr olje.",
    `<rect class="metal" x="30" y="60" width="150" height="150" rx="14"/><path class="water sheet" d="M40 70h130v130H40Z"/>${tick(105,238)}${text(105,278,"Hel i 5 sekunder")}
     <rect class="metal" x="220" y="60" width="150" height="150" rx="14"/><g class="beads">${[[250,100],[300,92],[345,118],[265,150],[320,160],[245,188],[350,190],[292,122]].map(([x,y])=>drop(x,y)).join("")}</g>${cross(295,238)}${text(295,278,"Perler seg: olje")}`),
  stop:svg("Stopp. Ikke rent oksygen hvis noe av dette gjelder.",
    ["Ikke merket og godkjent","Gassen er ikke hyperfiltrert","Brukt på luft siden rensen","Rensen er ikke loggført","En kontroll feilet"].map((words,i)=>`${cross(40,44+i*50)}<text x="72" y="${50+i*50}">${words}</text>`).join(""))
};
