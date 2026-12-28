// The scenes with a diver: what the hands do, where the camera stands and what is said under the picture.
// The ids are those of the equipment guide; the things seen without a diver are in bruk3d-stilleben.js.
import {diver,at,look,cam,comma} from "./driller3d-felles.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {legsFor} from "./driller3d-redning-scene.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {createLights,createRings} from "./driller3d-redning-scene.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {createGlow} from "./driller3d-effekt.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {builder,partsOf,createBeam,createPanel,glowSprite,rounded,words,buoy,flagA,AMBER} from "./bruk3d-ting.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {STILLEBEN} from "./bruk3d-stilleben.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

/** Named places for the hands. A state holds how much of each it wants, so it can glide between them. */
const PLACES=["rest","a","b","c","d"],TARGETS=["chest","face","mid","handR","handL","hip","legs","mate","spot","own"];
const weights=names=>pick=>{const list=typeof pick==="string"?{[pick]:1}:pick;return Object.fromEntries(names.map(n=>[n,list[n]||0]))};
const h=weights(PLACES),on=weights(TARGETS);
const base=(more={},{pitch=12,y=0,x=0,z=0,yaw=0}={})=>({...diver("a",{pitch,y,x,z,yaw}),handR:h("rest"),handL:h("rest"),cam:cam("chest",0,0,2),on:on("chest"),az:62,el:8,d:2.4,...more});

/** Where the camera looks: the weighted middle of the targets the state names. */
function camShot({pose,state,V,props}){
  const [d,mate]=pose.divers;
  const places={
    chest:()=>d.from("Bryst",0,-.05,.45),face:()=>d.at("Feste nese"),mid:()=>d.from("Bryst",0,0,.15),
    handR:()=>d.at("HandH"),handL:()=>d.at("HandV"),hip:()=>d.from("Hofte",0,0,0),
    legs:()=>d.at("FotV").add(d.at("FotH")).multiplyScalar(.5),mate:()=>(mate||d).from("Bryst",0,0,.45),
    spot:()=>pose.extra?.spot||d.from("Bryst",0,-1,1.5),own:()=>props?.target?.(pose,state)||d.from("Bryst",0,0,.5),
  };
  const at=V(0,0,0);let sum=0;
  for(const [name,w] of Object.entries(state.on))if(w>0){at.addScaledVector(places[name](),w);sum+=w}
  return {at:at.multiplyScalar(1/(sum||1)),az:state.az,el:state.el,d:state.d};
}
/** A scene with its own keys: [second, what changes]. */
const act=({keys,seconds,still,...more})=>({crew:[0],shot:camShot,keys,seconds,still,...more});

/** A hand at a point of the chest frame, fingers and palm given in the same frame. */
const grip=(kit,p,fingers,palm,shape="grep",elbow)=>({p:kit.chest(...p),fingers:kit.dir(...fingers),palm:kit.dir(...palm),shape,
  ...(elbow&&{elbow:kit.V(...elbow).applyQuaternion(kit.d.q)})});
/** The centre of a stiff part of the diver, in the world. */
const partAt=(T,d,name)=>new T.Box3().setFromObject(d.meshes[name][0]).getCenter(new T.Vector3());

// ---- Lamps ----
/** A torch out of the instrument model: its lens at the origin, shining along +Z. */
function torchModel(T,models,patch){
  const lamp=partsOf(T,models.instrumenter,/^(Lyktehode|Lyktekropp|Lykteglass|Reflektor|Lyskrage|Bryter|Brytervern|Lysdiode)$/,{patch});
  lamp.updateMatrixWorld(true);
  const centre=wanted=>{const box=new T.Box3();lamp.traverse(o=>{if(o.isMesh&&new RegExp(`^${wanted}$`).test(String(o.userData?.body||o.userData?.name||o.name||o.parent.name).replace(/_/g," ")))box.expandByObject(o)});return box.isEmpty()?null:box.getCenter(new T.Vector3())};
  const lens=centre("Lykteglass"),body=centre("Lyktekropp");
  const outer=new T.Group(),turned=new T.Group();
  if(lens&&body){
    lamp.position.sub(lens);
    turned.quaternion.setFromUnitVectors(lens.clone().sub(body).normalize(),new T.Vector3(0,0,1));
  }
  turned.add(lamp);outer.add(turned);
  return outer;
}
/** A lamp in a hand or on the head, with its beam. `set(from, toward, {half,power})`. */
function createLamp(T,{models,patch},{size=1,color="#eaf6ff",reach=3.6}={}){
  const group=new T.Group(),lamp=torchModel(T,models,patch),beam=createBeam(T,{color,length:reach}),glow=glowSprite(T,"#bfe4ff",.11*size);
  lamp.scale.setScalar(size);group.add(lamp,beam.group,glow);
  const way=new T.Vector3(),z=new T.Vector3(0,0,1),front=new T.Vector3();
  return {group,
    set(lens,toward,{half=7,power=1,clock=0,shown=true,camera}={}){
      way.subVectors(toward,lens).normalize();
      lamp.visible=shown;lamp.position.copy(lens);lamp.quaternion.setFromUnitVectors(z,way);
      front.copy(lens).addScaledVector(way,.012);
      beam.aim(front,toward,{half,power:shown?power:0,clock});
      // Seen from the front the lens is bright; from behind only a little.
      const facing=camera?Math.max(0,front.clone().sub(camera.position).normalize().negate().dot(way)):0;
      glow.position.copy(front);glow.material.opacity=power*(.45+.55*facing);glow.visible=shown&&power>.01;
      glow.scale.setScalar(.09*size*(1+facing*3));
    },
    dispose(){beam.dispose()},
  };
}
/** The point on the sand the state aims at, with an optional circle for the OK signal. */
const spotOf=(T,sea,s,clock)=>{
  const x=s.sx+(s.circle||0)*Math.cos(clock*4.2)*.55,z=s.sz+(s.circle||0)*Math.sin(clock*4.2)*.55;
  return new T.Vector3(x,sea.floor(x,z)+.05,z);
};
/** The hand that holds the lamp, forward and a little to its own side. */
const lampHand=(kit,side,p=[.2,-.2,.98])=>grip(kit,[side*p[0],p[1],p[2]],[-side*.1,0,1],[-side,-.1,0],"grep",[side*.9,-.6,-.2]);
/** The lens of a lamp held in the hand. */
const lensOf=(T,d,side,spot)=>{const at=d.at(`Hand${side}`).add(d.at(`Feste handflate ${side}`)).multiplyScalar(.5);return at.add(spot.clone().sub(at).normalize().multiplyScalar(.14))};
const night={night:true,quiet:true,models:["instrumenter"],surface:7};

const lyktScene=act({...night,seconds:20,still:2.5,
  base:base({handL:h("a"),handR:h("rest"),sx:.15,sz:1.9,half:6,power:1,circle:0,backup:0,spare:0,on:on({chest:.4,spot:.6}),az:78,el:14,d:4.3},{y:-1.25}),
  keys:[
    [3,{sx:-.55,sz:2.3}],[5,{sx:.45,sz:1.7}],
    [7,{half:27}],[9,{sx:.1,sz:1.9}],
    [10,{half:6,circle:0}],[10.4,{circle:1}],[12,{circle:1}],[12.4,{circle:0}],
    [12.9,{power:.15}],[13.1,{power:.9}],[13.3,{power:0,on:on({chest:.85,spot:.15}),az:42,el:4,d:2.3}],
    [14.6,{handR:h("a"),spare:1}],[15.6,{backup:0}],[16.8,{handR:h("b"),backup:1,az:70,el:10,d:3.4,on:on({chest:.5,spot:.5})}],
    [19,{sx:-.3,sz:2.1}],[20,{sx:.15,sz:1.9}]],
  hands:kit=>({L:{a:lampHand(kit,1)},R:{
    // Up to the left shoulder where the spare lamp is clipped, then forward with it.
    a:grip(kit,[.06,-.17,.5],[.8,0,.5],[0,.9,-.3],"grep",[-.8,-.9,.1]),b:lampHand(kit,-1)}}),
  look:({d,s,ahead,V})=>s.spare&&s.backup<.5?d.from("Bryst",.1,-.3,.55):V(s.sx,-2.5,s.sz),
  say:(t,s)=>t<5?"Smal stråle: sterk og når langt":t<10?"Bred stråle: mye nært, men rekker kort":t<12.7?"Rolige sirkler betyr OK":t<14?"Hovedlykta slukner":t<16.8?"Reservelykta tas fra skulderen":"Reservelykta lyser. Dykket avsluttes rolig",
  props(T,kit){
    const b=builder(T,kit.patch),main=createLamp(T,kit,{size:1.05}),spare=createLamp(T,kit,{size:.7,reach:3});
    b.group.add(main.group,spare.group);
    return {group:b.group,
      update({pose,cast,state:s,clock,camera}){
        const d=cast.divers[0],spot=spotOf(T,kit.sea,s,clock);pose.extra.spot=spot;
        main.set(lensOf(T,d,"V",spot),spot,{half:s.half,power:s.power,clock,camera});
        // The spare lies along the left shoulder strap until the hand takes it along.
        const clipped=d.from("Bryst",.11,-.15,.47),held=lensOf(T,d,"H",spot);
        if(s.spare&&s.handR.a+s.handR.b>.97){
          spare.set(held.lerp(clipped,0),spot.clone().lerp(d.from("Bryst",.11,-.2,1.5),1-s.backup),{half:8,power:s.backup,clock,camera});
        }else spare.set(clipped,d.from("Bryst",.11,-.2,1.5),{power:0,camera});
      },
      dispose(){main.dispose();spare.dispose();b.dispose()},
    };
  },
});

