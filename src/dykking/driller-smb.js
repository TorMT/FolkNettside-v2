// Sending up a surface marker buoy. The buoy's volume follows Boyle's law from dive-physics.js.
import {rig,breathe,breath,water,line,circle,label,n1,PARK,placed,grip} from "./driller-core.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {anchors,regulatorSVG,hoseSVG} from "./teknikk-dykker.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {pressureAt,volumeAt} from "./dive-physics.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";

export const START=9,FILL=3.5,CAPACITY=7,METRE=100,SURFACE=-START*METRE;
/** Litres in the buoy at a depth, for what was put in at the start depth. */
export const buoyLitres=(depth,fill=FILL)=>volumeAt(fill*pressureAt(START),depth);

const MOUTH=anchors({head:38}).mouth;
const HOLD=[206,34],REST=[166,52],UNDER=[212,20];
// lift: metres the foot of the buoy has risen above the diver's hands. out: how much of it is unrolled.
const base={hand:REST,far:HOLD,head:38,out:0,fill:0,lift:0,held:1,tilt:0,back:PARK,wide:0,zoom:0,grip:0};

export const smb={
  id:"smb",title:"Bøye (SMB)",surface:SURFACE,open:true,floor:330,base,
  steps:[
    {name:"Klar",gjor:"Stans, bli nøytral og se opp. Ha sammenrullet bøye og snelle klare foran deg.",
      skjer:"Det skal være fritt over dere. Snella må aldri være festet i utstyret ditt.",
      keys:[{head:62},{head:38}],move:1.3,hold:2.6},
    {name:"Rull ut",gjor:"Rull ut bøya og hold den nederst, ved åpningen.",
      skjer:"Uten luft er bøya slapp. Sjekk at snora går klar av hender, utstyr og makker.",
      keys:[{hand:UNDER,grip:1,out:.35,tilt:40},{out:1,tilt:16}],move:1.3},
    {name:"Fyll litt",gjor:"Hold reserven under åpningen og gi et kort trykk på rensknappen, så litt luft går inn.",
      skjer:"Lufta samler seg øverst og reiser bøya. Litt er nok, for den vokser på vei opp.",
      keys:[{hand:[PARK[0],PARK[1]+9]},{back:[214,52],hand:[212,62],tilt:0},{fill:FILL}],move:1.3,hold:2.4},
    {name:"Slipp",gjor:"Sett reserven på plass, se at snora går fritt, og slipp bøya.",
      skjer:"Bøya begynner å stige og trekker snor av snella. Hold i snella, ikke i snora.",
      keys:[{back:PARK,hand:[PARK[0],PARK[1]+9]},{hand:REST,grip:0,held:0,lift:.4,head:60,wide:.25,zoom:.25}],move:1.4,hold:1.6},
    {name:"Bøya stiger",gjor:"La snella løpe rolig. Hold høyden din og følg bøya med øynene.",
      skjer:"Trykket faller, så lufta utvider seg og bøya blir strammere. Pass på at du ikke stiger med den.",
      keys:[{lift:4,wide:1,zoom:1},{lift:8.3}],move:3,hold:1.2},
    {name:"I overflata",gjor:"Stopp snella, stram snora og lås den.",
      skjer:"Bøya reiser seg og står godt synlig. Båten kan se hvor dere er.",
      keys:[{lift:START-.15,tilt:-32},{tilt:9},{tilt:0,head:44}],move:1.1,hold:4},
  ],
  draw(s,{clock,narrow}){
    const bob=breath(clock)*3;
    const diver=rig({place:{x:0,y:bob},head:s.head,air:3,backup:s.back,backupFront:s.back[0]>150||s.hand[0]<PARK[0]+4,
      hands:[s.hand,s.far],holds:[s.grip>.5,true],main:"mouth"});
    const depth=Math.max(0,START-s.lift),litres=s.fill?buoyLitres(depth,s.fill):0;
    const spool=diver.hands[1];
    // Unrolled length of the buoy, and the part of it the air fills from the top.
    const length=26+168*s.out,share=Math.min(1,litres/CAPACITY),airLen=share*length;
    const free=1-s.held;
    const foot=[spool[0]+6,spool[1]-16-s.lift*METRE];
    const surfaced=s.lift>START-.3;
    const lean=s.tilt+(free&&!surfaced?Math.sin(clock*2)*3:0);
    const bag=buoySVG(length,airLen,share,s.out);
    const cam=camera(s,narrow);
    let svg="";
    // Depth ticks appear as the picture pulls back.
    if(s.zoom>.4){
      const lx=narrow?350:-560;
      for(const d of [0,3,6,9])svg+=line(`M${lx} ${SURFACE+d*METRE}h50`,"#e8f4fa",5)+label(lx+66,SURFACE+d*METRE+(d?16:52),`${d} m`,46);
    }
    // The line from the spool, up to the foot of the buoy.
    const taut=surfaced?0:26*free;
    svg+=diver.svg;
    svg+=line(`M${n1(spool[0])} ${n1(spool[1]-6)}Q${n1((spool[0]+foot[0])/2+taut)} ${n1((spool[1]+foot[1])/2)} ${n1(foot[0])} ${n1(foot[1])}`,"#ffffff",s.zoom>.5?5:3);
    svg+=spoolSVG(spool,s.lift*9)+placed({x:0,y:bob},grip(s.far,"#0e3348"));
    svg+=`<g transform="translate(${n1(foot[0])} ${n1(foot[1])}) rotate(${n1(lean)})">${bag}</g>`;
    if(s.grip>.5&&s.held>.5&&s.out>0&&s.fill<.1&&s.back[0]<150)svg+=placed({x:0,y:bob},grip(s.hand));
    const top=[foot[0],foot[1]-length];
    const focus=[[diver.mask[0],diver.mask[1],48],[foot[0],foot[1]-length*.5,length*.55+16],[foot[0]+6,foot[1]+6,44],[spool[0],spool[1],48],
      [foot[0],foot[1]-length*.6,150],[foot[0],SURFACE-70,112]];
    const emit=breathe(diver,clock,"d");
    if(s.back[0]>200&&s.fill>.05&&s.fill<FILL-.05)emit.push({id:"purge",x:diver.backup[0],y:diver.backup[1]-6,rate:26,size:7,stop:foot[1]-length*.8});
    const num=v=>v.toFixed(1).replace(".",",");
    return {svg,cam,focus,emit,divers:[diver],litres,depth,top,
      hud:s.fill>.05?`Bøya på ${num(depth)} m: ${num(litres)} liter luft`:`Du er på ${START} m`,
      held:[[diver.hands[1],spool,"spool"],...(s.back[0]>150?[[diver.hands[0],diver.backup,"backup"]]:[]),
        ...(s.grip>.5&&s.held>.5&&s.back[0]<=PARK[0]&&s.hand[0]>200?[[diver.hands[0],foot,"buoy"]]:[])]};
  },
};
function camera(s,narrow){
  const near=narrow?{cx:170,cy:-35,w:540}:{cx:90,cy:-60,w:850},far=narrow?{cx:40,cy:-440,w:1320}:{cx:60,cy:-480,w:1900};
  const t=s.zoom,w=near.w+(far.w-near.w)*t;
  return {cx:near.cx+(far.cx-near.cx)*t,cy:near.cy+(far.cy-near.cy)*t,w};
}
function spoolSVG([x,y],turn){
  const spoke=a=>line(`M${n1(x+Math.cos(a)*4)} ${n1(y-6+Math.sin(a)*4)}L${n1(x+Math.cos(a)*13)} ${n1(y-6+Math.sin(a)*13)}`,"#e8f4fa",3);
  return circle([x,y-6],15,"#2b7896",'stroke="#e8f4fa" stroke-width="3"')+spoke(turn)+spoke(turn+2.1)+spoke(turn+4.2);
}
/** The buoy standing on its foot at (0,0): slack cloth, filled from the top by the air in it. */
function buoySVG(length,airLen,share,out){
  if(out<.04)return `<path d="M-20 -26Q0 -34 20 -26V-6Q0 2 -20 -6Z" fill="#c8553d" stroke="#e8f4fa" stroke-width="3"/>`;
  const w=7+share*17,slack=8,top=-length,neck=-Math.max(0,length-airLen);
  const cloth=`M-7 0C-${slack} ${n1(top*.3)} -${slack+3} ${n1(top*.7)} -8 ${n1(top+8)}Q0 ${n1(top-6)} 8 ${n1(top+8)}C${slack+3} ${n1(top*.7)} ${slack} ${n1(top*.3)} 7 0Z`;
  let o=`<path d="${cloth}" fill="#c8553d" stroke="#e8f4fa" stroke-width="3" stroke-linejoin="round"/>`;
  if(airLen>2){
    const belly=`M0 ${n1(top-6)}C${n1(w)} ${n1(top-6)} ${n1(w+2)} ${n1(top+airLen*.3)} ${n1(w)} ${n1(top+airLen*.6)}C${n1(w-1)} ${n1(neck-4)} 6 ${n1(neck)} 0 ${n1(neck)}C-6 ${n1(neck)} ${n1(1-w)} ${n1(neck-4)} ${n1(-w)} ${n1(top+airLen*.6)}C${n1(-w-2)} ${n1(top+airLen*.3)} ${n1(-w)} ${n1(top-6)} 0 ${n1(top-6)}Z`;
    o+=`<path d="${belly}" fill="#e2603c" stroke="#e8f4fa" stroke-width="3"/>`+
      `<path d="M${n1(-w*.55)} ${n1(top+airLen*.18)}Q${n1(-w*.75)} ${n1(top+airLen*.42)} ${n1(-w*.5)} ${n1(top+airLen*.66)}" fill="none" stroke="#ffb35c" stroke-width="6" stroke-linecap="round"/>`;
  }
  return o+`<path d="M-5 ${n1(top*.14)}h10" stroke="#e8f4fa" stroke-width="3"/>`;
}
