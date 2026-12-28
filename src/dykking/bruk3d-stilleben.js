// Small things that need no diver: seen close and turned slowly. Each scene builds its own objects.
import {builder,partsOf,createPanel,rounded,words,cylinder,AMBER} from "./bruk3d-ting.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";

const clamp=v=>Math.min(1,Math.max(0,v));
const ramp=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
/** A scene around the origin. `view(t)` gives {az,el,d,y}; `build(b,kit)` returns the update for each frame. */
function still({seconds,still:at,view,build,say,models,emit,surface}){
  return {seconds,still:at,say,models,emit,surface,
    shot({V,t}){const s=view(t);return {at:V(s.x||0,s.y||0,0),az:s.az,el:s.el,d:s.d}},
    props(T,kit){
      const b=builder(T,kit.patch),update=build(b,kit);
      return {group:b.group,update:context=>update(context.clock,context),dispose(){b.dispose()}};
    },
  };
}
const sway=(t,seconds,most)=>Math.sin(t/seconds*Math.PI*2)*most;
/** A short line from a name to the thing it names. */
const pointer=(b,from,to,parent=b.group)=>b.tube([from,[(from[0]+to[0])/2,(from[1]+to[1])/2,(from[2]+to[2])/2],to],.0016,b.flat("#dff3fb"),parent);

// ---- Three kinds of buoy ----
const buoyTypes=(()=>{
  let drip=[];
  return still({seconds:12,still:4.6,view:t=>({az:sway(t,12,9),el:4,d:2.5,y:.02}),
    say:t=>t<2.6?"Oppreist holder alle tre på lufta":t<7.5?"Legger bøya seg flatt, renner lufta ut av den åpne":"Åpen er enklest. Lukket holder best, men har flere deler",
    emit:()=>drip,
    build(b){
      const {T,V}=b,H=.82,R=.095;
      const cloth=b.mat("#ff5a1f",{rough:.6,side:T.DoubleSide,emissive:"#3a0c02"}),band=b.mat("#e9f4f6",{side:T.DoubleSide});
      const dark=b.mat("#14181c"),air=b.mat("#ffd08a",{transparent:true,opacity:.55,emissive:"#7a4400",depthWrite:false});
      const lathe=(points,gap=1.7)=>new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),40,gap/2,Math.PI*2-gap);
      const kinds=["Åpen","Halvlukket","Lukket"].map((name,i)=>{
        const x=(i-1)*.36,pivot=b.sub([x,0,0]),g=b.sub([0,-H/2,0],pivot);
        const foot=i===2?[[0,0],[R*.45,.004]]:[[R*.55,0]];
        b.mesh(lathe([...foot,[R*.66,H*.06],[R,H*.22],[R,H*.9],[R*.82,H*.965],[R*.4,H*.995],[0,H]]),cloth,[0,0,0],g);
        for(const y of [.3,.84])b.mesh(lathe([[R*1.015,H*(y-.025)],[R*1.015,H*(y+.025)]]),band,[0,0,0],g);
        b.mesh(new T.TorusGeometry(R*(i===2?.45:.55),.007,8,32).rotateX(Math.PI/2),dark,[0,0,0],g);
        // Half closed: a sleeve inside the foot that the air has to find its way round.
        if(i===1)b.mesh(lathe([[R*.55,0],[R*.3,H*.22]],1.9),b.mat("#b9371c",{side:T.DoubleSide}),[0,0,0],g);
        if(i===2){
          b.mesh(new T.CylinderGeometry(.022,.022,.05,18).rotateZ(Math.PI/2),dark,[R*.82,H*.14,0],g);
          b.tube([[R*.9,H*.14,0],[R*1.5,H*.08,.02],[R*1.35,-.07,.02]],.009,dark,g);
        }
        const gas=b.mesh(new T.CylinderGeometry(R*.93,R*.93,1,32),air,[0,0,0],g);
        const label=b.label(name,.062,[x,-H/2-.13,0]);
        return {pivot,g,gas,x,label};
      });
      const hole=V();
      return t=>{
        const tip=ramp(t,2.5,4)*(1-ramp(t,7,8.5));
        drip=[];
        kinds.forEach((k,i)=>{
          k.pivot.rotation.z=-tip*1.72;
          // Lying down they need a line each.
          k.pivot.position.set(k.x*(1-tip),(1-i)*.3*tip,0);
          k.label.position.set(k.x*(1-tip)-.66*tip,(-H/2-.13)*(1-tip)+(1-i)*.3*tip,0);
          const lost=ramp(t,3.6,6.5)*[.92,.3,0][i]*(1-ramp(t,11,12));
          const share=.55*(1-lost),h=Math.max(.01,H*.9*share);
          k.gas.scale.set(1,h,1);k.gas.position.set(0,H*.93-h/2,0);k.gas.visible=share>.05;
          if(i<2&&t>3.6&&t<6.3){
            k.pivot.updateMatrixWorld(true);
            drip.push({id:`b${i}`,p:hole.clone().set(0,0,0).applyMatrix4(k.g.matrixWorld),rate:i?9:40,size:.012,spread:.035,life:1.6});
          }
        });
      };
    },
  });
})();