const reserveScene=act({...night,seconds:12,still:8.5,
  base:base({spare:0,backup:0,sx:.1,sz:2,on:on("chest"),az:28,el:-6,d:1.5},{y:-1.15,pitch:22}),
  keys:[
    [1.5,{}],[3,{handR:h("a")}],[3.8,{spare:1}],[5.6,{handR:h("b"),az:55,el:4,d:2.1}],[6.3,{backup:1,on:on({chest:.6,spot:.4}),d:3.1}],
    [8,{sx:-.4,sz:2.3}],[9.5,{sx:.3,sz:1.8}],[10,{backup:0}],[11.4,{handR:h("a"),spare:0,on:on("chest"),az:28,el:-6,d:1.5}],[12,{handR:h("rest")}]],
  hands:kit=>({R:{a:grip(kit,[.06,-.17,.5],[.8,0,.5],[0,.9,-.3],"grep",[-.8,-.9,.1]),b:lampHand(kit,-1,[.12,-.22,.95])}}),
  look:({d,s,V})=>s.backup<.5?d.from("Bryst",.1,-.3,.6):V(s.sx,-2.5,s.sz),
  say:t=>t<3?"Liten og flat, festet langs skulderstroppen":t<6?"Hånda løsner kroken og tar lykta frem":t<10?"Klar til bruk på et par sekunder":"Tilbake på samme plass, så du finner den i mørket",
  props(T,kit){
    const b=builder(T,kit.patch),spare=createLamp(T,kit,{size:.75,reach:3}),ring=createRings(T,1,.07);
    const loop=b.mesh(new T.TorusGeometry(.022,.004,8,24),b.mat("#d7e2e8",{metal:.7}));
    const band=b.mesh(new T.TorusGeometry(.028,.006,8,24),b.mat("#14181c"));
    b.group.add(spare.group,ring.group);
    return {group:b.group,
      update({cast,pose,state:s,clock,camera}){
        const d=cast.divers[0],spot=spotOf(T,kit.sea,s,clock);pose.extra.spot=spot;
        const clipped=d.from("Bryst",.11,-.155,.47),forward=d.from("Bryst",.11,-.17,1.5);
        loop.position.copy(d.from("Bryst",.11,-.14,.49));loop.quaternion.copy(d.quat("Bryst"));
        band.position.copy(d.from("Bryst",.11,-.14,.36));band.quaternion.copy(d.quat("Bryst"));
        if(s.spare>.5)spare.set(lensOf(T,d,"H",spot),forward.lerp(spot,s.backup),{half:9,power:s.backup,clock,camera});
        else spare.set(clipped,forward,{power:0,camera});
        ring.set([clipped],clock<3?1:0,camera,clock);
      },
      dispose(){spare.dispose();ring.dispose();b.dispose()},
    };
  },
});

const headScene=act({...night,crew:[0,1],seconds:12,still:2.2,
  base:{...base({sx:-.2,sz:1.6,buddy:0,on:on({chest:.5,mate:.5}),az:88,el:8,d:4},{y:-1.2,x:0,z:-.85}),...diver("b",{x:0,z:1.75,y:-1.2,yaw:180,pitch:12})},
  keys:[[2.5,{sx:-.9,sz:1.1}],[5,{sx:.7,sz:.7}],[6.5,{buddy:1}],[9,{buddy:1}],[10.5,{buddy:0,sx:-.2,sz:1.6}],[12,{}]],
  look:({d,s,V,divers})=>V(s.sx,-2.5,s.sz),
  say:(t,s)=>s.buddy>.5?"Ser du på makkeren, får han lyset i øynene":"Lyset følger blikket, og hendene er fri",
  eyesTo:true,
  props(T,kit){
    const b=builder(T,kit.patch),lamp=createLamp(T,kit,{size:.5,reach:2.6});
    b.group.add(lamp.group);
    const strap=b.mesh(new T.TorusGeometry(.112,.007,8,40),b.mat("#2a3238"));
    return {group:b.group,
      update({cast,pose,state:s,clock,camera}){
        const d=cast.divers[0],mate=cast.divers[1],spot=spotOf(T,kit.sea,s,clock);
        const to=spot.clone().lerp(mate.at("Feste nese"),s.buddy);
        const lens=d.from("Hode",.085,.09,.85);
        strap.position.copy(d.from("Hode",0,.075,.795));strap.quaternion.copy(d.quat("Hode"));
        lamp.set(lens,to,{half:13,power:1,clock,camera});pose.extra.spot=to;
      },
      dispose(){lamp.dispose();b.dispose()},
    };
  },
});

const videoScene=act({...night,seconds:14,still:4,
  base:base({handR:h("a"),handL:h("a"),sx:0,sz:1.7,power:0,on:on({chest:.45,spot:.55}),az:74,el:16,d:3.6},{y:-1.45,pitch:4}),
  keys:[[2,{}],[3,{power:1}],[6,{sx:-.7,sz:1.9}],[9,{sx:.7,sz:1.6,az:100}],[11,{sx:0,sz:1.7,az:74}],[12,{power:0}],[14,{}]],
  hands:kit=>({R:{a:grip(kit,[-.17,-.24,.96],[.2,0,1],[1,0,0],"grep",[-.9,-.6,-.2])},L:{a:grip(kit,[.17,-.24,.96],[-.2,0,1],[-1,0,0],"grep",[.9,-.6,-.2])}}),
  look:({V,s})=>V(s.sx,-2.5,s.sz),
  say:(t,s)=>s.power<.5?"Uten lykter er alt blågrått":"Bred og jevn stråle gir fargene tilbake i hele bildet",
  props(T,kit){
    const b=builder(T,kit.patch),lamps=[0,1].map(()=>createLamp(T,kit,{size:.85,reach:2.6,color:"#fff1dc"}));
    lamps.forEach(l=>b.group.add(l.group));
    const rig=b.sub(),dark=b.mat("#1b242b",{metal:.4});
    b.box(.34,.02,.03,dark,[0,-.05,0],rig);b.box(.13,.09,.09,b.mat("#2f3a42"),[0,0,0],rig);
    b.mesh(new T.CylinderGeometry(.038,.045,.06,24).rotateX(Math.PI/2),dark,[0,0,.07],rig);
    b.mesh(new T.CircleGeometry(.032,24),b.flat("#4d8fb0"),[0,0,.101],rig);
    const arms=[-1,1].map(()=>b.cord({radius:.009,color:"#3c4850",points:12}));
    // Colours that only show in the light.
    const reef=b.sub([0,0,0]);
    const colours=["#e8503a","#f2a33c","#d6478c","#f4d13d","#c7402f","#7bbf55"];
    let seed=3;const random=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const paints=[];
    const places=[...Array(64)].map(()=>[(random()-.5)*2.2,(random()-.5)*1.6+1.75,.04+random()*.1,random()]);
    places.forEach(([x,z,size,pick],i)=>{
      const y=kit.sea.floor(x,z),material=b.mat("#000000",{rough:.8,light:0});
      paints.push([material,new T.Color(colours[Math.floor(pick*colours.length)])]);
      if(i%3)b.mesh(new T.SphereGeometry(size*.6,14,10),material,[x,y+size*.25,z],reef).scale.y=.7;
      else for(let k=0;k<5;k++){const c=b.mesh(new T.CylinderGeometry(size*.08,size*.14,size*1.7,8),material,[x+(random()-.5)*size,y+size*.7,z+(random()-.5)*size],reef);c.rotation.set((random()-.5)*.8,0,(random()-.5)*.8)}
    });
    return {group:b.group,
      update({cast,pose,state:s,clock,camera}){
        const d=cast.divers[0],spot=spotOf(T,kit.sea,s,clock);pose.extra.spot=spot;
        const middle=d.at("HandV").add(d.at("HandH")).multiplyScalar(.5);
        rig.position.copy(middle).add(new T.Vector3(0,.0,.09));rig.lookAt(spot.clone().setY(middle.y-.25));
        rig.updateMatrixWorld(true);
        for(const [material,colour] of paints)material.color.set("#3d5560").lerp(colour,s.power);
        lamps.forEach((lamp,i)=>{
          const side=i?1:-1,lens=rig.localToWorld(new T.Vector3(side*.34,.14,.05));
          arms[i].update([rig.localToWorld(new T.Vector3(side*.15,-.05,0)),rig.localToWorld(new T.Vector3(side*.28,0,-.02)),lens.clone()]);
          lamp.set(lens,spot.clone().add(new T.Vector3(side*.2,0,0)),{half:34,power:s.power,clock,camera});
        });
      },
      dispose(){lamps.forEach(l=>l.dispose());b.dispose()},
    };
  },
});

