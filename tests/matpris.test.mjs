import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {groupProductsByEan,matprisProxyUrl,matprisBackendAvailable,configuredMatprisEndpoint,normalizeProduct,unwrapProducts} from "../src/diverse/matpris-api.js";
import {matprisPageHTML} from "../src/diverse/matpris-page.js";

test("Matpris normalizes current API price shapes",()=>{
  const a=normalizeProduct({id:1,ean:"12345678",name:"A",current_price:19.9,current_unit_price:39.8,store:{name:"Meny",code:"MENY_NO"}});
  const b=normalizeProduct({id:2,ean:"12345678",name:"A",current_price:{price:17.5,store:{name:"Kiwi",code:"KIWI"}}});
  assert.equal(a.price,19.9);
  assert.equal(a.unitPrice,39.8);
  assert.equal(b.price,17.5);
  assert.equal(b.store.code,"KIWI");
});

test("Matpris groups equal EAN and sorts offers cheapest first",()=>{
  const products=unwrapProducts({data:[
    {id:1,ean:"7038010055737",name:"Pepsi Max",current_price:31.9,store:{name:"Bunnpris",code:"BUNNPRIS"}},
    {id:2,ean:"7038010055737",name:"Pepsi Max",current_price:29.9,store:{name:"Kiwi",code:"KIWI"}}
  ]});
  const groups=groupProductsByEan(products);
  assert.equal(groups.length,1);
  assert.equal(groups[0].storeCount,2);
  assert.equal(groups[0].cheapest.price,29.9);
  assert.equal(groups[0].offers[0].store.code,"KIWI");
});

test("Matpris client only targets the server proxy",()=>{
  const url=matprisProxyUrl("compare",{ean:"7038010055737"},"/includes/matpris/api.php");
  assert.equal(url,"/includes/matpris/api.php?action=compare&ean=7038010055737");
  const html=matprisPageHTML();
  assert.match(html,/id="matpris-search-form"/);
  assert.match(html,/data-go="\/diverse"/);
  assert.doesNotMatch(html,/kassal\.app\/api\/v1/);
});

test("Matpris server proxy reads the API key from the environment",()=>{
  const source=fs.readFileSync(new URL("../server/matpris.php",import.meta.url),"utf8");
  assert.match(source,/getenv\('KASSALAPP_API_KEY'\)/);
  assert.match(source,/Authorization: Bearer/);
  assert.doesNotMatch(source,/KASSALAPP_API_KEY\s*=\s*['"][^'"]+['"]/);
});

test("Matpris never probes V1 PHP implicitly, including NTNU V2 subdirectory staging",()=>{
  assert.equal(matprisBackendAvailable({hostname:"tormt.github.io"}),false);
  assert.equal(matprisBackendAvailable({hostname:"tormt.folk.ntnu.no"}),false);
  assert.equal(matprisBackendAvailable({hostname:"localhost"}),false);
  assert.equal(matprisBackendAvailable({endpoint:"./includes/matpris/api.php"}),true);
  assert.equal(configuredMatprisEndpoint({matpris:{enabled:false,endpoint:"./includes/matpris/api.php"}}),null);
  assert.equal(configuredMatprisEndpoint({matpris:{enabled:true,endpoint:"/includes/matpris/api.php"}}),null);
  assert.equal(configuredMatprisEndpoint({matpris:{enabled:true,endpoint:"https://evil.example/matpris"}}),null);
  assert.equal(configuredMatprisEndpoint({matpris:{enabled:true,endpoint:"./includes/matpris/api.php"}}),"./includes/matpris/api.php");
});

test("Matpris staged relative PHP URL stays inside V2 folder",()=>{
  const prior=globalThis.location;
  const priorDocument=globalThis.document;
  try{
    Object.defineProperty(globalThis,"location",{value:{origin:"https://tormt.folk.ntnu.no",
      href:"https://tormt.folk.ntnu.no/v2-staging/index.html#/diverse/matpris"},configurable:true});
    Object.defineProperty(globalThis,"document",{value:{baseURI:"https://tormt.folk.ntnu.no/v2-staging/index.html"},configurable:true});
    assert.equal(matprisProxyUrl("search",{q:"vann"},"./includes/matpris/api.php"),
      "/v2-staging/includes/matpris/api.php?action=search&q=vann");
  }finally{
    if(prior===undefined)delete globalThis.location;
    else Object.defineProperty(globalThis,"location",{value:prior,configurable:true});
    if(priorDocument===undefined)delete globalThis.document;
    else Object.defineProperty(globalThis,"document",{value:priorDocument,configurable:true});
  }
});
test("products without a price or shop come last and are not shown as free",async()=>{
  const {groupProductsByEan,normalizeProduct}=await import("../src/diverse/matpris-api.js");
  const products=[{ean:"1",name:"A uten",current_price:null},{ean:"2",name:"B null",current_price:{price:0}},
    {ean:"3",name:"C dyr",current_price:{price:30},store:{name:"Meny"}},{ean:"4",name:"D billig",current_price:{price:"12.50"},store:{name:"Kiwi"}}].map(normalizeProduct);
  assert.deepEqual(products.map(item=>item.price),[null,null,30,12.5]);
  assert.equal(products[0].store.name,"");
  const groups=groupProductsByEan(products);
  assert.deepEqual(groups.map(group=>group.name),["D billig","C dyr","A uten","B null"]);
  assert.equal(groups[2].storeCount,0);
  assert.deepEqual(groupProductsByEan(products,"name_asc").map(group=>group.name),["A uten","B null","C dyr","D billig"]);
});

test("the search words are removed from the address outside Matpris",async()=>{
  const {readFileSync}=await import("node:fs");
  const app=readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
  assert.match(app,/dropSearchWords\(currentPath\)/);
});

test("lowest price finds products with a price when the service lists those without one first",async()=>{
  const {searchMatpris}=await import("../src/diverse/matpris-api.js");
  const make=(count,price,tag)=>Array.from({length:count},(_,i)=>({id:tag+i,ean:tag+i,name:tag+i,current_price:price?price+i:null}));
  const answers=pages=>{const asked=[];return {asked,fetchImpl:async url=>{
    const query=new URL(url,"https://x.no").searchParams,key=query.get("sort")+query.get("page");asked.push(key);
    return {ok:true,status:200,text:async()=>JSON.stringify({data:pages[key]||[]})};
  }}};
  const common=answers({price_asc1:make(50,0,"a"),date_desc1:make(50,20,"b"),date_desc2:make(10,5,"c")});
  const milk=await searchMatpris("melk",{fetchImpl:common.fetchImpl,endpoint:"https://x.no/p.php"});
  assert.equal(milk.recentOnly,true);assert.equal(milk.products.length,60);assert.ok(milk.products.every(item=>item.price>0));
  const some=answers({price_asc1:[...make(40,0,"a"),...make(10,8,"b")],price_asc2:make(50,20,"c")});
  const pizza=await searchMatpris("pizza",{fetchImpl:some.fetchImpl,endpoint:"https://x.no/p.php"});
  assert.equal(pizza.recentOnly,false);assert.equal(pizza.products.length,60);assert.deepEqual(some.asked,["price_asc1","price_asc2"]);
  const named=answers({name_asc1:make(50,0,"a")});
  await searchMatpris("melk",{sort:"name_asc",fetchImpl:named.fetchImpl,endpoint:"https://x.no/p.php"});
  assert.deepEqual(named.asked,["name_asc1"]);
});