// ---- Cylinders side by side ----
const SIZES=[[3,.051,.33,"Liten: reserve eller ponniflaske"],[7,.07,.45,"7 liter: lett, ofte brukt som ekstraflaske"],[10,.086,.47,"10 liter: kort og god å bære"],[12,.086,.57,"12 liter med 232 bar rommer omtrent 2800 liter fri gass"],[15,.102,.56,"15 liter: mer gass, men tyngre å bære"]];
const flasks=still({seconds:15,still:10,view:t=>({az:sway(t,15,16),el:12,d:2.75,y:.0}),
  say:t=>SIZES[Math.min(4,Math.floor(t/3))][3],
  build(b){
    const xs=[-.58,-.37,-.11,.18,.49],bottles=SIZES.map(([litres,radius,height],i)=>{
      const g=b.sub([xs[i],-.33,0]);cylinder(b,{radius,height,parent:g,color:"#c9d3d8"});
      b.label(`${litres} L`,.075,[xs[i],-.43,.08]);
      const mark=b.mesh(new b.T.TorusGeometry(radius*1.25,.006,8,48).rotateX(Math.PI/2),b.flat(AMBER),[xs[i],-.33,0]);
      return {g,mark};
    });
    return t=>bottles.forEach(({g,mark},i)=>{
      const lit=Math.floor(t/3)===i;mark.visible=lit;
      g.position.y=-.33+(lit?Math.sin(Math.PI*((t%3)/3))*.03:0);g.rotation.y=lit?Math.sin(t*1.4)*.6:0;
    });
  },
});