const markerScene=act({night:true,quiet:true,crew:[0,1],surface:7,seconds:12,still:1.1,
  base:{...base({az:180,el:30,d:4.1,on:on({chest:.5,mate:.5})},{y:-.9,x:-.5,z:0}),...diver("b",{x:.62,z:1.1,y:-1.15,pitch:10})},
  keys:[[4,{az:208,el:20}],[8,{az:155,el:36}],[12,{az:180,el:30}]],
  say:()=>"Hver dykker har sin farge, så dere vet hvem som er hvem",
  props(T,kit){
    const b=builder(T,kit.patch);
    const marks=["#59ff9a","#ff6a3d"].map(color=>{
      const g=b.sub(),stick=b.mesh(new T.CylinderGeometry(.018,.018,.075,16),b.flat(color),[0,0,0],g);
      b.mesh(new T.CylinderGeometry(.02,.02,.025,16),b.mat("#14181c"),[0,-.048,0],g);
      const glow=glowSprite(T,color,.55),light=new T.PointLight(color,1.2,2.2,1.4);
      g.add(glow,light);return {g,glow,light,stick};
    });
    return {group:b.group,
      update({cast,clock}){
        marks.forEach((m,i)=>{
          const d=cast.divers[i];m.g.position.copy(d.from("Bryst",0,.43,.62));
          // One shines steadily, the other blinks.
          const on=i?(clock*1.4)%1<.5?1:.08:1;
          m.glow.material.opacity=on*.9;m.light.intensity=on*1.2;m.stick.visible=on>.5;
        });
      },
      dispose(){marks.forEach(m=>{m.glow.material.map.dispose();m.glow.material.dispose()});b.dispose()},
    };
  },
});

// ---- Looking and finding the way ----
const computerScene=act({seconds:13,still:6,calm:false,
  base:base({on:on("chest"),az:60,el:12,d:2.3,dyp:18.4,tid:11,ndl:34,show:0},{pitch:20}),
  keys:[[1.5,{}],[3.5,{handL:h("a"),az:132,el:42,d:1.35,on:on({handL:.6,face:.4})}],[4.2,{show:1}],[7,{dyp:18.4}],[10,{dyp:12.1,tid:14,ndl:52}],[10.5,{}],[11,{show:0}],[13,{handL:h("rest"),az:60,el:12,d:2.3,on:on("chest"),dyp:18.4,tid:11,ndl:34}]],
  hands:kit=>({L:{a:grip(kit,[-.03,-.21,1.03],[-1,0,.12],[0,-.62,.78],"apen",[.9,-.5,-.3])}}),
  look:({d,s,ahead})=>ahead.clone().lerp(partAt(d.T,d,"Computer"),Math.min(1,s.handL.a*2)),
  say:t=>t<3.5?"Løft armen så du ser skjermen":t<11?"Dybde, tid og hvor lenge du kan bli":"Se ofte, og la armen gå tilbake",
  props(T,kit){
    const b=builder(T,kit.patch),ring=createRings(T,1,.065);b.group.add(ring.group);
    const panel=b.keep(createPanel(T,520,420,(draw,dyp,tid,ndl)=>{
      rounded(draw,6,6,508,408,44,"rgba(5,22,32,.94)","#5b7887",10);
      words(draw,"DYP",44,58,34,"#8fc3d8","left");words(draw,`${comma(dyp)} m`,260,148,128,"#ffffff");
      draw.fillStyle="rgba(255,255,255,.2)";draw.fillRect(34,232,452,4);
      words(draw,"TID",40,278,32,"#8fc3d8","left");words(draw,`${tid} min`,140,346,64,"#ffffff");
      words(draw,"IGJEN",300,278,32,"#8fc3d8","left");words(draw,`${ndl} min`,390,346,64,"#7fe0a8");
    }));
    b.group.add(panel.group);
    return {group:b.group,
      update({cast,state:s,camera,clock}){
        ring.set([partAt(T,cast.divers[0],"Computer")],s.show,camera,clock);
        panel.group.visible=s.show>.05;panel.group.material.opacity=s.show;
        const dyp=Math.round(s.dyp*10)/10,tid=Math.round(s.tid),ndl=Math.round(s.ndl);
        panel.update(`${dyp} ${tid} ${ndl}`,dyp,tid,ndl);panel.place(camera,{corner:[-1,1],tall:.44});
      },
      dispose(){ring.dispose();b.dispose()},
    };
  },
});

const gaugeScene=act({seconds:13,still:6,
  base:base({on:on("chest"),az:58,el:8,d:2.3,bar:190,show:0},{pitch:20}),
  keys:[[1.2,{}],[2.4,{handL:h("a"),az:80,el:6,d:1.9,on:on("mid")}],[4.4,{handL:h("b"),az:150,el:34,d:1.45,on:on({handL:.65,face:.35})}],[5,{show:1}],[8,{bar:110}],[9.5,{bar:48}],[10.5,{}],[11,{show:0}],[13,{handL:h("rest"),az:58,el:8,d:2.3,on:on("chest"),bar:190}]],
  hands:kit=>({L:{a:grip(kit,[.24,-.13,.22],[.2,-.2,-1],[-1,0,0]),b:grip(kit,[.07,-.24,.98],[-.8,0,.6],[0,.5,.86],"grep",[.9,-.6,-.3])}}),
  look:({d,s,ahead})=>ahead.clone().lerp(d.at("HandV"),Math.min(1,s.handL.b*2)),
  say:(t,s)=>t<2.4?"Manometeret henger på venstre hofte":t<4.4?"Løsne kroken og løft det frem":s.bar<60&&s.show>.5?"Rødt felt: dette skulle du ha oppdaget før":s.show>.5?"Les av ofte og si fra til makkeren":"Fest det igjen tett inntil kroppen",
  props(T,kit){
    const b=builder(T,kit.patch),hose=b.cord({radius:.0085,color:"#14181c",points:36}),gauge=b.sub();
    b.mesh(new T.CylinderGeometry(.038,.042,.04,32).rotateX(Math.PI/2),b.mat("#1b242b"),[0,0,0],gauge);
    b.mesh(new T.TorusGeometry(.037,.006,10,36),b.mat("#c9d3d8",{metal:.7,rough:.3}),[0,0,.021],gauge);
    b.mesh(new T.CircleGeometry(.034,32),b.flat("#f4f7f8"),[0,0,.022],gauge);
    const needle=b.sub([0,0,.025],gauge);b.box(.004,.028,.002,b.flat("#e8503a"),[0,.012,0],needle,.001);
    b.mesh(new T.RingGeometry(.02,.031,24,1,Math.PI*1.05,Math.PI*.3),b.flat("#e8503a"),[0,0,.023],gauge);
    b.mesh(new T.CylinderGeometry(.012,.012,.03,16),b.mat("#d7e2e8",{metal:.7}),[0,-.052,0],gauge);
    const angle=bar=>Math.PI*(.75-bar/250*1.5);
    const panel=b.keep(createPanel(T,460,460,(draw,bar)=>{
      const c=230,pt=(v,r)=>[c+Math.sin(-angle(v))*r,c-Math.cos(angle(v))*r];
      draw.fillStyle="rgba(5,22,32,.94)";draw.beginPath();draw.arc(c,c,224,0,7);draw.fill();
      draw.lineWidth=12;draw.strokeStyle="#5b7887";draw.stroke();draw.lineCap="round";
      const arc=(from,to,color)=>{draw.strokeStyle=color;draw.lineWidth=20;draw.beginPath();draw.arc(c,c,182,-Math.PI/2-angle(from),-Math.PI/2-angle(to));draw.stroke()};
      arc(2,50,"#e8503a");arc(52,250,"rgba(255,255,255,.25)");
      for(let v=0;v<=250;v+=50){words(draw,String(v),...pt(v,140),30,"#dff3fb")}
      draw.strokeStyle="#ffb35c";draw.lineWidth=12;draw.beginPath();draw.moveTo(c,c);draw.lineTo(...pt(bar,158));draw.stroke();
      draw.fillStyle="#ffffff";draw.beginPath();draw.arc(c,c,16,0,7);draw.fill();
      words(draw,`${bar} bar`,c,388,62,bar<=50?"#ff8a70":"#ffffff");
    }));
    b.group.add(panel.group);
    return {group:b.group,
      update({cast,state:s,camera}){
        const d=cast.divers[0],palm=d.at("Feste handflate V"),hip=d.from("Bryst",.2,-.13,.12);
        const held=Math.min(1,(s.handL.a+s.handL.b)*1.2);
        gauge.position.copy(hip).lerp(palm,held);
        gauge.lookAt(gauge.position.clone().lerp(d.at("Feste nese"),.4).lerp(camera.position,.6));
        needle.rotation.z=angle(s.bar);
        const from=d.at("Feste slange V"),end=gauge.localToWorld(new T.Vector3(0,-.065,0));
        gauge.updateMatrixWorld(true);
        hose.update([from,d.from("Bryst",.13,.13,.55),d.from("Bryst",.23,-.02,.34),end.clone().lerp(d.from("Bryst",.24,-.08,.3),.35),end]);
        panel.group.visible=s.show>.05;panel.group.material.opacity=s.show;
        const bar=Math.round(s.bar);panel.update(bar,bar);panel.place(camera,{corner:[1,1],tall:.44});
      },
      dispose(){b.dispose()},
    };
  },
});

