import test from "node:test";
import assert from "node:assert/strict";
import {publicCodeSiblingFiles} from "../src/viewers/ntnu-public-code.js";

test("a new script knows the files beside it from the course page",()=>{
 const base="https://tormt.folk.ntnu.no/semestre/5/marin-teknikk-4-propulsjon/filer/%C3%98vingH2/";
 const resource={source:"ntnu",remoteArchive:true,name:"Oppgave1b.py",url:base+"Oppgave1b.py",
   courseFiles:[base+"Oppgave1b.py",base+"data/m%C3%A5ling.csv","https://tormt.folk.ntnu.no/semestre/5/x/filer/a.csv","https://evil.example/a.py"]};
 assert.deepEqual(publicCodeSiblingFiles(resource,{siteOrigin:"https://tormt.github.io"}),["Oppgave1b.py","data/måling.csv"]);
 assert.equal(publicCodeSiblingFiles(resource,{siteOrigin:"http://localhost"}),null);
});
