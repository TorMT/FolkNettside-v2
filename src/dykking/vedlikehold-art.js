// Flat drawings for what a 3D model would not make clearer: the inside of the second stage, the fall in
// pressure from cylinder to mouth, and what the workshop does.
const INK="#e8f4fa",DIM="#9fc4d8",WATER="#4fa9d8",AIR="#ffb35c",METAL="#b9c8d0",BODY="#22343f",GOOD="#7fe0a8",BAD="#ff8f7d";
const svg=(body,label,h=300)=>`<svg viewBox="0 0 400 ${h}" role="img" aria-label="${label}" font-family="system-ui,sans-serif" font-size="17">${body}</svg>`;
const text=(x,y,value,fill=INK,anchor="start",size=17)=>`<text x="${x}" y="${y}" fill="${fill}" text-anchor="${anchor}" font-size="${size}">${value}</text>`;
const arrow=(x1,y1,x2,y2,fill)=>{
  const a=Math.atan2(y2-y1,x2-x1),p=(da,r)=>`${(x2-Math.cos(a+da)*r).toFixed(1)},${(y2-Math.sin(a+da)*r).toFixed(1)}`;
  return `<path d="M${x1},${y1} L${x2},${y2}" stroke="${fill}" stroke-width="5" fill="none"/><polygon points="${x2},${y2} ${p(.5,15)} ${p(-.5,15)}" fill="${fill}"/>`;
};
const drops=(list,fill=WATER)=>list.map(([x,y,r=5])=>`<path d="M${x},${y-r*2} C${x+r*1.4},${y} ${x+r},${y+r} ${x},${y+r} C${x-r},${y+r} ${x-r*1.4},${y} ${x},${y-r*2}Z" fill="${fill}"/>`).join("");