const snorkelScene=act({seconds:12,still:1,surface:.13,clear:.35,
  base:{...base({handR:h("a"),handL:h("a"),az:64,el:24,d:2.2,on:on({face:.45,mid:.55})},{pitch:4,y:0}),aMain:at("hang"),aLook:look("ahead")},
  keys:[[4,{az:92,el:19,d:1.6,on:on("face")}],[8,{az:40,el:30,d:2.4,on:on("chest")}],[12,{az:64,el:24,d:2.2,on:on({face:.45,mid:.55})}]],
  look:({d})=>d.from("Bryst",0,-.7,2.4),hoses:true,
  // Arms along the sides, so nothing covers the snorkel.
  hands:kit=>({R:{a:grip(kit,[-.29,-.1,.1],[0,0,-1],[1,0,0],"apen",[-1,-.3,0])},L:{a:grip(kit,[.29,-.1,.1],[0,0,-1],[-1,0,0],"apen",[1,-.3,0])}}),
  say:()=>"Ansiktet i vannet, snorkelen over. Du sparer gassen til dykket",
  props(T,kit){
    const b=builder(T,kit.patch),dark=b.mat("#1b242b"),orange=b.mat("#ff9f43",{rough:.4});
    const pipe=b.cord({radius:.014,color:"#2a3a44",points:40,material:b.mat("#2b3b45")}),top=b.mesh(new T.CylinderGeometry(.017,.017,.09,20),orange);
    const bite=b.box(.045,.022,.022,dark,[0,0,0]),clip=b.mesh(new T.TorusGeometry(.019,.006,8,20).rotateX(Math.PI/2),orange);
    return {group:b.group,
      update({cast}){
        const d=cast.divers[0],head=(x,y,z)=>d.from("Hode",x,y,z),up=new T.Vector3(0,1,0);
        const tip=head(.115,.36,.76);
        pipe.update([head(0,.005,.855),head(.05,-.025,.86),head(.105,.02,.845),head(.115,.1,.82),tip]);
        top.position.copy(tip);top.quaternion.setFromUnitVectors(up,tip.clone().sub(head(.115,.1,.82)).normalize());
        bite.position.copy(head(0,.005,.852));bite.quaternion.copy(d.quat("Hode"));
        clip.position.copy(head(.112,.075,.83));clip.quaternion.copy(d.quat("Hode"));
      },
      dispose(){b.dispose()},
    };
  },
});

// ---- On the body ----
const suitScene=act({seconds:15,still:4,
  base:base({on:on("chest"),az:42,el:-16,d:1.9,air:.15,press:0,dump:0},{pitch:24}),
  keys:[[1.5,{}],[2.6,{handR:h("a")}],[3,{press:1}],[5.5,{air:1}],[6,{press:0}],[7,{handR:h("rest"),az:75,el:6,d:2.5,aPitch:42}],
    [8.5,{handL:h("a"),az:68,el:10,d:2.2}],[9,{dump:1}],[12,{air:.15}],[12.5,{dump:0}],[14,{handL:h("rest"),aPitch:24}],[15,{az:42,el:-16,d:1.9}]],
  hands:kit=>({R:{a:grip(kit,[-.055,-.19,.33],[1,0,.15],[0,1,0],"flat",[-.95,-.55,-.3])},
    L:{a:grip(kit,[.3,.12,.86],[-.1,.3,1],[-1,0,0],"apen",[.95,-.3,.2])}}),
  say:t=>t<2.6?"Går du ned, klemmer drakten":t<7?"Innventilen på brystet: korte trykk slipper gass inn":t<8.5?"På vei opp utvider gassen seg":t<12.5?"Løft venstre arm, så går gassen ut av utventilen":"Ta armen ned når nok er ute",
  emit({cast,state:s}){
    if(s.dump<.5)return [];
    return [{id:"dump",p:partAt(cast.divers[0].T,cast.divers[0],"Utventil").add(new (cast.divers[0].T.Vector3)(.02,.03,0)),rate:60,size:.012,spread:.02,life:2.4}];
  },
  props(T,kit){
    const b=builder(T,kit.patch),gas=createGlow(T),ring=createRings(T,1,.06);b.group.add(gas.mesh,ring.group);
    gas.mesh.material.fragmentShader=gas.mesh.material.fragmentShader.replace(".42+rim*.55",".08+rim*.6");
    return {group:b.group,
      update({cast,state:s,camera,clock}){
        const d=cast.divers[0];
        gas.mesh.position.copy(d.from("Bryst",0,-.05,.36));gas.mesh.quaternion.copy(d.quat("Bryst"));
        const k=.25+s.air*.75;gas.mesh.scale.set(.155*k,.1*k,.25*k);gas.mesh.visible=s.air>.2;
        gas.mesh.material.depthTest=false;
        ring.set([partAt(T,d,s.dump||clock>7?"Utventil":"Innventil")],clock<13?1:0,camera,clock);
      },
      dispose(){gas.dispose();ring.dispose();b.dispose()},
    };
  },
});

const hoodScene=act({seconds:12,still:2,
  base:base({on:on("face"),az:35,el:6,d:.95,},{pitch:30}),
  keys:[[3,{az:95,el:8}],[6,{az:165,el:30,d:1.1}],[9,{az:265,el:10}],[12,{az:395,el:6,d:.95}]],
  look:({ahead})=>ahead,
  say:()=>"Hetta dekker hode og hals. Maskeskjørtet ligger mot huden, ikke oppå kanten",
});

const gloveScene=act({seconds:12,still:5,
  base:base({on:on({handR:.5,handL:.5}),az:0,el:-18,d:1.05,shut:0},{pitch:24}),
  keys:[[1,{handR:h("a"),handL:h("a")}],[2.5,{handR:h("b"),handL:h("b")}],[3.5,{handR:h("a"),handL:h("a")}],[4.5,{handR:h("b"),handL:h("b")}],
    [6,{handR:h("a"),handL:h("a"),az:40,el:20}],[8,{az:-35,el:30}],[10,{az:0,el:-18}],[12,{}]],
  hands:kit=>{
    const side=x=>({a:grip(kit,[x*.14,-.23,.93],[0,.1,1],[0,0,-1],"apen",[x*.9,-.6,-.2]),b:grip(kit,[x*.12,-.23,.93],[0,.1,1],[0,0,-1],"grep",[x*.9,-.6,-.2])});
    return {R:side(-1),L:side(1)};
  },
  say:t=>t<6?"Du må kunne gripe og trykke med hanskene på":"Tørrhansker låses i en ring på mansjetten",
  props(T,kit){
    const b=builder(T,kit.patch);
    const rings=["V","H"].map(()=>b.mesh(new T.TorusGeometry(.043,.011,12,40),b.mat(AMBER,{rough:.35,emissive:"#5a3000"})));
    const z=new T.Vector3(0,0,1);
    return {group:b.group,
      update({cast,state:s,clock}){
        const d=cast.divers[0];
        ["V","H"].forEach((side,i)=>{
          const wrist=d.at(`Hand${side}`),way=wrist.clone().sub(d.at(`Underarm${side}`)).normalize();
          rings[i].position.copy(wrist).addScaledVector(way,-.035);rings[i].quaternion.setFromUnitVectors(z,way);
          rings[i].visible=clock>5.5&&clock<10.5;
        });
      },
      dispose(){b.dispose()},
    };
  },
});

const bootScene=act({seconds:11,still:6,
  base:base({on:on("legs"),az:70,el:14,d:1.5},{pitch:4}),
  keys:[[3,{az:115,el:20}],[6,{az:150,el:8}],[9,{az:100,el:24}],[11,{az:70,el:14}]],
  say:t=>t<3.5?"Skoen tåler underlaget og holder varmen":"Finnen settes utenpå, med stroppen bak hælen",
  props(T,kit){
    const d=kit.cast.divers[0],fins=Object.entries(d.meshes).filter(([name])=>/^Finne|^Fin/.test(name)).flatMap(([,list])=>list);
    const lights=createLights(T,d,{boots:["Stovler"]}),ring=createRings(T,2,.075),group=new T.Group();group.add(ring.group);
    return {group,
      update({clock,camera}){
        const shown=clock>3.5&&clock<10.4;
        fins.forEach(m=>m.visible=shown);
        lights.set({boots:shown?0:.2},clock);
        ring.set(["V","H"].map(s=>d.from(`Fot${s}`,(s==="V"?1:-1)*.15,.3,-.5)),shown&&clock<8?1:0,camera,clock);
      },
      dispose(){ring.dispose()},
    };
  },
});

