// Gas sharing between two divers who face each other. The giver hands over the regulator that is known
// to work (the one in their own mouth), then changes to the backup.
import {rig,breathe,breath,label,line,circle,PARK} from "./driller-core.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";
import {anchors} from "./teknikk-dykker.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";

const MOUTH=anchors({head:38}).mouth;
const REST=[172,48],FAR_REST=[182,36],THROAT=[142,26],HANG=[112,66],INFLATE=[150,-52];
// Points both divers can name are written in the water; the rest in each diver's own frame.
const base={gx:-215,rx:215,y:0,
  gHand:REST,gFar:FAR_REST,rHand:REST,rFar:FAR_REST,
  gMain:MOUTH,gBack:PARK,rMain:MOUTH,rBack:PARK,
  gGrip:0,rGrip:0,clasp:0,slice:0,ok:0,air:3,front:0,zoom:0};

// World points turned into each diver's frame, for the steps where they meet.
const g=(x,y,gx=-185)=>[x-gx,y],r=(x,y,rx=185)=>[rx-x,y];
const R_MOUTH=g(185-MOUTH[0],MOUTH[1]),G_HOLD=[R_MOUTH[0]-4,R_MOUTH[1]+9];

export const gass={
  id:"gassdeling",title:"Gassdeling",floor:192,base,
  steps:[
    {name:"Klar",gjor:"Ligg vendt mot hverandre, nøytrale og rolige, med hver deres pusteventil i munnen.",
      skjer:"Reserven henger rett under haken hos begge, der den er lett å finne.",keys:[{}]},
    {name:"Tom for luft",gjor:"Den som er tom, går nær og fører flat hånd fram og tilbake over halsen.",
      skjer:"Signalet betyr tom for luft. Giveren går rett i gang og venter ikke.",
      keys:[{gx:-185,rx:185,zoom:1},{rHand:THROAT,slice:1}],move:1.2,hold:3},
    {name:"Gi ventilen",gjor:"Giveren tar ventilen ut av egen munn og rekker den fram med munnstykket ledig.",
      skjer:"Den har nettopp virket, så den er sikker å gi bort. Begge blåser små bobler og holder ikke pusten.",
      keys:[{slice:0,gHand:[MOUTH[0]+4,MOUTH[1]+9],rHand:REST},{gGrip:1},
        {gMain:[MOUTH[0]+40,MOUTH[1]+12],gHand:[MOUTH[0]+44,MOUTH[1]+21],rMain:HANG,},
        {gMain:[R_MOUTH[0]-22,R_MOUTH[1]+4],gHand:[G_HOLD[0]-22,G_HOLD[1]+4],rHand:r(8,34)}],move:1.3,hold:2.4},
    {name:"Mottakeren puster",gjor:"Mottakeren tar ventilen i munnen, blåser ut eller trykker på rensknappen, og puster.",
      skjer:"Vannet må ut av ventilen før første innpust. Giveren holder til ventilen sitter.",
      keys:[{gMain:R_MOUTH,gHand:G_HOLD,rHand:[MOUTH[0]+4,MOUTH[1]+10]},{rGrip:1}],move:1.2,hold:3},
    {name:"Bytt til reserven",gjor:"Giveren slipper når mottakeren holder selv, tar reserven under haken og setter den i egen munn.",
      skjer:"Nå puster begge. Den lange slangen går fra giverens flaske til mottakerens munn.",
      keys:[{gGrip:0},{gHand:[PARK[0],PARK[1]+9]},{gGrip:1,front:1},{gBack:MOUTH,gHand:[MOUTH[0]+4,MOUTH[1]+10]}],move:.9,hold:3},
    {name:"Tak og OK",gjor:"Ta et rolig tak i hverandres underarm, se på hverandre og vis OK med den ledige hånden.",
      skjer:"Grepet holder dere samlet. Dere går videre først når begge har svart OK.",
      keys:[{gGrip:0,rGrip:0},{front:0,gHand:g(-4,48),rHand:r(4,54)},{ok:1,clasp:1,gGrip:1,rGrip:1,gFar:g(-16,-34),rFar:r(16,-34)}],move:1.3,hold:3.4},
    {name:"Stig sammen",gjor:"Gi tegn for opp. Stig rolig, side om side, og slipp ut litt luft av vesten underveis.",
      skjer:"Lufta i vesten utvider seg når trykket faller. Pust jevnt hele veien.",
      keys:[{ok:0,gFar:INFLATE,rFar:INFLATE,air:7,zoom:.5},{y:-110,air:8},{y:-230,air:4}],move:2,hold:3},
  ],
  draw(s,{clock,narrow,uid}){
    const calm=breath(clock),bobG=calm*3,bobR=breath(clock+2.2)*3;
    // Hands that meet share one drift, so a grip never slips.
    const held=Math.max(s.gGrip,s.rGrip),bg=held?calm*3:bobG,br=held?calm*3:bobR;
    const slice=[0,Math.sin(clock*5)*12*s.slice];
    const gp={x:s.gx,y:s.y+bg},rp={x:s.rx,y:s.y+br,mirror:true};
    const receiver=rig({place:rp,tone:1,air:s.air,main:s.rMain,backup:s.rBack,
      hands:[[s.rHand[0]+slice[0],s.rHand[1]+slice[1]],s.rFar],holds:[s.rGrip>.5,false]});
    // While the giver's regulator is in the receiver's mouth it follows that mouth, whatever the drift.
    const giver=rig({place:gp,tone:0,air:s.air,main:s.gMain,backup:s.gBack,backupFront:s.front>.5,
      hands:[s.gHand,s.gFar],holds:[s.gGrip>.5,false]});
    const depth=5+s.y/130,w=narrow?780-360*s.zoom:960-340*s.zoom;
    const cam={cx:0,cy:8+s.y*.65,w};
    // The OK sign: thumb and first finger in a ring, the other three up.
    const okay=([x,y])=>[[line,`M${x-5} ${y-14}l-5 -13M${x+1} ${y-16}v-15M${x+7} ${y-14}l5 -13`]].map(([draw,d])=>draw(d,"#ffffff",4.5)).join("")+
      circle([x,y-7],8,"none",'stroke="#ffffff" stroke-width="4.5"');
    let svg="";
    // A shot line with depth ticks gives the climb something to be measured against.
    const lx=-w/2+w*.05,size=narrow?w/24:w/40;
    svg+=line(`M${lx} -900V${250}`,"#9fbccb",3);
    for(const d of [3,4,5,6])svg+=line(`M${lx-12} ${(d-5)*130}h24`,"#e8f4fa",4)+label(lx+18,(d-5)*130+size*.35,`${d} m`,size);
    svg+=receiver.svg+giver.svg+(s.ok>.6?okay(giver.hands[1])+okay(receiver.hands[1]):"");
    // Each diver holds their own inflator while letting air out on the way up.
    const up=Math.max(0,Math.min(1,(48-s.gFar[1])/80))*(s.ok<.05&&s.zoom<.99?1:0);
    if(up>.6)for(const d of [giver,receiver]){const [hx,hy]=d.hands[1],side=d===giver?1:-1;
      svg+=line(`M${hx-58*side} ${hy+28}Q${hx-34*side} ${hy-30} ${hx} ${hy}`,"#c4d9e3",6)+line(`M${hx} ${hy}l${6*side} -9`,"#e8f4fa",10)}
    if(s.slice>.5){
      const [x,y]=receiver.hands[0];
      svg+=line(`M${x-34} ${y+30}h68M${x-24} ${y+21}l-11 9l11 9M${x+24} ${y+21}l11 9l-11 9`,"#ffffff",4);
    }
    const focus=[
      [0,14+s.y,86],receiver.hands[0].concat(34),giver.hands[0].concat(38),receiver.mouth.concat(44),giver.mouth.concat(40),
      [0,20+s.y,66],[0,0+s.y,150],
    ];
    const hud=`Dybde ${depth.toFixed(1).replace(".",",")} m`;
    return {svg,cam,focus,hud,
      emit:[...breathe(giver,clock,"g"),...breathe(receiver,clock+2.4,"r"),
        ...(s.y<-2&&s.y>-228?[{id:"gv",x:giver.hands[1][0],y:giver.hands[1][1]-8,rate:5,size:6},{id:"rv",x:receiver.hands[1][0],y:receiver.hands[1][1]-8,rate:5,size:6}]:[])],
      divers:[giver,receiver],      // While the receiver holds on, that hand is at the regulator the giver's hose ends in.
      held:[...(s.gGrip>.5&&!s.clasp?[[giver.hands[0],s.front>.5?giver.backup:giver.main,"giver"]]:[]),...(s.rGrip>.5&&!s.clasp?[[receiver.hands[0],giver.main,"receiver"]]:[])]};
  },
};