// ---- Valves: DIN, yoke, and two outlets ----
const valves=still({seconds:16,still:.4,models:["enkel"],view:t=>({az:sway(t,16,14),el:20,d:1.5,y:.02}),
  say:t=>t<8?(t<4?"DIN skrus inn, INT klemmes på med en bøyle":"Ved DIN ligger o-ringen beskyttet inne i kranen"):"To uttak: du kan stenge det førstetrinnet som svikter",
  build(b,kit){
    const {T}=b,brass=b.mat("#d7e2e8",{rough:.3,metal:.85,light:.2}),dark=b.mat("#14181c"),steel=b.mat("#c9d3d8",{rough:.35,metal:.5}),orange=b.mat(AMBER,{rough:.4});
    const tube=(r,len,m,at,parent,axis="y")=>{const g=new T.CylinderGeometry(r,r,len,28);if(axis==="x")g.rotateZ(Math.PI/2);if(axis==="z")g.rotateX(Math.PI/2);return b.mesh(g,m,at,parent)};
    const ring=(r,thick,m,at,parent)=>b.mesh(new T.TorusGeometry(r,thick,10,36).rotateY(Math.PI/2),m,at,parent);
    const stem=(g)=>{
      b.mesh(new T.CylinderGeometry(.075,.11,.09,32),steel,[0,-.2,0],g);
      tube(.028,.09,brass,[0,-.11,0],g);tube(.043,.14,brass,[0,0,0],g);
    };
    // DIN and INT are the valve and first stage of the single cylinder model, twice as big.
    const part=(name,g,at=[0,0,0])=>{
      const m=kit.models.enkel.getObjectByName(name).clone();
      m.geometry=m.geometry.clone();m.material=kit.patch(m.material.clone(),.35,false)||m.material;
      m.position.set(...at);g.add(m);return m;
    };
    const AXIS=[0,.095,-.122],FACE=.047;
    // A valve with its outlet toward the middle of the picture; `local` has the model's coordinates around the valve.
    const valveAt=(y)=>{
      const turn=b.sub([-.1,y,0],first);turn.rotation.y=1.2;turn.scale.setScalar(2.3);
      const local=b.sub(AXIS.map(v=>-v),turn);
      part("Kran",local);part("Kranratt",local);
      return b.sub(AXIS,local);
    };
    const first=b.sub(),second=b.sub();
    // DIN: the first stage screws into a threaded socket.
    const din=valveAt(.17),dinStage=b.sub([0,0,0],din),screwed=b.sub([0,0,FACE],dinStage),back=[0,-.095,.075];
    part("Førstetrinn",dinStage,back);part("DIN-skrue",screwed,[0,-.095,.075-FACE+0]);part("O-ring",screwed,[0,-.095,.075-FACE]);
    b.label("DIN",.06,[-.4,.17,0],first);
    // INT: a flat seat with the o-ring in the valve, and a yoke that goes round the valve.
    const int=valveAt(-.17),yokeStage=b.sub([0,0,0],int);
    b.mesh(new T.TorusGeometry(.0105,.0028,10,32),orange,[0,0,FACE+.001],int);
    part("Førstetrinn",yokeStage,back);
    for(const x of [-.034,.034])b.box(.011,.02,.12,steel,[x,0,.012],yokeStage,.004);
    b.box(.079,.02,.014,steel,[0,0,-.05],yokeStage,.005);b.box(.079,.02,.012,steel,[0,0,FACE+.026],yokeStage,.004);
    const screw=b.sub([0,0,-.05],yokeStage);tube(.006,.04,brass,[0,0,0],screw,"z");tube(.02,.016,dark,[0,0,-.028],screw,"z");
    b.label("INT",.06,[-.4,-.17,0],first);
    // Two outlets: side by side on an H valve, in a V on a Y valve.
    const outlet=(g,x,y,angle)=>{
      const o=b.sub([x,y,0],g);o.rotation.z=angle;
      tube(.034,.06,brass,[0,.03,0],o);tube(.04,.012,dark,[0,.064,0],o);
      return o;
    };
    const hv=b.sub([-.25,0,0],second);stem(hv);tube(.03,.16,brass,[0,.0,0],hv,"x");
    for(const x of [-.085,.085]){outlet(hv,x,0,0);tube(.04,.034,dark,[x*1.65,0,0],hv,"x");tube(.014,.04,brass,[x*1.35,0,0],hv,"x")}
    b.label("H-kran",.06,[-.25,-.3,0],second);
    const yv=b.sub([.25,0,0],second);stem(yv);
    for(const side of [-1,1]){
      const arm=b.sub([side*.02,.02,0],yv);arm.rotation.z=-side*.75;
      tube(.03,.11,brass,[0,.06,0],arm);tube(.042,.035,dark,[0,.14,0],arm);
      outlet(yv,side*.075,.03,side*.35).scale.setScalar(.8);
    }
    b.label("Y-kran",.06,[.25,-.3,0],second);
    return t=>{
      first.visible=t<8;second.visible=t>=8;
      const near=ramp(t,.6,2.6)*(1-ramp(t,6.4,7.8));
      dinStage.position.z=(1-near)*.075;screwed.rotation.z=ramp(t,1.6,3.2)*Math.PI*4;
      yokeStage.position.z=(1-near)*.085;screw.position.z=-.05+ramp(t,2.8,4)*.012;screw.rotation.z=ramp(t,2.8,4)*Math.PI*3;
    };
  },
});