// ---- Buoyancy and weights ----
const wingScene=act({seconds:14,still:5,
  base:base({on:on("mid"),az:128,el:34,d:2.6,full:.1,fill:0,vent:0,},{pitch:14}),
  keys:[[1.5,{}],[2.5,{handL:h("a")}],[3,{fill:1}],[5.5,{full:1,aPos:[0,.14,0]}],[6,{fill:0}],[8,{}],[9,{handL:h("b"),aPitch:40,az:105,el:20}],[9.5,{vent:1}],[12,{full:.1,aPos:[0,0,0]}],[12.5,{vent:0}],[14,{handL:h("rest"),aPitch:14,az:128,el:34}]],
  hands:kit=>({L:{a:grip(kit,[.14,-.19,.34],[-.2,.1,1],[-1,.2,0],"grep",[.95,-.5,-.2]),b:grip(kit,[.2,.02,1.0],[0,.6,.8],[-1,0,0],"grep",[.95,-.3,.1])}}),
  say:t=>t<2.5?"Vingen ligger bak ryggen, rundt flasken":t<8?"Korte trykk på inflatoren: vingen fylles og du får oppdrift":t<9?"Vent litt, det tar tid før du merker det":t<12.5?"Løft slangen høyest, så går lufta ut":"Nøytral igjen",
  emit({cast,state:s}){
    if(s.vent<.5)return [];
    return [{id:"wing",p:cast.divers[0].at("HandV").add(new (cast.divers[0].T.Vector3)(0,.06,0)),rate:50,size:.012,spread:.02,life:2.4}];
  },
  props(T,kit){
    const d=kit.cast.divers[0],lights=createLights(T,d,{wing:["Vinge"]}),inflator=createInflator(T,kit);
    return {group:inflator.group,
      update({state:s,clock}){
        for(const mesh of d.meshes.Vinge||[]){mesh.scale.set(.93+s.full*.22,.86+s.full*.36,1)}
        lights.set({wing:.06+s.fill*.16},clock);
        inflator.set(s,d,s.handL.a+s.handL.b);
      },
      dispose(){inflator.dispose()},
    };
  },
});
/** The corrugated hose over the left shoulder with its inflator, following the left hand when it lifts it. */
function createInflator(T,kit){
  const b=builder(T,kit.patch),dark=b.mat("#14181c",{rough:.5});
  for(const [name,list] of Object.entries(kit.cast.divers[0].meshes))if(/^Inflator/.test(name))for(const m of list)m.visible=false;
  const pipe=b.cord({radius:.021,color:"#14181c",points:48,sides:10,material:dark}),ribs=[...Array(16)].map(()=>b.mesh(new T.TorusGeometry(.022,.004,8,20),dark));
  const head=b.sub(),body=b.box(.046,.05,.11,b.mat("#2a343c"),[0,0,0],head);
  const button=b.mesh(new T.CylinderGeometry(.014,.014,.02,20),b.mat("#e8503a"),[0,.034,.018],head);
  b.mesh(new T.CylinderGeometry(.011,.011,.02,20),b.mat("#d7e2e8"),[0,.033,-.025],head);
  b.mesh(new T.CylinderGeometry(.019,.014,.035,20).rotateX(Math.PI/2),dark,[0,0,.07],head);
  const supply=b.cord({radius:.008,color:"#14181c",points:36});
  const z=new T.Vector3(0,0,1);
  return {group:b.group,button,head,
    set(s,d,held){
      const rest=d.from("Bryst",.13,-.19,.35),palm=d.at("Feste handflate V");
      const at=rest.clone().lerp(palm,Math.min(1,held*1.1));
      const top=d.from("Bryst",.11,.13,.56),curve=new T.CatmullRomCurve3([top,d.from("Bryst",.14,.06,.67),d.from("Bryst",.18,-.1,.6),at],false,"centripetal");
      pipe.update(curve.getPoints(10));
      ribs.forEach((r,i)=>{const u=(i+1)/19;r.position.copy(curve.getPoint(u));r.quaternion.setFromUnitVectors(z,curve.getTangent(u))});
      const way=curve.getTangent(1).normalize();
      head.position.copy(at).addScaledVector(way,.04);head.quaternion.setFromUnitVectors(z,way);
      button.position.y=s.fill>.5?.028:.036;
      head.updateMatrixWorld(true);
      const inlet=head.localToWorld(new T.Vector3(0,-.03,-.03));
      supply.update([d.at("Feste slange V"),d.from("Bryst",.15,.14,.62),d.from("Bryst",.23,-.06,.5),inlet.clone().lerp(d.from("Bryst",.2,-.18,.3),.4),inlet]);
    },
    dispose(){b.dispose()},
  };
}
const inflatorScene=act({seconds:12,still:4,
  base:base({on:on("handL"),az:74,el:2,d:1.05,fill:0,vent:0,full:.2},{pitch:24}),
  keys:[[.8,{handL:h("a")}],[2,{}],[2.5,{fill:1}],[5,{}],[5.5,{fill:0}],[7,{handL:h("b"),on:on({handL:.6,face:.4}),d:1.5,aPitch:45}],[8,{vent:1}],[10,{vent:0}],[12,{handL:h("a"),aPitch:24,on:on("handL"),d:1.05}]],
  hands:kit=>({L:{a:grip(kit,[.17,-.22,.45],[-.2,.1,1],[-1,.2,0],"grep",[.95,-.5,-.2]),b:grip(kit,[.2,.0,1.02],[0,.6,.8],[-1,0,0],"grep",[.95,-.3,.1])}}),
  say:t=>t<2.3?"Lavtrykksslangen gir gass til inflatoren":t<5.5?"Fylleknappen: korte trykk":t<7?"Knappen skal sprette tilbake hver gang":"Tømmeknappen: hold enden høyest",
  emit({cast,state:s}){
    if(s.vent<.5)return [];
    return [{id:"inf",p:cast.divers[0].at("HandV").add(new (cast.divers[0].T.Vector3)(0,.07,.02)),rate:45,size:.011,spread:.015,life:2}];
  },
  props(T,kit){
    const inflator=createInflator(T,kit),ring=createRings(T,1,.04);inflator.group.add(ring.group);
    return {group:inflator.group,
      update({cast,state:s,camera,clock}){
        inflator.set(s,cast.divers[0],s.handL.a+s.handL.b);
        ring.set([inflator.button.getWorldPosition(new T.Vector3())],clock>1&&clock<5.5?1:0,camera,clock);
      },
      dispose(){inflator.dispose();ring.dispose()},
    };
  },
});

const harnessScene=act({seconds:14,still:3,
  base:base({on:on({chest:.6,mid:.4}),az:10,el:-42,d:1.9},{pitch:30}),
  keys:[[4,{az:55,el:-28}],[7,{az:105,el:-4,d:2.3}],[10,{az:-50,el:-25,d:2}],[14,{az:10,el:-42,d:1.9}]],
  say:()=>"Skulderstropper, magebelte og skrittstropp holder platen tett inntil ryggen",
  props(T,kit){
    const lights=createLights(T,kit.cast.divers[0],{web:["Stropper","Spenner"]});
    return {group:new T.Group(),update({clock}){lights.set({web:.6},clock)}};
  },
});

