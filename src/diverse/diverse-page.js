import {hubHTML} from "../shell/hub-page.js?v=44845c488c66c92812d605f91a08ed24782c46cd";

/** The Diverse page. A module in DIVERSE_MODULES must be in one of the groups. */
export const DIVERSE_GROUPS=[
  {name:"Ute",items:[
    {id:"dykking",title:"Dykking",text:"Kart, utstyr, teknikk og øving til eksamen på ett sted.",route:"/dykking"},
    {id:"diving",title:"Dykkekart",text:"Dykkesteder med dybde, vind og arter, og egen dykkelogg.",route:"/diverse/diving"},
    {id:"bilder",title:"Bilder",text:"Album fra turer, jakt og dykking.",route:"/diverse/bilder"}]},
  {name:"Mat og gård",items:[
    {id:"brewing",title:"Brygging",text:"Hydrometer, oppskrifter og logger.",route:"/diverse/brewing"},
    {id:"matpris",title:"Matprissøk",text:"Sammenlign priser og lag handleliste.",route:"/diverse/matpris"},
    {id:"sandalen",title:"Sandalen Gård",text:"Verktøy og lenker for gården.",route:"/diverse/sandalen"}]},
  {name:"Studietid",items:[
    {id:"andrekok",title:"Andre koksider",text:"Folk-sider ved NTNU med øvinger og notater.",route:"/diverse/andrekok"},
    {id:"laos",title:"LAOS",text:"Øvinger og obligatoriske oppgaver.",route:"/diverse/laos"},
    {id:"njord",title:"Njord",text:"Filer og tegninger fra studentteamet.",href:"https://tormt.folk.ntnu.no/diverse/Njord/"}]},
  {name:"Hverdag og demoer",items:[
    {id:"medisin",title:"MedisinTimer",text:"Timere og historikk, lagret hos deg.",route:"/diverse/medisin"},
    {id:"leseravnen",title:"LeseRavnen",text:"Demo av en app for leseglede.",href:"https://tormt.github.io/LeseRavnen/"},
    {id:"dykkecomputer",title:"Dykkecomputer",text:"Prøv simulatoren og se utregningene.",href:"./assets/demos/dykkecomputer/index.html"},
    {id:"dpv",title:"DPV",text:"Utregninger og budsjett for undervannsscooteren.",href:"./assets/demos/dpv/index.html"}]}
];
export function diversePageHTML({scene=null}={}){
  return hubHTML({title:"Diverse",note:"Sideprosjekter og ting jeg bruker selv.",groups:DIVERSE_GROUPS,scene,className:"diverse-page"});
}