// ---- Wetsuit: the gas in the cloth ----
const wetsuit=still({seconds:12,still:8,view:t=>({az:sway(t,12,14),el:12,d:1.75,y:.06}),
  say:(t)=>t<4?"I overflata er cellene i neoprenen store":t<10?"I dybden presses de sammen: tynnere drakt, mindre varme og oppdrift":"På vei opp utvider de seg igjen",
  build(b){
    const {T}=b,neo=b.mat("#2b3b45",{transparent:true,opacity:.55,depthWrite:false}),skin=b.mat("#e2b48f"),nylon=b.mat("#141c24"),bubble=b.mat("#cdeeff",{rough:.2,emissive:"#24566e"});
    b.box(.78,.07,.34,skin,[0,-.2,0]);
    const slab=b.box(.78,1,.34,neo,[0,0,0]),top=b.box(.79,.018,.35,nylon,[0,0,0]);
    let seed=9;const random=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const cells=[...Array(110)].map((_,i)=>({m:b.mesh(new T.SphereGeometry(1,14,10),bubble),x:((i%11)/11-.45)*.76+(random()-.5)*.03,y:(Math.floor(i/11)%5+.5)/5+(random()-.5)*.08,z:(Math.floor(i/55)-.5)*.17+(random()-.5)*.1,r:.014+random()*.009}));
    b.label("Huden",.055,[-.52,-.2,.18]);const cloth=b.label("Neopren",.055,[-.55,0,.18]);
    const panel=b.keep(createPanel(T,420,170,(draw,depth,bar)=>{
      rounded(draw,4,4,412,162,40,"rgba(5,22,32,.94)","#5b7887",8);
      words(draw,`${depth} m`,210,66,78);words(draw,`${bar} bar`,210,128,40,"#8fc3d8");
    }));
    b.group.add(panel.group);
    return (t,{camera})=>{
      const depth=30*ramp(t,2,6)*(1-ramp(t,9,11.5)),p=1+depth/10,height=.3*(.34+.66/p),k=Math.pow(p,-1/3);
      slab.scale.y=height;slab.position.y=-.165+height/2;top.position.y=-.165+height+.009;cloth.position.y=slab.position.y;
      for(const c of cells){c.m.position.set(c.x,-.165+c.y*height,c.z);c.m.scale.setScalar(c.r*k)}
      const m=Math.round(depth),bar=String(Math.round((1+m/10)*10)/10).replace(".",",");
      panel.update(m,m,bar);panel.place(camera,{corner:[1,1],tall:.2});
    };
  },
});

// ---- Undergarments, layer by layer ----
const layers=still({seconds:12,still:7,view:t=>({az:-24+sway(t,12,14),el:16,d:2,y:.02,x:.05}),
  say:t=>t<3?"Under tørrdrakten ligger varmen i lagene":t<8?"Tynn ull eller syntet innerst, tykk dress utenpå":"Drakten ytterst holder alt tørt. Bomull holder ikke varmen når den blir våt",
  build(b){
    const {T}=b,colours=[["Hud","#e2b48f"],["Ull innerst","#7f8c96"],["Varm dress","#c77b35"],["Tørrdrakt","#1d3557"]];
    const rings=colours.map(([name,color],i)=>{
      const r=.085+i*.034,len=.86-i*.17,g=b.sub();
      const material=b.mat(color,{rough:.85,side:T.DoubleSide});
      b.mesh(new T.CylinderGeometry(r,r*1.02,len,48,1,true).rotateZ(Math.PI/2),material,[0,0,0],g);
      b.mesh(new T.TorusGeometry(r-.012,.014+(i===2?.004:0),12,48).rotateY(Math.PI/2),material,[len/2,0,0],g);
      if(!i)b.mesh(new T.CircleGeometry(r,48).rotateY(Math.PI/2),material,[len/2,0,0],g);
      const label=b.label(name,.052,[len/2-.08,.25+(i%2)*.075,0],g);
      const line=pointer(b,[len/2-.08,.22+(i%2)*.075,0],[len/2-.08,r,0],g);
      return {g,label,line,len};
    });
    return t=>{
      const apart=ramp(t,.6,2.8)*(1-ramp(t,10.4,11.8));
      // Each layer is pulled back off the one inside it.
      rings.forEach(({g,len},i)=>{g.position.x=-.43+len/2+i*(.06-.04*apart)+(3-i)*apart*.075});
    };
  },
});