const clipScene=act({seconds:11,still:5,
  base:base({on:on("own"),az:-18,el:-20,d:.9,open:0,far:1},{pitch:28}),
  keys:[[.8,{handR:h("a")}],[2.6,{handR:h("b")}],[3.2,{open:1}],[4,{far:0}],[4.6,{open:0}],[5.6,{handR:h("c"),az:-38}],[7,{}],[7.8,{handR:h("b")}],[8.3,{open:1}],[9.3,{far:1,handR:h("a")}],[9.8,{open:0}],[11,{handR:h("a"),az:-18}]],
  hands:kit=>({R:{a:grip(kit,[-.17,-.27,.72],[.6,.1,-.5],[0,1,0],"grep",[-.9,-.6,-.2]),b:grip(kit,[-.15,-.2,.55],[.8,.2,-.2],[0,1,0],"grep",[-.9,-.7,-.1]),
    c:grip(kit,[-.22,-.27,.64],[.5,0,-.4],[0,1,0],"apen",[-.9,-.6,-.2])}}),
  say:t=>t<2.6?"Dobbeltkroken holdes med tommelen på stempelet":t<5?"Trekk stempelet ned, hekt på ringen og slipp":t<7.5?"Utstyret henger fast, og hånda er fri":"Samme grep for å løsne",
  props(T,kit){
    const b=builder(T,kit.patch),steel=b.mat("#dfe8ec",{metal:.85,rough:.25,light:.2});
    const ring=b.sub();b.mesh(new T.TorusGeometry(.036,.0055,12,36,Math.PI),steel,[0,0,0],ring);
    b.mesh(new T.CylinderGeometry(.0055,.0055,.072,12).rotateZ(Math.PI/2),steel,[0,0,0],ring);
    b.box(.062,.032,.012,b.mat("#2b3b45"),[0,-.006,0],ring,.004);
    const snap=b.sub();
    b.mesh(new T.TorusGeometry(.021,.0058,12,36,Math.PI*1.55).rotateZ(Math.PI*.72),steel,[0,.036,0],snap);
    b.mesh(new T.CylinderGeometry(.0085,.0085,.05,16),steel,[0,-.008,0],snap);
    b.mesh(new T.TorusGeometry(.012,.004,10,24),steel,[0,-.046,0],snap);
    const bolt=b.mesh(new T.CylinderGeometry(.0042,.0042,.036,10),steel,[.019,.022,0],snap);
    const knob=b.mesh(new T.SphereGeometry(.0075,12,8),b.mat(AMBER),[.019,.006,0],snap);
    const cord=b.cord({radius:.004,color:AMBER,points:16}),torch=b.mesh(new T.CylinderGeometry(.018,.018,.11,20),b.mat("#26323a",{metal:.5}));
    const place=d=>d.from("Bryst",-.12,-.165,.5);
    return {group:b.group,
      target:pose=>place(pose.divers[0]).add(new T.Vector3(0,-.03,.03)),
      update({cast,state:s,camera}){
        const d=cast.divers[0],at=place(d),up=new T.Vector3(0,1,0);
        ring.position.copy(at);ring.quaternion.copy(camera.quaternion);
        const held=d.at("Feste handflate H").add(new T.Vector3(0,.03,0));
        // Hooked on, the snap hangs in the ring; before that it is in the hand.
        const hooked=at.clone().add(new T.Vector3(0,-.028,.004));
        snap.position.copy(hooked).lerp(held,s.far);snap.quaternion.copy(camera.quaternion);
        bolt.position.y=.022-s.open*.016;knob.position.y=.006-s.open*.016;
        const foot=snap.localToWorld(new T.Vector3(0,-.058,0));snap.updateMatrixWorld(true);
        torch.position.copy(foot).add(new T.Vector3(0,-.075,0));
        cord.update([foot,foot.clone().add(new T.Vector3(0,-.012,0)),torch.position.clone().add(new T.Vector3(0,.055,0))]);
      },
      dispose(){b.dispose()},
    };
  },
});

const weightScene=act({seconds:13,still:6.6,
  base:base({on:on("hip"),az:52,el:-14,d:1.8,drop:0,lift:0},{pitch:30}),
  keys:[[3,{}],[4.4,{handR:h("a"),az:-40,el:-12}],[5.2,{}],[6.2,{handR:h("b"),drop:.3}],[8,{drop:1,lift:1}],[9.5,{handR:h("rest"),aPos:[0,.22,0]}],[11,{az:52,el:-14}],[12,{}],[13,{aPos:[0,0,0],lift:0}]],
  hands:kit=>({R:{a:grip(kit,[-.23,-.07,.12],[0,-.3,-1],[1,0,0],"grep",[-1,-.2,.1]),b:grip(kit,[-.36,-.2,.2],[0,-.5,-1],[1,0,0],"grep",[-1,0,.2])}}),
  say:t=>t<3.5?"Blyet sitter i lommer ved hofta og kan slippes":t<6.2?"Grip håndtaket og trekk ut og bort":t<11?"Uten blyet blir du lettere og flyter opp":"Alle må vite hvordan blyet ditt løses ut",
  props(T,kit){
    const d=kit.cast.divers[0],b=builder(T,kit.patch),lights=createLights(T,d,{lead:["Vektlommer","Vekthandtak"]}),ring=createRings(T,2,.075);
    b.group.add(ring.group);
    const pouch=b.sub(),lead=b.mat("#8d99a3",{metal:.6,rough:.45});
    b.box(.05,.11,.13,b.mat("#2b3b45"),[0,0,0],pouch,.02);
    for(const z of [-.035,.035])b.box(.044,.07,.055,lead,[0,.04,z],pouch,.015);
    b.box(.022,.02,.075,b.mat(AMBER,{emissive:"#4a2800"}),[0,.066,0],pouch,.008);
    return {group:b.group,
      update({cast,state:s,clock,camera}){
        lights.set({lead:s.drop<.05?.7:0},clock);
        const out=s.drop>.05;
        pouch.visible=out;
        if(out){
          const palm=d.at("Feste handflate H"),free=Math.max(0,(s.drop-.3)/.7);
          pouch.position.copy(palm).add(new T.Vector3(0,-.06-free*free*1.25,0));
          pouch.quaternion.copy(d.quat("Hofte"));pouch.rotateZ(free*1.4);
        }
        ring.set([d.from("Hofte",.22,-.05,.08),d.from("Hofte",-.22,-.05,.08)],clock<3.5?1:0,camera,clock);
      },
      dispose(){ring.dispose();b.dispose()},
    };
  },
});

// ---- Gas ----
const regScene=act({seconds:13,still:6.5,
  base:base({on:on({face:.6,chest:.4}),az:30,el:-6,d:1.6},{pitch:22}),
  keys:[[2,{}],[3.2,{handR:h("a")}],[4.4,{aMain:at("out"),handR:h("a")}],[5.6,{aMain:at("hang"),handR:h("rest"),aBack:at("reserve")}],
    [6.6,{handR:h("b")}],[8,{aBack:at("mouth"),handR:h("b"),az:45}],[9.5,{}],[10.5,{aBack:at("reserve"),aMain:at("hang"),handR:h("a")}],[12,{aMain:at("mouth"),handR:h("a")}],[13,{handR:h("rest"),az:30}]],
  hands:kit=>{
    const mouth=kit.d.at("Feste munn"),low=kit.d.at("Feste reserve");
    const at=(p,x,y,z)=>p.clone().add(kit.dir(x,y,z));
    return {R:{a:{p:at(mouth,-.06,-.07,.04),fingers:kit.dir(1,.3,.1),palm:kit.dir(0,1,-.2),shape:"grep"},
      b:{p:at(low,-.06,-.07,.02),fingers:kit.dir(1,.3,.1),palm:kit.dir(0,1,-.2),shape:"grep"}}};
  },
  say:t=>t<4?"Førstetrinnet på kranen, hovedventilen i munnen":t<9.5?"Reserven henger rett under haken og er klar":"Sjekk før hvert dykk at begge gir gass",
});

const knifeScene=act({seconds:12,still:5.2,
  base:base({on:on({chest:.6,face:.4}),az:44,el:-4,d:1.85,cut:0,line:1},{pitch:20}),
  keys:[[2,{}],[3.2,{handR:h("a"),on:on("mid")}],[4.6,{handR:h("b"),on:on({chest:.6,face:.4})}],[5.2,{}],[6,{handR:h("c"),cut:.3}],[8,{cut:1}],[9.5,{handR:h("a")}],[11,{handR:h("rest"),line:0}],[11.5,{cut:0}],[12,{line:1}]],
  hands:kit=>({R:{a:grip(kit,[-.17,-.17,.14],[0,-.3,-1],[1,0,0],"grep",[-1,-.4,0]),
    b:grip(kit,[-.09,-.33,.86],[.7,.1,.7],[0,.3,-1],"grep",[-.9,-.6,-.2]),c:grip(kit,[.05,-.27,.9],[.8,.2,.5],[0,.3,-1],"grep",[-.9,-.6,-.2])}}),
  say:t=>t<2?"En snøreline har hektet seg fast foran deg":t<4.6?"Kniven sitter der begge hender når den":t<8?"Stram lina og skjær bort fra deg selv":"Fri. Sett kniven tilbake i slira",
  props(T,kit){
    const b=builder(T,kit.patch),halves=[0,1].map(()=>b.cord({radius:.0045,color:"#f4f7f8",points:24}));
    const tool=b.sub(),orange=b.mat(AMBER,{rough:.4,emissive:"#3a1f00"}),steel=b.mat("#e3ebee",{metal:.85,rough:.2,light:.2});
    b.box(.026,.02,.085,orange,[0,0,0],tool,.008);
    b.mesh(new T.TorusGeometry(.022,.006,10,28,Math.PI*1.45).rotateY(Math.PI/2),orange,[0,0,.062],tool);
    b.box(.006,.022,.022,steel,[0,0,.052],tool,.002);
    const sheath=b.box(.04,.035,.075,b.mat("#14181c"),[0,0,0]);
    return {group:b.group,
      update({cast,state:s}){
        const d=cast.divers[0],V=(x,y,z)=>d.from("Bryst",x,y,z);
        const meet=V(0,-.26,.93),left=V(.75,-.5,1.25),right=V(-.75,-.05,.75),gap=s.cut>.25?(s.cut-.25)/.75:0,drop=new T.Vector3(0,-.55*gap*gap,0);
        halves.forEach((line,i)=>{
          const end=i?right:left,near=meet.clone().add(drop).add(new T.Vector3((i?-1:1)*gap*.14,0,0));
          line.mesh.visible=s.line>.5;
          line.update([end,end.clone().lerp(near,.5).add(new T.Vector3(0,-.02-gap*.1,0)),near]);
        });
        const palm=d.at("Feste handflate H"),held=s.handR.a+s.handR.b+s.handR.c;
        const home=V(-.17,-.17,.14);
        sheath.position.copy(home);sheath.quaternion.copy(d.quat("Bryst"));
        tool.position.copy(home).lerp(palm,held>.92&&s.line>.5?1:0);
        if(held>.92&&s.line>.5)tool.lookAt(meet.clone().add(new T.Vector3(.02,0,.02)));else tool.quaternion.copy(d.quat("Bryst"));
      },
      dispose(){b.dispose()},
    };
  },
});

