/* Runs server/ntnu-v2-api/course-file.php against a temporary web root. Skipped where PHP is not installed. */
import test from "node:test";
import assert from "node:assert/strict";
import {spawn,spawnSync} from "node:child_process";
import {copyFileSync,mkdirSync,mkdtempSync,rmSync,symlinkSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {dirname,join} from "node:path";
import {createServer} from "node:net";

const hasPHP=spawnSync("php",["-r","exit(function_exists('curl_init')?0:1);"]).status===0;
const PAGES="https://tormt.github.io";
const freePort=()=>new Promise(resolve=>{
  const server=createServer().listen(0,"127.0.0.1",()=>{const {port}=server.address();server.close(()=>resolve(port))});
});

test("course-file.php serves listed public course files and nothing else",{skip:!hasPHP&&"PHP not installed"},async t=>{
  const root=mkdtempSync(join(tmpdir(),"course-file-")),web=join(root,"web"),files="semestre/5/fag/filer/";
  const write=(path,data="x=1\n")=>{mkdirSync(dirname(join(web,path)),{recursive:true});writeFileSync(join(web,path),data)};
  mkdirSync(join(web,"v2-api"),{recursive:true});mkdirSync(join(root,"tmp"));
  for(const name of ["_common.php","course-file.php"])
    copyFileSync(new URL("../server/ntnu-v2-api/"+name,import.meta.url),join(web,"v2-api",name));
  const listed=["ØvingH2/måling æøå.py","nfd/måling.py".normalize("NFD"),"d.npz","look/a.py",
    "pw/a.py","pw/sub/a.py","htp/a.py","sec/a.py","a.exe","a.php",".skjult.py","big.txt"];
  for(const name of listed)write(files+name);
  write(files+"big.txt","a".repeat(16_000_001));
  write(files+"unlisted.py");write(files+"catalog-only.py");write("secret.py");write("semestre/5/lukket/filer/a.py");
  write("semestre/4/fag/filer/a.py");
  symlinkSync(join(web,"secret.py"),join(web,files+"link.py"));
  write(files+"pw/.htaccess","AuthType Basic\nRequire valid-user\n");
  write(files+"htp/.htpasswd","u:x\n");
  write(files+"look/.htaccess","# bare utseende\nOptions +Indexes\n");
  write(files+"index.json",JSON.stringify({sec:{beskyttet:true}}));
  write("semestre/index.json",JSON.stringify({4:{beskyttet:true},5:{beskyttet:false}}));
  write("semestre/4/index.json",JSON.stringify({fag:{beskyttet:false,files:["filer/a.py"]}}));
  write("semestre/5/index.json",JSON.stringify({
    fag:{beskyttet:false,files:[...listed,"link.py"].map(name=>"filer/"+name.normalize("NFC"))},
    lukket:{beskyttet:true,files:["filer/a.py"]}}));
  write("catalog.json",JSON.stringify({semesters:[{courses:[{resources:[
    {path:"/"+files+"catalog-only.py"},{path:"/semestre/5/lukket/filer/a.py"}]}]}]}));

  const port=await freePort();
  const php=spawn("php",["-d","sys_temp_dir="+join(root,"tmp"),"-S","127.0.0.1:"+port,"-t",web],
    {env:{...process.env,V2_COURSE_CATALOG:join(web,"catalog.json")},stdio:"ignore"});
  t.after(()=>{php.kill();rmSync(root,{recursive:true,force:true})});
  const endpoint="http://127.0.0.1:"+port+"/v2-api/course-file.php";
  const get=(path,options)=>fetch(endpoint+"?path="+encodeURIComponent(path),options);
  const encoded=path=>"/"+path.split("/").map(encodeURIComponent).join("/");
  for(let i=0;;i++){
    try{await fetch(endpoint);break}catch(error){if(i>100)throw error;await new Promise(r=>setTimeout(r,50))}
  }

  for(const name of ["ØvingH2/måling æøå.py","nfd/måling.py","nfd/måling.py".normalize("NFD"),
      "look/a.py","catalog-only.py"]){
    const response=await get(encoded(files+name),{headers:{Origin:PAGES}});
    assert.equal(response.status,200,name);
    assert.equal(await response.text(),"x=1\n",name);
    assert.equal(response.headers.get("content-type"),"text/plain; charset=utf-8");
    assert.equal(response.headers.get("x-content-type-options"),"nosniff");
    assert.equal(response.headers.get("content-disposition"),"inline");
    assert.equal(response.headers.get("access-control-allow-origin"),PAGES);
  }
  assert.equal((await get("/"+files+"d.npz")).headers.get("content-type"),"application/octet-stream");

  for(const path of [files+"unlisted.py",files+"pw/a.py",files+"pw/sub/a.py",files+"htp/a.py",
      files+"sec/a.py",files+"a.exe",files+"a.php",files+".skjult.py",files+"link.py",
      files+"../../../../secret.py",files+"%2e%2e/%2e%2e/secret.py",files+"..%2f..%2fsecret.py",
      "secret.py","semestre/5/lukket/filer/a.py","semestre/4/fag/filer/a.py"])
    assert.equal((await get("/"+path)).status,404,path);
  assert.equal((await get("/"+files+"big.txt")).status,413);
  const ok="/"+files+"look/a.py";
  assert.equal((await get(ok,{method:"POST"})).status,405);
  assert.equal((await get(ok,{method:"OPTIONS",headers:{Origin:PAGES}})).status,204);
  assert.equal((await get(ok,{headers:{Origin:"https://evil.example"}})).headers.get("access-control-allow-origin"),null);
  const etag=(await get(ok)).headers.get("etag");
  assert.equal((await get(ok,{headers:{"If-None-Match":etag}})).status,304);
  rmSync(join(web,"semestre/5/index.json"));
  assert.equal((await get(ok)).status,404);
});
