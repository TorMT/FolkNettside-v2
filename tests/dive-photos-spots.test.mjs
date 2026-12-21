import test from "node:test";
import assert from "node:assert/strict";
import {divePhotoRequests,divePhotoSearchLinks,fetchDivePhotos,parseDivePhotos} from "../src/diverse/dive-photos.js";
import {addDiveSpot,DIVE_SPOTS_KEY,readDiveSpots,removeDiveSpot} from "../src/diverse/dive-own-spots.js";

const wreck={geometry:{type:"Point",coordinates:[6.53,58.22]},properties:{ID:"LC019",Navn:"Louis et Anne",Område:"Hidra / Flekkefjord",Kategori:"Vrak",Lat:58.22,Lon:6.53}};
const page=(id,extra={})=>({pageid:id,title:`File:Photo_${id}.jpg`,index:id,imageinfo:[{thumburl:`https://thumb.wikimedia.org/${id}.jpg`,descriptionurl:`https://commons.wikimedia.org/wiki/File:${id}.jpg`,mime:"image/jpeg",extmetadata:{Artist:{value:"<a href='x'>Kari</a>"},LicenseShortName:{value:"CC BY 4.0"}},...extra}]});
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))}};

test("Google links are encoded searches and only mapped sites get a map link",()=>{
  const [images,maps]=divePhotoSearchLinks(wreck);
  assert.match(images.url,/^https:\/\/www\.google\.com\/search\?udm=2&q=Louis%20et%20Anne/);
  assert.match(maps.url,/center=58\.22%2C6\.53/);
  assert.equal(divePhotoSearchLinks({geometry:null,properties:{Navn:"X & Y"}}).length,1);
});
test("photo metadata is stripped of markup and untrusted URLs are dropped",()=>{
  const photos=parseDivePhotos({query:{pages:{1:page(1),2:page(2,{thumburl:"javascript:alert(1)"}),3:page(3,{thumburl:"https://wikimedia.org.evil.test/a.jpg"}),4:page(4,{mime:"application/pdf"})}}});
  assert.deepEqual(photos.map(p=>p.id),["1"]);
  assert.equal(photos[0].author,"Kari");
});
test("wide radius is only used when nothing is close, and total failure is reported",async()=>{
  assert.equal(divePhotoRequests(wreck).length,3);
  const urls=[];
  const near=await fetchDivePhotos(wreck,async url=>{urls.push(url);return {ok:true,json:async()=>({query:{pages:{7:page(7)}}})}});
  assert.equal(near.length,1);
  await assert.rejects(fetchDivePhotos(wreck,async()=>{throw new Error("offline")}));
});
test("own spots are validated, saved locally and removable",()=>{
  const s=store();
  addDiveSpot(s,{name:" Dragøya sør ",lat:58.22,lon:6.51,depth:18.5},"a");
  assert.deepEqual(readDiveSpots(s),[{id:"a",name:"Dragøya sør",lat:58.22,lon:6.51,depth:18.5}]);
  assert.throws(()=>addDiveSpot(s,{name:"",lat:1,lon:1}));
  assert.throws(()=>addDiveSpot(s,{name:"x",lat:"north",lon:1}));
  removeDiveSpot(s,"a");
  assert.equal(readDiveSpots(s).length,0);
  s.setItem(DIVE_SPOTS_KEY,"{bad");
  assert.deepEqual(readDiveSpots(s),[]);
});