const notesScene=act({seconds:13,still:8.6,
  base:base({handL:h("a"),handR:h("a"),write:0,on:on({handL:.6,face:.4}),az:158,el:40,d:1.3,show:0},{pitch:20}),
  keys:[[1,{}],[2,{handR:h("b"),show:1}],[7,{write:1,handR:h("c")}],[8,{handR:h("a")}],[9.5,{az:112,el:14,d:1.9,on:on("chest"),handL:h("b")}],[11.5,{}],[13,{az:158,el:40,d:1.3,write:0,handL:h("a"),show:0,on:on({handL:.6,face:.4})}]],
  hands:kit=>({L:{a:grip(kit,[.11,-.25,.99],[-1,0,.2],[0,.8,-.3],"grep",[.9,-.6,-.2]),b:grip(kit,[.02,-.24,1.12],[-.8,0,.6],[0,-.7,.7],"grep",[.9,-.5,0])},
    R:{a:grip(kit,[-.17,-.23,.9],[.6,0,1],[0,.5,-.7],"grep"),b:grip(kit,[-.08,-.19,.99],[1,0,.5],[0,-.2,-1],"grep"),c:grip(kit,[-.02,-.19,.99],[1,0,.5],[0,-.2,-1],"grep")}}),
  look:({d})=>d.at("HandV").add(new (d.T.Vector3)(-.05,.03,0)),
  say:t=>t<8?"Skriv kort og stort det tegnene ikke får sagt":"Vis tavla til makkeren og vent på OK",
  props(T,kit){
    const b=builder(T,kit.patch),slate=b.sub(),pen=b.sub();
    b.box(.19,.13,.012,b.mat("#2b3b45"),[0,0,-.007],slate,.006);
    const canvas=document.createElement("canvas");canvas.width=540;canvas.height=360;
    const draw=canvas.getContext("2d"),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    b.mesh(new T.PlaneGeometry(.175,.117),b.flat("#ffffff",{map}),[0,0,.0005],slate);
    b.mesh(new T.CylinderGeometry(.006,.006,.1,10),b.mat(AMBER),[0,0,0],pen);
    const lines=["100 bar","Snu nå?"];
    let shown=-1;
    const paint=part=>{
      const n=Math.round(part*14);
      if(n===shown)return;
      shown=n;draw.fillStyle="#f2f4ee";draw.fillRect(0,0,540,360);
      words(draw,lines[0].slice(0,Math.min(7,n)),50,120,96,"#1f2a30","left",700);
      words(draw,lines[1].slice(0,Math.max(0,n-7)),50,250,96,"#1f2a30","left",700);
      map.needsUpdate=true;
    };
    return {group:b.group,
      update({cast,state:s,camera}){
        const d=cast.divers[0],palm=d.at("Feste handflate V");
        slate.position.copy(palm).add(new T.Vector3(-.09,.085,0));
        // Turned to whoever reads it: the writer first, then the buddy beside the camera.
        slate.lookAt(d.at("Feste nese").lerp(camera.position,s.handL.b>.5?1:.55));
        paint(s.write);
        const writing=s.handR.b+s.handR.c;
        pen.position.copy(d.at("Feste handflate H")).add(new T.Vector3(.03,.01,.01));pen.rotation.set(.5,0,-.9);pen.visible=writing>.3;
      },
      dispose(){map.dispose();b.dispose()},
    };
  },
});

// ---- At the surface ----
const WAVE=.66;
const nodScene=act({seconds:14,still:6.5,surface:WAVE,clear:.62,hoses:true,
  base:{...base({handR:h("a"),on:on("own"),az:28,el:10,d:3.6,flash:0},{pitch:84}),aMain:at("hang")},
  keys:[[4,{az:-6}],[5,{handL:h("a"),az:14,d:3,on:on("face")}],[8,{}],[9,{handL:h("b"),flash:1,d:3.6,on:on("own")}],[11,{az:44}],[13,{handL:h("rest"),flash:0}],[14,{az:28}]],
  hands:kit=>({R:{a:grip(kit,[-.26,-.22,.72],[.4,-1,0],[1,.2,0],"grep",[-1,-.2,.1])},
    L:{a:grip(kit,[.07,-.2,.82],[-1,.1,.3],[0,1,0],"grep",[.9,-.3,0]),b:grip(kit,[.25,-.12,1.12],[0,.1,1],[0,-1,0],"apen",[1,0,.3])}}),
  legs:(s,clock)=>legsFor(84,0).map((l,i)=>l.map((v,k)=>v+(k===4||k===5?Math.sin(clock*3+i*3)*.05:0))),
  say:(t,s)=>t<5?"Bøya holdes oppreist og syns langt":t<9?"Fløyte i korte støt når noen er innen hørevidde":"Vink og bruk lys eller speil mot båten",
  props(T,kit){
    const b=builder(T,kit.patch),smb=buoy(b,{height:1.15,radius:.085});
    const whistle=b.sub();b.box(.028,.022,.05,b.mat("#ffd23d",{emissive:"#4a3500"}),[0,0,0],whistle,.008);
    b.mesh(new T.SphereGeometry(.015,14,10),b.mat("#ffd23d",{emissive:"#4a3500"}),[0,.006,.026],whistle);
    const glow=glowSprite(T,"#ffffff",.45);b.group.add(glow);
    const lamp=b.mesh(new T.CylinderGeometry(.022,.026,.11,18),b.mat("#26323a"));
    const waves=[0,1,2].map(()=>b.mesh(new T.TorusGeometry(.1,.005,8,40),b.flat("#ffffff",{transparent:true,opacity:0,depthTest:false})));
    return {group:b.group,
      target:pose=>pose.divers[0].from("Bryst",-.1,0,.5).setY(1.05),
      update({cast,state:s,clock,camera}){
        const d=cast.divers[0],hand=d.at("Feste handflate H");
        smb.position.set(hand.x-.03,WAVE-.14+Math.sin(clock*1.6)*.025,hand.z+.02);smb.rotation.z=Math.sin(clock*1.3)*.05;
        const mouth=d.at("Feste munn");
        whistle.position.copy(mouth).add(new T.Vector3(0,-.012,.04));
        waves.forEach((w,i)=>{
          const u=(clock*.9+i/3)%1,on=s.handL.a>.9&&(clock%1.6)<1.1;
          w.position.copy(whistle.position);w.quaternion.copy(camera.quaternion);w.scale.setScalar(.6+u*3);w.material.opacity=on?(1-u)*.8:0;
        });
        const held=d.at("Feste handflate V"),on=s.flash>.5&&(clock*2)%1<.4;
        lamp.visible=s.flash>.5;lamp.position.copy(held).add(new T.Vector3(0,.05,0));
        glow.position.copy(held).add(new T.Vector3(0,.12,0));glow.visible=on;
      },
      dispose(){glow.material.map.dispose();glow.material.dispose();b.dispose()},
    };
  },
});

const flagScene=act({seconds:14,still:3,surface:1.25,clear:.4,
  base:base({on:on("own"),az:26,el:13,d:5.2},{pitch:4,y:-.2}),
  keys:[[5,{az:-18,el:16}],[9,{az:8,el:-8,d:4.6}],[14,{az:26,el:13,d:5.2}]],
  say:()=>"Hvitt og blått flagg betyr dykker nede: båter skal holde godt klar og gå sakte",
  props(T,kit){
    const b=builder(T,kit.patch),float=b.sub();
    const body=buoy(b,{height:.42,radius:.14,parent:float});body.position.y=-.2;
    flagA(b,{width:.62,height:.46,parent:float,at:[0,.55,0]});
    b.mesh(new T.CylinderGeometry(.008,.008,.5,8),b.mat("#d7e2e8",{metal:.6}),[-.006,.3,0],float);
    const line=b.cord({radius:.006,color:"#f4f7f8",points:30});
    return {group:b.group,
      target:()=>new T.Vector3(.15,.85,0),
      update({cast,clock}){
        float.position.set(.5,1.25+Math.sin(clock*1.5)*.03,.1);float.rotation.set(0,Math.sin(clock*.6)*.25,Math.sin(clock*1.2)*.05);
        const hand=cast.divers[0].at("Feste handflate V");
        line.update([hand,hand.clone().lerp(float.position,.5).add(new T.Vector3(.12,0,0)),float.position.clone().add(new T.Vector3(0,-.2,0))]);
      },
      dispose(){b.dispose()},
    };
  },
});