/** The second stage cut through. state: "dry" (purge without pressure), "wet" (with), "in", "out", "hole", "seat". */
export function secondStageArt(state){
  const pressed=state==="dry"||state==="wet",open=pressed||state==="in"||state==="seat";
  const push=state==="dry"||state==="wet"||state==="in"?22:0;
  let flow="";
  if(state==="dry")flow=`<rect x="20" y="180" width="360" height="100" fill="${WATER}" opacity=".35"/>${arrow(180,200,112,200,WATER)}${arrow(100,200,34,200,WATER)}${text(30,252,"Vann går opp slangen",INK)}`;
  if(state==="wet")flow=`<rect x="20" y="180" width="360" height="100" fill="${WATER}" opacity=".35"/>${arrow(40,200,110,200,AIR)}${arrow(140,196,205,186,AIR)}${arrow(245,190,330,215,AIR)}${text(30,252,"Luften holder vannet ute",INK)}`;
  if(state==="in")flow=`${arrow(40,200,110,200,AIR)}${arrow(140,192,230,160,AIR)}${arrow(250,160,345,175,AIR)}${text(30,252,"Innpust: ventilen åpner",INK)}`;
  if(state==="out")flow=`${arrow(345,178,285,200,DIM)}${arrow(265,215,265,268,DIM)}${text(30,252,"Utpust: ut nederst",INK)}`;
  if(state==="hole")flow=`${drops([[205,108],[196,132,4],[214,150,4]])}${text(30,252,"Hull i membranen: vann inn",BAD)}`;
  if(state==="seat")flow=`${arrow(40,200,110,200,AIR)}${[[205,185,9],[240,160,7],[300,165,11],[350,140,8]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${AIR}" stroke-width="3"/>`).join("")}${text(30,252,"Slitt sete: det suser",BAD)}`;
  const membrane=`M130,${90} Q200,${90+push*2.2} 270,90`;
  return svg(`${flow}
    <path d="M120,70 H280 Q310,70 310,100 V150 L372,156 V196 L310,200 V212 Q310,232 290,232 H140 Q120,232 120,212 V214 H20 V186 H120 Z" fill="none" stroke="${METAL}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M250,232 H282" stroke="${state==="out"?AIR:BODY}" stroke-width="10"/>${text(296,262,"utpust",DIM,"middle",15)}
    <path d="${membrane}" stroke="${state==="hole"?BAD:GOOD}" stroke-width="6" fill="none" ${state==="hole"?'stroke-dasharray="58 14 90"':""}/>
    <path d="M200,${94+push} L146,${open?176:194}" stroke="${METAL}" stroke-width="6"/>
    <rect x="114" y="${open?186:194}" width="16" height="${open?28:22}" rx="3" fill="${state==="seat"?BAD:AIR}"/>
    <rect x="158" y="44" width="84" height="22" rx="10" fill="${BODY}" stroke="${METAL}" stroke-width="3" transform="translate(0 ${pressed?14:0})"/>
    ${text(200,28,state==="dry"?"Dusj uten trykk":state==="wet"?"Dusj med trykk":"Dusjknapp",INK,"middle")}
    ${text(316,92,"membran",DIM,"start",15)}<path d="M312,88 L266,90" stroke="${DIM}" stroke-width="1.5"/>
    ${text(20,176,"slange",DIM,"start",15)}${text(372,142,"munn",DIM,"end",15)}${text(92,154,"ventil",DIM,"end",15)}<path d="M96,156 L118,188" stroke="${DIM}" stroke-width="1.5"/>`,
    "Andretrinnet sett i snitt",280);
}

/** Cylinder, first stage, hose, second stage, mouth. creep: the pressure in the hose climbs. */
export function pressureArt(creep=false){
  const box=(x,y,w,h,label,fill,dy=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${BODY}" stroke="${METAL}" stroke-width="3"/><rect x="${x+5}" y="${y+5}" width="${w-10}" height="${h-10}" rx="6" fill="${AIR}" opacity="${fill}"/>${text(x+w/2,y+h+24+dy,label,INK,"middle",15)}`;
  return svg(`${box(12,60,70,150,"flaske",.95)}${box(98,70,64,56,"1. trinn",.5)}
    <path d="M162,98 C210,98 200,190 258,190" stroke="${METAL}" stroke-width="16" fill="none"/><path d="M162,98 C210,98 200,190 258,190" stroke="${AIR}" stroke-width="9" fill="none" opacity="${creep?.8:.45}"/>
    ${box(258,164,62,54,"2. trinn",creep?.45:.18)}<path d="M320,190 H352" stroke="${METAL}" stroke-width="12"/>${text(362,196,"munn",INK,"start",15)}
    ${text(47,40,"svært høyt",DIM,"middle",15)}${text(214,52,creep?"stiger":"jevnt mellomtrykk",creep?BAD:DIM,"middle",15)}${creep?"":text(330,148,"som vannet rundt",DIM,"middle",15)}
    ${creep?`<circle cx="130" cy="236" r="34" fill="${BODY}" stroke="${METAL}" stroke-width="3"/><path d="M130,236 L154,220" stroke="${BAD}" stroke-width="5"/><path d="M106,222 A28,28 0 0 1 156,224" stroke="${BAD}" stroke-width="3" fill="none"/>${text(172,268,"trykket kryper",BAD,"start",15)}${[[342,160,8],[362,134,11],[338,108,7]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${AIR}" stroke-width="3"/>`).join("")}`:""}`,
    creep?"Trykket i slangen stiger til andretrinnet slipper ut luft":"Trykket senkes i to trinn fra flaske til munn");
}

/** What happens to a regulator in the workshop, as six small pictures. */
export function serviceArt(){
  const names=["Måler","Tar fra hverandre","Renser","Bytter slitedeler","Setter sammen","Stiller inn og tester"];
  const icons=[
    `<circle r="24" fill="none" stroke="${METAL}" stroke-width="4"/><path d="M0,0 L13,-12" stroke="${AIR}" stroke-width="4"/>`,
    `<rect x="-30" y="-20" width="18" height="18" rx="4" fill="${METAL}"/><circle cx="12" cy="-12" r="9" fill="none" stroke="${METAL}" stroke-width="4"/><rect x="-22" y="10" width="34" height="9" rx="3" fill="${METAL}"/><circle cx="24" cy="15" r="6" fill="${AIR}"/>`,
    `<path d="M-32,-8 V22 H32 V-8" fill="none" stroke="${METAL}" stroke-width="4"/><path d="M-30,0 H30 V20 H-30Z" fill="${WATER}" opacity=".6"/><rect x="-9" y="4" width="18" height="12" fill="${METAL}"/><circle cx="-18" cy="-10" r="3" fill="${INK}"/><circle cx="14" cy="-16" r="4" fill="${INK}"/>`,
    `<circle cx="-18" r="11" fill="none" stroke="${DIM}" stroke-width="5" opacity=".45"/><circle cx="18" r="11" fill="none" stroke="${AIR}" stroke-width="5"/>${arrow(-4,-20,14,-18,AIR)}`,
    `<rect x="-22" y="-14" width="28" height="28" rx="6" fill="${METAL}"/><rect x="14" y="-9" width="16" height="18" rx="3" fill="${METAL}"/>${arrow(34,-20,22,-12,AIR)}`,
    `<circle r="24" fill="none" stroke="${METAL}" stroke-width="4"/><path d="M-11,0 L-3,9 L13,-9" fill="none" stroke="${GOOD}" stroke-width="6"/>`
  ];
  return svg(icons.map((icon,i)=>{
    const x=70+(i%3)*130,y=70+Math.floor(i/3)*140;
    return `<g transform="translate(${x} ${y})">${icon}</g>${text(x,y+54,`${i+1}`,AIR,"middle",16)}${text(x,y+74,names[i],INK,"middle",13)}`;
  }).join(""),"Seks steg i verkstedet",290);
}
