// What the XTX200/XTX100 and the XTX40/XTX20 look differently from the XTX50. Their guides run on the XTX50's
// model, and these nodes take the place of, or go with, parts of it. Own simplified drawing, no marks.
// node scripts/dive-models/dykking-service-xtx.mjs
import * as D from "./deler.mjs";
import {PI,TAU,chrome,black,brass,turn,oring,thread,out} from "./service-deler.mjs";
import {look,knobBody} from "./service-andre-apeks.mjs";
const {THREE,V,join,at,aim,lathe,torus,ball,rbox,tube,slab}=D;
const front=(profile,z)=>aim(lathe(profile,{seg:64,round:.0006}),[0,0,1],[0,0,z]);

/* The venturi lever, dark: on the XTX50's model it is orange, which reads as the part in work. */
const venturi=join(tube([V(.046,.012,0),V(.046,.024,0),V(.043,.031,.006),V(.034,.033,.012)],.0022,{seg:20,side:8}),at(ball(.0036,12),{p:[.034,.033,.012]}));
/* O-rings 19 (on the crown) and 31 (on the stem of the shuttle), which the XTX50's model does not hold. */
const crownRing=oring(-.045,.0082,.0009),shuttleRing=oring(.008,.0049,.0008);
const shared=[["Venturispak mørk",venturi,look.plastic],["O-ring krone XTX",crownRing,black],["O-ring ventil XTX",shuttleRing,black]];

/* XTX200/100: the metal insert on the front cover, and a bright heat exchanger. */
const insert=front([[.0276,0],[.0336,0],[.0334,.0016],[.0306,.0024],[.0278,.0016],[.0276,0]],.0324);
const exchanger=join(turn([[.0138,-.066],[.0165,-.066],[.0165,-.058],[.0138,-.058],[.0138,-.066]]),[-.0648,-.0622,-.0596].map(x=>oring(x,.0178,.0009)));
await D.write(out("xtx200"),[...shared,["Dekselinnlegg",insert,chrome],["Varmeveksler blank",exchanger,chrome]]);

/* XTX40/20: small exhaust tees, and a screw turned with a hex key through its end instead of a knob. */
const tee=join(at(rbox(.068,.019,.025,.009),{p:[0,-.0545,-.006]}),[-1,1].map(s=>at(rbox(.012,.022,.027,.005),{p:[s*.033,-.0545,-.006]})));
const screw=join(turn([[.0042,.038],[.0064,.038],[.0064,.052],[.0092,.0525],[.0092,.066],[.0042,.066],[.0036,.06],[.0042,.038]],[0,0,0],48,.0003),thread(.039,.0455,.0067,.0015,.0005));
await D.write(out("xtx40"),[...shared,["Eksosdeksel liten",tee,black],["Justerskrue",screw,chrome],["O-ring skrue",oring(.0465,.008,.0014),black],
  /* the same screw in the section of the valve */
  ["Justerskrue snitt",knobBody(false),look.chrome]]);
