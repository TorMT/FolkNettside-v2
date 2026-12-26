export const MATPRIS_ENDPOINT="/includes/matpris/api.php";
/** Read-only Kassalapp proxy on the owner's NTNU web space (server/ntnu-v2-api/matpris.php); the key never reaches the browser. */
export const NTNU_MATPRIS_ENDPOINT="https://tormt.folk.ntnu.no/v2-api/matpris.php";
/** Default deny: even folk.ntnu.no previews must not fall through to V1 PHP. */
export function matprisBackendAvailable({endpoint}={}){
  return typeof endpoint==="string" &&
    (endpoint==="./includes/matpris/api.php" ||
     /^https:\/\/[a-z0-9.-]+(?:\:[0-9]+)?\/[^?#]+$/i.test(endpoint));
}

/** Accept only a reviewed, explicitly enabled public same-origin PHP route. */
export function configuredMatprisEndpoint(config){
  const item=config?.matpris;
  if(item?.enabled!==true)return null;
  const endpoint=item.endpoint;
  return endpoint==="./includes/matpris/api.php"||endpoint===NTNU_MATPRIS_ENDPOINT?endpoint:null;
}


// Number(null) and Number("") are 0, which is not the same as missing.
const finite=value=>{
  if(value===null||value===undefined||value===""||typeof value==="boolean")return null;
  const n=Number(value);
  return Number.isFinite(n)?n:null;
};
/** A price of 0 means the shop sent none. */
const positive=value=>value>0?value:null;

function priceValue(raw){
  if(raw&&typeof raw==="object")return positive(finite(raw.price??raw.amount??raw.value));
  return positive(finite(raw));
}

function storeFrom(raw){
  const nested=raw?.current_price&&typeof raw.current_price==="object"?raw.current_price.store:null;
  const store=raw?.store||nested||{};
  return {
    name:String(store.name||raw?.store_name||""),
    code:String(store.code||raw?.store_code||""),
    url:String(store.url||"")
  };
}

export function normalizeProduct(raw={}){
  const price=priceValue(raw.current_price??raw.price);
  const unitPrice=priceValue(raw.current_unit_price??raw.unit_price);
  return {
    id:raw.id??null,
    ean:String(raw.ean||"").trim(),
    name:String(raw.name||"Uten navn"),
    brand:String(raw.brand||""),
    vendor:String(raw.vendor||""),
    price,
    unitPrice,
    weight:finite(raw.weight),
    weightUnit:String(raw.weight_unit||""),
    store:storeFrom(raw),
    url:String(raw.url||""),
    updatedAt:String(raw.updated_at||raw.last_checked||""),
    priceHistory:Array.isArray(raw.price_history)?raw.price_history:[]
  };
}

export function unwrapProducts(payload){
  const data=payload?.data??payload;
  if(Array.isArray(data))return data.map(normalizeProduct);
  if(data&&typeof data==="object"){
    if(Array.isArray(data.products))return data.products.map(normalizeProduct);
    return [normalizeProduct(data)];
  }
  return [];
}

// Cheapest first, and everything without a price at the end.
const byPrice=(a,b)=>a===b?0:a===null?1:b===null?-1:a-b;

export function groupProductsByEan(products=[],sort="price_asc"){
  const groups=new Map();
  for(const itemRaw of products){
    const item=itemRaw?.name!==undefined&&itemRaw?.store!==undefined?itemRaw:normalizeProduct(itemRaw);
    const key=item.ean||`id:${item.id??item.name}`;
    if(!groups.has(key))groups.set(key,{key,ean:item.ean,name:item.name,brand:item.brand,vendor:item.vendor,offers:[]});
    groups.get(key).offers.push(item);
  }
  return [...groups.values()].map(group=>{
    group.offers.sort((a,b)=>byPrice(a.price,b.price));
    group.cheapest=group.offers.find(item=>item.price!==null)||group.offers[0]||null;
    group.storeCount=new Set(group.offers.map(item=>item.store.code||item.store.name).filter(Boolean)).size;
    group.updatedAt=group.offers.reduce((latest,item)=>item.updatedAt>latest?item.updatedAt:latest,"");
    return group;
  }).sort((a,b)=>sort==="name_asc"?a.name.localeCompare(b.name,"nb")
    :sort==="date_desc"?b.updatedAt.localeCompare(a.updatedAt)
    :byPrice(a.cheapest?.price??null,b.cheapest?.price??null));
}

export function matprisProxyUrl(action,params={},endpoint=MATPRIS_ENDPOINT){
  const base=String(endpoint).startsWith("./")
    ?(globalThis.document?.baseURI||globalThis.location?.href||"https://example.invalid/")
    :(globalThis.location?.origin||"https://example.invalid");
  const url=new URL(endpoint,base);
  url.searchParams.set("action",action);
  for(const [key,value] of Object.entries(params)){
    if(value!==undefined&&value!==null&&value!=="")url.searchParams.set(key,String(value));
  }
  if(/^https?:/i.test(endpoint))return url.toString();
  return url.pathname+url.search;
}

async function request(action,params,options={}){
  const fetchImpl=options.fetchImpl||globalThis.fetch;
  if(typeof fetchImpl!=="function")throw new Error("Fetch is unavailable");
  const response=await fetchImpl(matprisProxyUrl(action,params,options.endpoint||MATPRIS_ENDPOINT),{
    headers:{Accept:"application/json"},
    signal:options.signal
  });
  const text=await response.text();
  let payload=null;
  try{payload=JSON.parse(text)}catch{throw new Error("Matpris backend returned an invalid response")}
  if(!response.ok)throw new Error(payload?.error||`Matpris backend failed (${response.status})`);
  return payload;
}

export async function searchMatpris(query,options={}){
  const q=String(query||"").trim();
  if(q.length<2)throw new Error("Skriv minst to tegn");
  const load=async(sort,page)=>{
    const payload=await request("search",{q,page,size:options.size||50,sort},options);
    return {payload,products:unwrapProducts(payload)};
  };
  const sort=options.sort||"price_asc",first=await load(sort,options.page||1);
  if(sort!=="price_asc"||options.page)return first;
  // The price service lists every product without a price before the cheapest one. For a common
  // word that is hundreds of products, so the lowest prices are never on the first page.
  const priced=list=>list.filter(item=>item.price!==null);
  const full=first.products.length>=(options.size||50);
  if(!full||priced(first.products).length>=25)return first;
  const found=priced(first.products).length>0;
  const more=found?[await load("price_asc",2)]:await Promise.all([load("date_desc",1),load("date_desc",2)]);
  const products=priced([...first.products,...more.flatMap(answer=>answer.products)]);
  return products.length?{payload:first.payload,products,recentOnly:!found}:first;
}

export async function compareMatprisEan(ean,options={}){
  const code=String(ean||"").replace(/\D/g,"");
  if(code.length<8||code.length>14)throw new Error("Ugyldig EAN");
  const payload=await request("compare",{ean:code},options);
  return {payload,products:unwrapProducts(payload)};
}
