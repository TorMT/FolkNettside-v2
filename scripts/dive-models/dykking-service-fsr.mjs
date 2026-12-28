// The Apeks FSR first stage of the service guide, one node per part: diaphragm, removable high pressure seat,
// balance plug. Simplified own drawing; ports and body are not to scale.
// node scripts/dive-models/dykking-service-fsr.mjs
import * as S from "./service-rega-deler.mjs";
const {D,join,at,rbox,turn,oring,disc,spring,thread,bumps,out,chrome,steel,black,rubber,brass,red,orange,blue,white}=S;

const b=S.body(S.roundBody([[.0215,-.003],[.022,.002],[.022,.0335],[.0195,.036],[.017,.040]]));
const core=S.diaphragmCore();
const tool=S.seatTool(.0034);
await D.write(out("fsr"),[
  ["Endekappe",core.cap,chrome],["Hydrostatisk membran",core.hydro,rubber],
  ["Overføringsstykke",join(disc(-.046,-.043,.010),disc(-.043,-.0112,.0034)),black],
  ["Justeringsskrue",core.adjuster,steel],["Hovedfjær",core.mainSpring,steel],["Fjærholder",core.carrier,brass],
  ["Membranklemme",core.clamp,chrome],["Membran",core.membrane,rubber],["Løftepinne",join(disc(-.0036,-.0012,.0062),disc(-.0012,.0207,.0016)),steel],
  ["Hus",b.shell,chrome],["Plugger",b.plugs,chrome],["O-ring plugger",b.plugRings,black],["Høytrykksluft",b.hp,orange],["Mellomtrykksluft",b.mp,blue],
  ["HP-sete",S.seat.body(),brass],["O-ring sete",S.seat.ring(),black],["Ventil",S.poppet.body(),steel],["Ventilflate",S.poppet.face(),rubber],
  ["Ventilfjær",S.poppet.spring(),steel],["Balanseplugg",S.balance(),chrome],
  ["O-ring plugg",join(oring(.0368,.0079,.001),oring(.0405,.0105,.0012)),black],["O-ring i plugg",S.insideRing(),black],
  ["DIN-kobling",S.din.connector(),chrome],["DIN-ratt",S.din.wheel(),black],["O-ring DIN",S.din.outer(),black],["O-ring kobling",S.din.inner(),black],
  ["Filter",core.filter,brass],
  ["Flate setekant",S.seat.edge(),red],["Flate membrankant",S.rim(),red],
  ["Seteverktøy",tool.rod,S.toolSteel],["Seteverktøy spiss",tool.tip,white]
]);
