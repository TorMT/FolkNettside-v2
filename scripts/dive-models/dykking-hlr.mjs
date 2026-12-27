// The practice manikin of the first aid page and the two gloved hands of the compressions:
// node scripts/dive-models/dykking-hlr.mjs
// The manikin lies on its back with the head toward +X and its back on y=0; the head turns round (.36,.03,0).
// The hands have their origin where the heel of the lower one meets the breastbone, fingers toward +Z.
import {write} from "./deler.mjs";
import {cone,ellipsoid,loft,smin,smax,solid,cut} from "./sdf.mjs";

const all=(k,...list)=>(x,y,z)=>list.reduce((d,f)=>smin(d,f(x,y,z),k),1e9);
const mirror=f=>(x,y,z)=>f(x,y,Math.abs(z));

/* ---------- trunk ---------- */
const body=loft([[-.245,.078,0,.128,.074],[-.17,.077,0,.125,.072],[-.06,.084,0,.132,.083],[.05,.096,0,.14,.099],[.12,.1,0,.149,.102],[.19,.098,0,.17,.092],[.24,.09,0,.148,.07],[.272,.092,0,.076,.058],[.3,.1,0,.044,.045]],[0,1,0],{power:2.5,split:6});
const shoulder=mirror(ellipsoid([.212,.084,.136],[.05,.048,.044]));
const pec=mirror(ellipsoid([.14,.169,.064],[.068,.025,.058]));
const collar=mirror(cone([.262,.152,.012],[.228,.146,.135],.0095,.0085));
const neck=cone([.262,.096,0],[.362,.108,0],.05,.043);
const navel=ellipsoid([-.15,.152,0],[.012,.014,.009]);
const nipple=mirror(ellipsoid([.135,.1945,.078],[.0095,.007,.0095]));
const trunk=(x,y,z)=>{
  let d=smin(body(x,y,z),shoulder(x,y,z),.035);
  d=smin(d,pec(x,y,z),.05);d=smin(d,collar(x,y,z),.016);d=smin(d,neck(x,y,z),.022);
  d=smin(d,nipple(x,y,z),.003);
  // The hollow along the breastbone and the navel.
  d=smax(d,-cone([.02,.214,0],[.19,.214,0],.012,.012)(x,y,z),.02);
  d=smax(d,-navel(x,y,z),.006);
  // Flat against the floor and cut square at the waist, so it is plainly a manikin.
  return smax(smax(d,.006-y,.006),-.228-x,.006);
};

/* ---------- head: the face looks up, the crown toward +X ---------- */
const skull=ellipsoid([.442,.118,0],[.102,.094,.08]);
const jaw=ellipsoid([.4,.128,0],[.064,.072,.064]);
const chin=ellipsoid([.359,.172,0],[.022,.026,.028]);
const cheek=mirror(ellipsoid([.42,.175,.043],[.03,.026,.024]));
const brow=mirror(cone([.482,.202,.006],[.47,.196,.05],.011,.009));
const socket=mirror(ellipsoid([.461,.217,.031],[.018,.016,.022]));
const lid=mirror(ellipsoid([.461,.196,.031],[.0115,.011,.017]));
const bridge=cone([.466,.205,0],[.431,.229,0],.008,.0105);
const tip=ellipsoid([.429,.226,0],[.0125,.012,.0135]);
const wing=mirror(ellipsoid([.424,.212,.0135],[.0095,.009,.0095]));
const nostril=mirror(ellipsoid([.418,.214,.0095],[.0055,.007,.0042]));
const ear=mirror(ellipsoid([.436,.11,.08],[.026,.031,.012]));
const hollow=mirror(ellipsoid([.434,.113,.093],[.015,.019,.009]));
const mouthArea=ellipsoid([.394,.183,0],[.03,.03,.036]);
const mouthGap=ellipsoid([.3935,.213,0],[.0042,.012,.021]);
const head=(x,y,z)=>{
  let d=smin(skull(x,y,z),jaw(x,y,z),.035);
  d=smin(d,mouthArea(x,y,z),.02);d=smin(d,chin(x,y,z),.018);d=smin(d,cheek(x,y,z),.028);d=smin(d,brow(x,y,z),.018);
  d=smax(d,-socket(x,y,z),.012);d=smin(d,lid(x,y,z),.005);
  d=smin(d,bridge(x,y,z),.012);d=smin(d,tip(x,y,z),.006);d=smin(d,wing(x,y,z),.006);d=smax(d,-nostril(x,y,z),.002);
  d=smin(d,ear(x,y,z),.006);d=smax(d,-hollow(x,y,z),.004);
  return smax(d,-mouthGap(x,y,z),.003);
};
const lips=all(.0025,
  cone([.4015,.209,-.022],[.402,.217,-.007],.0034,.0064),cone([.402,.217,-.007],[.4003,.2155,0],.0064,.0057),cone([.4003,.2155,0],[.402,.217,.007],.0057,.0064),cone([.402,.217,.007],[.4015,.209,.022],.0064,.0034),
  cone([.3862,.208,-.019],[.3846,.2148,0],.0036,.0075),cone([.3846,.2148,0],[.3862,.208,.019],.0075,.0036));