// ---- The plate ----
const plate=still({seconds:12,still:3,models:["vest"],view:t=>({az:180+sway(t,12,55),el:12,d:1.55}),
  say:t=>t<6?"Spor til stroppene og hull til flaskebåndene":"Stroppene tres gjennom platen og holder den mot ryggen",
  build(b,{models,patch}){
    const make=pattern=>partsOf(b.T,models.vest,pattern,{patch});
    const bare=make(/^(Ryggplate|Skruer)$/),dressed=make(/^(Ryggplate|Skruer|Skulderstropper|Hofteband|Skrittstropp|D-ringer|Hoftespenne|Glidespenner|Skulderkant|Beltekant|Skrittkant)$/);
    b.group.add(bare,dressed);
    // Both stand where the plate is in the model.
    dressed.position.copy(dressed.userData.centre).sub(bare.userData.centre);
    const whole=new b.T.Group();b.group.add(whole);whole.add(bare,dressed);
    return t=>{bare.visible=t<6;dressed.visible=t>=6;whole.position.y=t<6?0:-dressed.position.y*.8;whole.scale.setScalar(t<6?1.15:.82)};
  },
});

// ---- Oxygen kit ----
const OXYGEN=[["Oksygenflaske","#7fe0a8"],["Regulator","#7fe0a8"],["Maske med pose","#7fe0a8"],["Lommemaske","#ffffff"],["Førstehjelp","#ffffff"]];
const oxygen=still({seconds:15,still:13,view:t=>({az:sway(t,15,14),el:44,d:1.75,y:.02}),
  say:t=>["Flaske med oksygen, sjekket før dykket","Regulator: viser trykk og gir 10 til 15 liter i minuttet","Maske med pose til den som puster selv","Lommemaske til den som ikke puster","Førstehjelpsutstyr. Ved ulykke: ring 113"][Math.min(4,Math.floor(t/2.6))],
  build(b){
    const {T}=b,shell=b.mat("#2f5f49",{rough:.5}),foam=b.mat("#14181c",{rough:.9}),white=b.mat("#eef3f5",{rough:.4}),green=b.mat("#7fe0a8",{rough:.45}),metal=b.mat("#d7e2e8",{metal:.8,rough:.3}),clear=b.mat("#d8f4ff",{transparent:true,opacity:.6,rough:.15}),red=b.mat("#d93a2b");
    b.box(.92,.07,.56,shell,[0,-.06,0],b.group,.03);b.box(.86,.02,.5,foam,[0,-.02,0]);
    const lid=b.sub([0,-.03,-.29]);lid.rotation.x=-.28;b.box(.92,.46,.05,shell,[0,.23,0],lid,.025);
    b.box(.1,.026,.008,b.flat("#ffffff"),[0,.24,.031],lid,.003);b.box(.026,.1,.008,b.flat("#ffffff"),[0,.24,.031],lid,.003);
    const items=OXYGEN.map(()=>b.sub());
    const bottle=items[0];
    b.mesh(new T.CapsuleGeometry(.07,.4,8,28).rotateZ(Math.PI/2),white,[-.1,.07,-.12],bottle);
    b.mesh(new T.CylinderGeometry(.071,.071,.07,28).rotateZ(Math.PI/2),green,[.1,.07,-.12],bottle);
    const reg=items[1];
    b.mesh(new T.CylinderGeometry(.03,.03,.08,20).rotateZ(Math.PI/2),metal,[.23,.07,-.12],reg);
    b.mesh(new T.CylinderGeometry(.045,.045,.035,28).rotateX(Math.PI/2),green,[.29,.1,-.12],reg);
    b.mesh(new T.CircleGeometry(.033,28),b.flat("#f4f7f8"),[.29,.1,-.101],reg);
    b.tube([[.33,.07,-.12],[.4,.03,.0],[.25,.02,.08],[.08,.02,.03],[-.04,.04,.1]],.009,clear,reg);
    const mask=items[2];
    b.mesh(new T.CylinderGeometry(.035,.075,.07,28),clear,[-.08,.05,.11],mask);
    b.mesh(new T.TorusGeometry(.073,.012,10,36).rotateX(Math.PI/2),green,[-.08,.017,.11],mask);
    b.mesh(new T.SphereGeometry(.06,24,16),clear,[.06,.04,.14],mask).scale.set(1.3,.55,.85);
    const pocket=items[3];
    b.mesh(new T.CylinderGeometry(.028,.065,.055,28),clear,[-.3,.04,.12],pocket);
    b.mesh(new T.TorusGeometry(.064,.01,10,36).rotateX(Math.PI/2),white,[-.3,.015,.12],pocket);
    b.mesh(new T.CylinderGeometry(.017,.017,.04,18),red,[-.3,.085,.12],pocket);
    const aid=items[4];
    b.box(.17,.07,.15,red,[.31,.025,.14],aid,.02);
    b.box(.07,.006,.022,b.flat("#ffffff"),[.31,.063,.14],aid,.002);b.box(.022,.006,.07,b.flat("#ffffff"),[.31,.063,.14],aid,.002);
    const at=[[-.15,.14,-.12],[.29,.15,-.12],[-.02,.09,.11],[-.3,.1,.12],[.31,.07,.14]];
    const up=[[-.3,.34,-.1],[.26,.36,-.1],[0,.25,.1],[-.34,.22,.14],[.34,.2,.16]];
    const labels=OXYGEN.map(([name,color],i)=>({name:b.label(name,.052,up[i],b.group,{colour:color}),line:pointer(b,[up[i][0],up[i][1]-.028,up[i][2]],at[i])}));
    return t=>{
      const now=Math.min(4,Math.floor(t/2.6));
      items.forEach((item,i)=>{item.position.y=i===now?Math.sin(Math.PI*clamp((t-i*2.6)/1.2))*.04:0});
      labels.forEach((l,i)=>{l.name.visible=l.line.visible=t>=13||i===now});
    };
  },
});