// ---- Does the drysuit fit? Checks on land ----
/** A leg for a diver tipped `pitch` degrees head up; directions are [forward, up] in the world. */
function standing(pitch,side,thigh,shank){
  const p=pitch*Math.PI/180,to=([f,u])=>{const n=Math.hypot(f,u);return [0,(-f*Math.sin(p)+u*Math.cos(p))/n,(f*Math.cos(p)+u*Math.sin(p))/n]};
  const hip=[side*.08,0,-.03],knee=hip.map((v,i)=>v+to(thigh)[i]*.43),ankle=knee.map((v,i)=>v+to(shank)[i]*.42);
  knee[0]+=side*.05;ankle[0]+=side*.05;
  return [...knee,...ankle,...to([1,0]),...to([0,-1]),0];
}
const DIVING=/^(Finne|Fin|Maske|Maskeskjort|Maskespenner|Maskeglass|Vinge|Ryggplate|Flaske|Flaskeband|Forstetrinn|Inflator|Inflatorknapp|Inflatorslange|Computer|Computerskjerm|Computerreim|Stropper|Spenner|Vektlommer|Vekthandtak)([ _]?[VH])?$|^Finne/;
const MASKS=/^(Maske|Maskeskjort|Maskespenner|Maskeglass)$|^Finne/;
/** Stands, moves into the pose, holds it and comes back. `pose` is what differs from standing. */
function fit({pose,arms,say,az,el=4,d=4.1,y=-.12,hide=DIVING,props}){
  const rest={...base({on:on("own"),az,el,d,squat:0},{pitch:90}),handR:h("a"),handL:h("a")};
  return act({land:true,hoses:false,calm:true,hide,seconds:9,still:4,
    base:rest,keys:[[1,{}],[3,{handR:h("b"),handL:h("b"),...pose}],[6,{}],[8,{handR:h("a"),handL:h("a"),aPitch:90,aPos:[0,0,0],squat:0,az}],[9,{}]],
    legs:s=>[1,-1].map(side=>standing(s.aPitch,side,[.95*s.squat,-1+.72*s.squat],[-.45*s.squat,-1+.1*s.squat])),
    hands:kit=>{
      const side=x=>{
        const out={a:grip(kit,[x*.3,-.03,-.06],[0,0,-1],[-x,0,0],"apen",[x,-.2,-.2])};
        out.b=arms?.(kit,x)||out.a;
        return out;
      };
      return {R:side(-1),L:side(1)};
    },
    look:({d:diver,V})=>diver.at("Feste nese").add(V(0,.5,1.5)),
    say,
    props(T,kit){
      const b=builder(T,kit.patch);
      b.mesh(new T.CircleGeometry(.75,56).rotateX(-Math.PI/2),b.flat("#0b2f43",{transparent:true,opacity:.75}),[0,-.945,0]);
      b.mesh(new T.RingGeometry(.73,.75,56).rotateX(-Math.PI/2),b.flat("#6f93a6"),[0,-.943,0]);
      const more=props?.(T,kit,b);
      return {group:b.group,target:()=>new T.Vector3(0,y,0),update:c=>more?.(c),dispose(){b.dispose()}};
    },
  });
}
const draktHuk=fit({pose:{aPitch:66,aPos:[0,-.34,-.2],squat:1},az:58,y:-.28,d:3.8,
  arms:(kit,x)=>grip(kit,[x*.16,-.55,.42],[0,-1,0],[0,0,-1],"flat",[x,-.2,-.6]),
  say:()=>"Sett deg på huk: drakten skal ikke stramme i skritt, knær eller rygg"});
const draktArmer=fit({pose:{},az:18,y:.02,d:4.4,
  arms:(kit,x)=>grip(kit,[x*.19,-.04,1.2],[0,0,1],[-x,0,0],"apen",[x,0,.2]),
  say:()=>"Armene rett opp: mansjettene blir på plass, og drakten drar ikke i skrittet"});
const draktKryss=fit({pose:{},az:8,
  arms:(kit,x)=>grip(kit,[-x*.13,x<0?-.25:-.3,x<0?.45:.4],[-x,0,.45],[0,1,0],"flat",[x,-.8,-.4]),
  say:()=>"Kryss armene og klem om deg selv: det skal gå uten at ryggen strammer"});
const draktBoy=fit({pose:{aPitch:12,aPos:[0,-.05,-.16]},az:82,y:-.32,d:3.6,
  arms:(kit,x)=>{
    const foot=kit.d.at(x>0?"FotV":"FotH");
    return {p:foot.add(kit.V(x*.03,.14,.14)),fingers:kit.V(0,-1,0),palm:kit.V(0,0,-1),shape:"apen",elbow:kit.V(x,0,0)};
  },
  say:()=>"Bøy deg mot føttene: du skal nå finnestroppene med underullen på"});
const draktVentil=fit({pose:{az:148},az:122,el:12,d:3,y:.14,hide:MASKS,
  arms:(kit,x)=>x<0?grip(kit,[-.1,.27,.7],[.6,0,.8],[0,-.6,-.2],"grep",[-1,-.25,.45]):null,
  say:()=>"Nå kranen bak hodet: du må få tak i rattet med drakten på",
  props(T,kit,b){
    const d=kit.cast.divers[0],knob=b.mesh(new T.CylinderGeometry(.035,.035,.04,24).rotateZ(Math.PI/2),b.mat("#14181c"));
    const ring=createRings(T,1,.075);b.group.add(ring.group);
    return ({camera,clock})=>{
      knob.position.copy(d.from("Bryst",-.06,.29,.71));knob.quaternion.copy(d.quat("Bryst"));
      ring.set([knob.position],1,camera,clock);
    };
  }});

// ---- The existing drills, run short ----
const ramp=(t,a,b)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k)};
const SMB_SAY=["Stans, bli nøytral og se at det er fritt over deg","Rull ut bøya og hold nederst, ved åpningen","Litt luft fra reserven under åpningen er nok","Sett reserven på plass og slipp bøya","Lufta utvider seg på vei opp. Du blir nede","Bøya står i overflata, og båten ser hvor du er"];
const drill=(id,more)=>({drill:id,crew:[0],...more});

/** By the id of the equipment; drakt-* are the fit checks of the drysuit. */
export const SCENES={
  smb:drill("smb",{still:11.5,line:{pace:.75,hold:.7},say:(t,s,step)=>SMB_SAY[step],
    // Closer than the drill, so diver and buoy fill the picture; it follows the buoy up through the surface and comes down again.
    shot({pose,state,t,V,seconds}){
      const d=pose.divers[0],e=pose.extra,climb=ramp(state.lift,.2,1.8),top=e.surfaced,home=ramp(t,seconds-1.8,seconds-.2);
      const near=d.from("Bryst",0,-.1,.6).add(V(0,.36,.05));
      const at=near.clone().lerp(e.buoy,climb*(1-home));
      at.lerp(near,home);
      const up=top*(1-home);
      // The depth marks of the drill would read wrong this close.
      state.marks=0;
      return {at,az:-72-up*8,el:6+up*(state.tilt>-20?10:-20),d:2.7+climb*(1-home)*.05+up*-.1};
    }}),
  spole:drill("smb",{still:5,line:{pace:.9,hold:.8,from:3,only:2},
    shot:({pose,V})=>({at:pose.extra.spool.clone().add(V(0,.03,0)),az:-58,el:14,d:.95}),
    say:(t,s,step)=>step===3?"Hold i spolen, aldri i snora":"Spolen snurrer og gir ut line mens bøya stiger"}),
  maske:drill("maske",{still:6,line:{pace:.8,hold:.5},glass:.04,say:(t,s)=>s.water<.02&&s.blow<.1?"Masken gir luft foran øynene, så du ser skarpt":"Kommer det vann inn, blåser du ut gjennom nesa"}),
  kompass:drill("kompass",{still:3.5,line:{pace:.6,hold:.4},
    // Close to the diver: how the compass is held matters here, not the whole course.
    shot:({pose,V})=>({at:pose.divers[0].from("Bryst",0,-.1,.55),az:-62,el:24,d:2.9}),say:()=>"Hold kompasset vannrett rett frem, og la kroppen peke samme vei"}),
  finner:drill("frosk",{still:3,line:{pace:.8,hold:.3},say:()=>"Froskespark: finnene skyver bakover uten å virvle opp bunnen"}),
  hovedlykt:lyktScene,reservelykt:reserveScene,hodelykt:headScene,videolykt:videoScene,posisjonslys:markerScene,
  nodsignal:nodScene,flagg:flagScene,snorkel:snorkelScene,computer:computerScene,manometer:gaugeScene,
  torrdrakt:suitScene,hette:hoodScene,hansker:gloveScene,sko:bootScene,
  vestsystem:wingScene,harness:harnessScene,dring:clipScene,inflatorslange:inflatorScene,bly:weightScene,
  regulator:regScene,kniv:knifeScene,wetnotes:notesScene,
  "drakt-huk":draktHuk,"drakt-arme-opp":draktArmer,"drakt-kryss":draktKryss,"drakt-boy":draktBoy,"drakt-ventil":draktVentil,
  ...STILLEBEN,
};
