// Finding a leak: the whole suit in 3D, outside and turned inside out.
const SUIT=["Drakt","Sømmer","Lås","Tenner","Glider","Innventil","Innventil knapp","Utventil","Utventil ring","Halsmansjett","Mansjett V","Mansjett H","Støvler"];
const BLOCKED=["Propp V","Propp H","Strikk V","Strikk H","Halsdemning"];
const AIR=[...BLOCKED,"Luftslange","Kobling"];
/* Places on the suit, given as on a person of full size; the model is written at a third. */
const S=(x,y,z=0)=>[x*.32,y*.32+.016,z*.32];
const box=(x0,y0,x1,y1)=>[S(x0,y0,-.1),S(x1,y1,.2)];
const WHOLE=box(-.54,-.96,.54,.7),TOP=box(-.56,-.28,.56,.72),CHEST=box(-.3,.0,.4,.62);
const tag=(part,text,pos,show)=>({part,text,pos,show});
const swollen=(...names)=>names.map(part=>({part,from:1,to:1}));
const PUFF=["Drakt","Sømmer","Lås","Tenner","Glider"];
const INSIDE=["Vrengt drakt","Sømteip","Halsmansjett","Mansjett V","Mansjett H","Støvler"];

export const MODEL="dykking-drakt-lekk";
export const STEPS=[
  {id:"f1",name:"Hvor ble du våt?",short:"Våte steder",have:[...SUIT,"Vått bryst","Vått overarm","Vått hals","Vått arm","Vått bein"],
    in:["bryst","overarm","hals","arm","bein"].map((name,i)=>({part:`Vått ${name}`,from:[0,0,0],at:[i*.14,i*.14+.2]})),hold:3.4,cam:{az:0,el:5,box:WHOLE},
    tag:[tag("Vått bryst","Innventil eller glidelås",S(.0,.33,.14)),tag("Vått overarm","Utventil",S(.33,.36,.12)),tag("Vått hals","Hals",S(-.05,.55,.09)),tag("Vått arm","Håndmansjett",S(-.45,.03,.06)),tag("Vått bein","Søm eller hull",S(.115,-.45,.09))],
    gjor:"Skriv ned hvor underdressen var våt: hals og skuldre, venstre overarm, underarmer, bryst og mage, lår eller føtter. Det gir deg stedet å begynne.",
    hvorfor:"Vann vandrer i underdressen. Det våte stedet trenger ikke være der hullet er.",sjekk:"Venstre overarm peker mot utventilen, brystet mot innventilen.",feil:"Lappe der du ble våt uten å ha funnet hullet.",kilde:"DANT",parts:"lekkasjetester"},
  {id:"f2",name:"Kondens eller lekkasje?",short:"Kondens",have:[...SUIT,"Dugg","Vått bein"],
    in:[{part:"Dugg",from:[0,0,0],at:[0,.4]},{part:"Vått bein",from:[0,0,0],at:[.55,.8]}],hold:3.4,cam:{az:4,el:5,box:WHOLE},
    tag:[tag("Dugg","Kondens: jevnt og lett fuktig",S(.0,.3,.14)),tag("Vått bein","Lekkasje: en våt flekk med kant",S(.115,-.45,.1))],
    gjor:"Kjenn på underdressen. Jevn, lett fukt over rygg og bryst etter et varmt dykk er oftest kondens. En avgrenset, gjennomvåt flekk tyder på lekkasje.",
    hvorfor:"Kroppens damp kondenserer på innsiden av drakta når vannet utenfor er kaldt.",sjekk:"Tørk drakta og underdressen helt, og se om flekken kommer tilbake på samme sted.",feil:"Lete i timevis etter et hull som er svette.",
    note:"Kjennetegnene er vanlig praksis. Kilden sier bare at kondens dannes på innsiden og at underdressen må kunne ta den opp.",kilde:"SANTIM DANT",parts:"lekkasjetester"},
  {id:"f3",name:"Se over før du blåser opp",short:"Se over",have:[...SUIT],glow:["Lås","Tenner","Innventil","Utventil","Halsmansjett","Mansjett V","Mansjett H"],cam:{az:-14,el:8,box:TOP},
    tag:[tag("Halsmansjett","Sprekker eller klissete gummi",S(0,.6,.06)),tag("Utventil","Løs ventil",S(.33,.36,.14)),tag("Glider","Lukket helt i enden",S(-.125,.08,.12))],
    gjor:"Se over mansjettene, kjenn at begge ventilene sitter fast, og se at glidelåsen går helt i enden.",hvorfor:"Mange lekkasjer synes uten prøve: en sprekk, en løs ventil eller en glider som ikke er dratt helt igjen.",
    sjekk:"Ventilene skal ikke kunne vris eller vugges for hånd.",feil:"Gå rett til lappesakene.",kilde:"DANT",parts:"lateksmansjett"},
  {id:"f4",name:"Tett mansjettene og halsen",short:"Tett åpningene",have:[...SUIT,...BLOCKED],
    in:[{part:"Propp V",from:[.06,-.11,0],at:[0,.35]},{part:"Propp H",from:[-.06,-.11,0],at:[0,.35]},{part:"Strikk V",from:[.06,-.11,0],at:[.35,.5]},{part:"Strikk H",from:[-.06,-.11,0],at:[.35,.5]},{part:"Halsdemning",from:[0,.12,0],at:[.5,.9]}],
    hold:4.6,cam:{az:0,el:6,box:TOP},tag:[tag("Propp H","Flaske eller boks i mansjetten",S(-.52,-.14,.03)),tag("Halsdemning","Bolle eller eske i halsen, teipet",S(0,.68,.06))],
    gjor:"Stikk en flaske, boks eller propp inn i hver håndmansjett og sett strikk eller teip rundt. Demm halsen med en bolle eller matboks i plast og teip mansjetten til den.",
    verktoy:["To flasker eller bokser","Bolle eller matboks","Elektrikerteip eller brede strikker"],hvorfor:"Alt må være tett unntatt feilen du leter etter.",
    sjekk:"Ingenting skarpt inne i mansjetten.",feil:"Stramme med hyssing som skjærer i lateksen. Tørrhansker som sitter på drakta, kan stå på i stedet for propp.",kilde:"DANT OSP",parts:"lekkasjetester"},
  {id:"f5",name:"Lukk og blås forsiktig opp",short:"Blås opp",have:[...SUIT,...AIR],morph:PUFF.map(part=>({part,at:[.25,1]})),spin:[{part:"Utventil ring",axis:[.55,.1,.83],turns:1,at:[0,.2]}],
    hold:4.6,cam:{az:-16,el:8,box:TOP},tag:[tag("Utventil","Utventilen lukket",S(.35,.37,.14)),tag("Kobling","Lavtrykksslange",S(-.1,.42,.24)),tag("Drakt","Fast, ikke stenhard",S(.1,-.05,.12))],
    gjor:"Lukk glidelåsen og utventilen. Koble lavtrykksslangen til innventilen og slipp inn luft i korte støt til drakta står ut.",
    verktoy:["Flaske med regulator og slange til innventilen"],hvorfor:"Litt overtrykk presser luft ut gjennom hullet.",sjekk:"Drakta holder formen. Når utventilen begynner å slippe ut, er det nok.",
    feil:"Blåse til sømmer og mansjetter står i spenn.",kilde:"DANT DUI",parts:"lekkasjetester"},
  {id:"f6",name:"Såpevann over sømmer og ventiler",short:"Såpevann",have:[...SUIT,...AIR,"Flaske","Dysehode","Dusj","Bobler soem","Bobler hull","Bobler ventil","Bobler mansjett","Bobler las"],morph:swollen(...PUFF),
    in:[{part:"Dusj",from:[-.05,0,.04],at:[0,.25]},...["soem","hull","ventil","mansjett","las"].map((name,i)=>({part:`Bobler ${name}`,from:[0,0,0],at:[.3+i*.12,.45+i*.12]}))],
    hold:4.6,cam:{az:-10,el:6,box:WHOLE},tag:[tag("Bobler soem","Søm",S(-.13,.2,.12)),tag("Bobler hull","Hull i stoffet",S(.115,-.45,.11)),tag("Bobler ventil","Under ventilen",S(.08,.41,.17)),tag("Bobler mansjett","Mansjett",S(-.48,-.05,.07)),tag("Bobler las","Glidelås",S(-.04,.24,.16))],
    gjor:"Spray eller dupp såpevann over sømmer, glidelås, ventiler, mansjetter, sokker og støvler. Gå en del av gangen og se etter bobler som vokser.",
    verktoy:["Sprayflaske eller svamp","Vann med litt oppvaskmiddel (DAN oppgir 1:100, DUI omtrent 1:10)"],hvorfor:"Boblene viser nøyaktig hvor luften går ut.",sjekk:"Se minst et halvt minutt på hvert sted. Små hull bobler sakte.",feil:"Dusje hele drakta på en gang og overse de små boblene.",kilde:"DANT DUI",parts:"lekkasjetester"},
  {id:"f7",name:"Merk, skyll og tørk",short:"Merk",have:[...SUIT,...AIR,"Bobler hull","Bobler soem","Ring hull","Ring soem","Tusj"],morph:swollen(...PUFF),out:[{part:"Bobler hull",to:[0,0,0],at:[.6,.9]},{part:"Bobler soem",to:[0,0,0],at:[.6,.9]}],
    in:[{part:"Ring soem",from:[0,0,0],at:[.15,.3]},{part:"Tusj",from:[.06,.02,.05],at:[0,.4]},{part:"Ring hull",from:[0,0,0],at:[.4,.55]}],hold:4,cam:{az:-12,el:4,box:box(-.4,-.75,.45,.35)},
    tag:[tag("Ring hull","Ring rundt hullet",S(.115,-.45,.12)),tag("Tusj","Fettstift eller tusj for tekstil",S(.55,-.34,.3))],
    gjor:"Tegn en ring rundt hvert sted med fettstift og noter det. Slipp ut luften, skyll bort såpen og la drakta tørke.",verktoy:["Fettstift eller tusj for tekstil"],
    hvorfor:"Boblene er borte når drakta er tørr, og små hull kan du ikke se.",sjekk:"Alle merker finnes igjen på innsiden.",feil:"Lime på en drakt som fortsatt er fuktig.",kilde:"DANT OSP",parts:"lekkasjetester"},
  {id:"f8",name:"Vreng og prøv fra innsiden",short:"Vrengt",have:[...INSIDE,"Propp V","Propp H","Strikk V","Strikk H","Halsslange","Ring hull","Ring soem","Bobler soem"],
    morph:swollen("Vrengt drakt","Sømteip"),in:[{part:"Bobler soem",from:[0,0,0],at:[.6,.9]}],hold:4,cam:{az:8,el:6,box:TOP},
    tag:[tag("Sømteip","Teipen over sømmene",S(.13,.33,.13)),tag("Halsslange","Luft inn gjennom halsen",S(-.16,.78,.06)),tag("Bobler soem","Bobler ved en søm",S(-.11,.2,.13))],
    gjor:"Vreng drakta. Tett håndmansjettene, bind halsen rundt slangen og blås opp. Spray såpevann på innsiden og merk der det bobler.",
    hvorfor:"På innsiden ser du sømmene og teipen direkte, og lommer og forsterkninger skjuler ingenting.",sjekk:"Merk rett på stedet som skal limes.",feil:"Glemme å lukke glidelåsen før du vrenger.",kilde:"DUI OSP DANT",parts:"tetningsteip"},
  {id:"f9",name:"Uten luft: fyll med vann",short:"Vannprøve",have:[...INSIDE,"Propp V","Propp H","Strikk V","Strikk H","Vått bein","Ring hull","Bøtte","Såpevann"],
    in:[{part:"Vått bein",from:[0,0,0],at:[.4,.9]},{part:"Ring hull",from:[0,0,0],at:[.8,1]}],hold:4,cam:{az:-6,el:8,box:WHOLE},
    tag:[tag("Vått bein","Vann siver ut her",S(.115,-.45,.11)),tag("Vrengt drakt","Fyll bare delvis",S(-.02,.08,.14))],
    gjor:"Vreng drakta, tett håndmansjettene og lukk glidelåsen. Heng eller legg den på et tørt underlag, fyll litt vann inn gjennom halsen og flytt det rundt. Se etter våte flekker på utsiden av det du har fylt.",
    verktoy:["Vannslange eller bøtte","Propper i mansjettene"],hvorfor:"Virker uten flaske. Vannet siver sakte ut gjennom feilen.",sjekk:"Tørk helt etterpå, gjerne et døgn.",feil:"Fylle drakta helt. Vekten sliter på sømmene.",kilde:"DUIW",parts:"lekkasjetester"},
  {id:"f10",name:"Hva slags feil er det?",short:"Sortér",have:[...SUIT,"Ring hull","Ring soem","Ring ventil","Ring mansjett","Ring las"],cam:{az:-10,el:6,box:WHOLE},
    tag:[tag("Ring hull","Hull: fanen Hull og sømmer",S(.115,-.45,.12)),tag("Ring soem","Søm: fanen Hull og sømmer",S(-.11,.2,.12)),tag("Ring ventil","Ventil: fanen Ventiler",S(.06,.40,.17)),tag("Ring mansjett","Mansjett: Hånd eller Hals",S(-.47,-.035,.07)),tag("Ring las","Glidelås: ofte verksted",S(-.04,.245,.16))],
    gjor:"Gå til fanen for det du fant. Bobler rundt ventilen kan bety at den er løs eller har skadet skive. Bobler i selve glidelåsen er som regel en verkstedjobb.",
    hvorfor:"Hver feil har sitt eget lim og sin egen framgangsmåte.",sjekk:"Er drakta innenfor garanti, spør forhandleren før du reparerer selv.",feil:"Bruke ett og samme lim på alt.",kilde:"DANT SANTIM",parts:"lekkasjetester"}
];
export const TOOLS=["Noe til å tette mansjetter og hals med","Flaske med regulator og slange, eller vann","Såpevann i sprayflaske eller bøtte","Fettstift eller tekstiltusj","Et sted der drakta kan tørke"];