// ---- Logbook ----
const ENTRY=[["Sted","Gråkallen"],["Dyp","14,2 m"],["Tid","38 min"],["Gass","12 L  210 → 70 bar"],["Bly","8 kg"],["Drakt","Tørr, tykk underull"],["Makker","signatur"]];
const logbook=still({seconds:13,still:10,view:t=>({az:sway(t,13,10),el:6,d:1.6}),
  say:()=>"Skriv ned bly og drakt. Da slipper du å gjette neste gang",
  build(b){
    const {T}=b,cover=b.mat("#1d3557",{rough:.7});
    const book=b.sub();book.rotation.x=-.3;
    b.box(.86,.58,.025,cover,[0,0,-.02],book,.012);
    const page=side=>{
      const canvas=document.createElement("canvas");canvas.width=520;canvas.height=690;
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
      b.mesh(new T.PlaneGeometry(.405,.537),b.flat("#e9ece4",{map}),[side*.207,0,0],book);
      return {draw:canvas.getContext("2d"),map};
    };
    const left=page(-1),right=page(1);
    let shown=-1;
    const paint=n=>{
      if(n===shown)return;
      shown=n;
      for(const [i,{draw,map}] of [left,right].entries()){
        draw.fillStyle="#f6f5ee";draw.fillRect(0,0,520,690);
        words(draw,i?"Utstyr":"Dykk 27",40,66,54,"#1d3557","left",750);
        ENTRY.slice(i?3:0,i?7:3).forEach(([name,value],k)=>{
          const y=150+k*(i?135:150),index=k+(i?3:0);
          words(draw,name,40,y,30,"#6b7a80","left");
          draw.fillStyle="#c5cdd0";draw.fillRect(40,y+82,440,3);
          if(index<n)words(draw,value,44,y+52,44,"#14303f","left",600);
        });
        map.needsUpdate=true;
      }
    };
    return t=>paint(Math.min(7,Math.floor(t/1.3)));
  },
});