/* Closed eyes: a thin line along the lower edge of each lid. */
const line=(points,r)=>all(.001,...points.slice(1).map((p,i)=>cone(points[i],p,r,r)));
const lashes=mirror(line([[.4585,.2035,.017],[.4548,.2068,.031],[.458,.202,.045]],.0014));

/* ---------- the hands of the compressions ---------- */
function glove({wrist,palm,fingers,thumb,arm}){
  const flesh=loft(palm,[0,1,0],{split:5,power:2.3});
  const digit=(points,radii)=>all(.003,...points.slice(1).map((p,i)=>cone(points[i],p,radii[i],radii[i+1])));
  const digits=[...fingers.map(points=>digit(points,[.0122,.0112,.0102,.0094])),digit(thumb,[.0185,.0128,.0108])];
  const end=wrist.map((v,i)=>v+arm[i]*.075),near=wrist.map((v,i)=>v+arm[i]*.055);
  const cuff=cone(wrist,end,.027,.031),hem=cone(near,end,.0335,.0335);
  return (x,y,z)=>{
    let d=digits.reduce((a,f)=>smin(a,f(x,y,z),.0042),flesh(x,y,z));
    d=smin(d,cuff(x,y,z),.012);
    return smin(d,hem(x,y,z),.0015);
  };
}
const unit=v=>v.map(n=>n/Math.hypot(...v));
// The right hand lies under, its heel on the breastbone and its fingers clear of the chest.
const under=glove({wrist:[-.012,.066,-.046],arm:unit([-.3,1,-.12]),
  palm:[[-.012,.064,-.046,.028,.022],[-.008,.028,-.018,.036,.022],[-.003,.034,.022,.043,.018],[0,.047,.068,.043,.012]],
  fingers:[.031,.0105,-.0105,-.0305].map((x,i)=>{const n=[1,1.06,1,.82][i];return [[x,.049,.07],[x*1.04,.06,.07+.037*n],[x*1.07,.072,.07+.059*n],[x*1.1,.083,.07+.076*n]]}),
  thumb:[[.022,.034,-.02],[.053,.036,.014],[.064,.046,.047]]});
// The left hand lies on it, its fingers hooked down between the fingers below.
const over=glove({wrist:[.014,.112,-.05],arm:unit([.3,1,-.12]),
  palm:[[.014,.11,-.05,.028,.022],[.008,.071,-.022,.035,.02],[.002,.067,.026,.042,.016],[-.001,.075,.068,.042,.012]],
  fingers:[-.041,-.0205,0,.021].map((x,i)=>{const n=[.94,1,1,.86][i];return [[x*.96,.077,.069],[x,.088,.069+.034*n],[x,.07,.069+.055*n],[x,.048,.069+.052*n]]}),
  thumb:[[-.016,.074,-.024],[-.048,.05,0],[-.055,.033,.032]]});

const skin={color:"#e3bf9b",roughness:.55},deep={color:"#a98166",roughness:.7},lip={color:"#c47a68",roughness:.5},hair={color:"#8a6a55",roughness:.8};
// The cut end at the waist is darker, so the manikin plainly stops there.
const [chest,end]=cut(solid(trunk,[-.25,0,-.24],[.375,.23,.24],.0042,.0004),x=>-.2266-x);
const part=(name,f,min,max,h,style,error=.00035)=>[name,solid(f,min,max,h,error),style];
await write(new URL("../../assets/models/dykking-hlr.glb",import.meta.url).pathname,[
  ["Overkropp",chest,skin],["Midje",end,deep],
  part("Hode",head,[.32,.01,-.11],[.56,.26,.11],.0024,skin,.00025),
  part("Lepper",lips,[.375,.19,-.028],[.41,.23,.028],.0009,lip,.0001),
  part("Vipper",lashes,[.45,.195,-.052],[.465,.212,.052],.0007,hair,.00015),
  part("Grep under",under,[-.09,-.01,-.1],[.085,.15,.165],.0022,{color:"#3d72c4",roughness:.5},.0003),
  part("Grep over",over,[-.085,.01,-.1],[.09,.2,.16],.0022,{color:"#65a0ea",roughness:.5},.0003)
]);