// ---- The box of spares ----
const SPARES=["O-ringer","Maskestropp","Finnestropp","Munnstykke","Strips","Snor","Batterier"];
const spares=still({seconds:16,still:15,view:t=>({az:sway(t,16,10),el:52,d:1.6,y:-.02}),
  say:t=>["O-ringer i riktig størrelse til din kran","Reservestropp til masken","Stropp til finnen","Munnstykke, med strips til å feste det","Strips","Snor til småreparasjoner","Ferske batterier"][Math.min(6,Math.floor(t/2))],
  build(b){
    const {T}=b,shell=b.mat("#31505f",{rough:.55}),inside=b.mat("#17262f",{rough:.9}),black=b.mat("#10151a",{rough:.55}),orange=b.mat(AMBER,{rough:.45}),white=b.mat("#eef3f5",{rough:.4}),metal=b.mat("#d7e2e8",{metal:.8,rough:.3}),blue=b.mat("#2f7fb0"),silicone=b.mat("#9fb8c4",{rough:.4});
    b.box(.82,.04,.54,shell,[0,-.05,0],b.group,.018);b.box(.77,.01,.49,inside,[0,-.027,0]);
    for(const [w,d,x,z] of [[.82,.025,0,.27],[.82,.025,0,-.27],[.025,.54,.41,0],[.025,.54,-.41,0],[.012,.5,-.135,0],[.012,.5,.135,0],[.82,.012,0,0]])b.box(w,.06,d,shell,[x,-.01,z],b.group,.005);
    const lid=b.sub([0,0,-.28]);lid.rotation.x=-.34;b.box(.82,.3,.022,shell,[0,.15,0],lid,.01);
    const spots=[[-.27,-.13],[0,-.13],[.27,-.13],[-.27,.13],[-.07,.13],[.06,.13],[.27,.13]];
    const items=spots.map(([x,z])=>b.sub([x,0,z]));
    const torus=(r,thick,m,x,y,z,g)=>b.mesh(new T.TorusGeometry(r,thick,8,32).rotateX(Math.PI/2),m,[x,y,z],g);
    for(let i=0;i<7;i++)torus(.022-(i%3)*.004,.0045,i%2?orange:black,((i%4)-1.5)*.05,-.012+i*.001,(Math.floor(i/4)-.5)*.07,items[0]);
    const strap=(g,m)=>{for(const z of [-.028,.028])b.tube([[-.1,-.012,z*.3],[-.05,-.008,z*1.5],[.05,-.008,z*1.5],[.1,-.012,z*.3]],.009,m,g)};
    strap(items[1],black);for(const x of [-.03,.03])b.box(.016,.016,.07,orange,[x,-.008,0],items[1],.004);
    b.tube([[-.09,-.01,.02],[-.04,-.008,-.04],[.04,-.008,-.04],[.09,-.01,.02]],.012,silicone,items[2]);
    for(const x of [-.09,.09])b.box(.03,.022,.035,black,[x,-.01,.03],items[2],.007);
    const bite=items[3];b.box(.085,.03,.035,silicone,[0,-.008,0],bite,.012);for(const x of [-.028,.028])b.box(.016,.016,.04,silicone,[x,-.008,.03],bite,.006);
    for(let i=0;i<5;i++){b.box(.012,.006,.16,white,[-.02+i*.012,-.018+i*.002,0],items[4],.002).rotation.y=.12*(i-2)}
    for(let i=0;i<4;i++)torus(.045-i*.004,.004,blue,0,-.018+i*.008,0,items[5]);
    for(let i=0;i<3;i++){
      const x=(i-1)*.04;b.mesh(new T.CylinderGeometry(.016,.016,.1,18).rotateX(Math.PI/2),i===1?orange:metal,[x,-.006,0],items[6]);
      b.mesh(new T.CylinderGeometry(.006,.006,.012,12).rotateX(Math.PI/2),metal,[x,-.006,.055],items[6]);
    }
    const labels=SPARES.map((name,i)=>b.label(name,.052,[spots[i][0],i===5?.2:.11,spots[i][1]]));
    return t=>{
      const now=Math.min(6,Math.floor(t/2));
      items.forEach((item,i)=>{item.position.y=i===now?Math.sin(Math.PI*clamp((t-i*2)/1.4))*.06:0});
      labels.forEach((label,i)=>{label.visible=t>=14.5||i===now});
    };
  },
});

export const STILLEBEN={smbtyper:buoyTypes,flaske:flasks,kran:valves,vatdrakt:wetsuit,underull:layers,bakplate:plate,oksygen:oxygen,logg:logbook,bag:spares};
