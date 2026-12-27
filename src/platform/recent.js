// "Fortsett der du slapp": what was opened last and what the visitor has pinned. Kept in this browser only.
// Only ids are stored ("p:dpv", "t:/tools/python", "c:4/Strømming", "f:4/Strømming/filer/a.pdf"), never
// addresses or titles. An id can only be made from the site's own projects, tools and courses
// (src/shell/site-catalogue.js), so private pages never get here.
const KEY="folk.recent.v1",MAX_RECENT=12,MAX_PINS=12;
const ID=/^[pcft]:[^\u0000-\u001f]{1,300}$/;
const whole=value=>Number.isInteger(value)&&value>0&&value<100000;

function clean(data){
  const seen=new Set(),recent=[];
  for(const item of Array.isArray(data?.recent)?data.recent:[]){
    if(typeof item?.id!=="string"||!ID.test(item.id)||seen.has(item.id))continue;
    seen.add(item.id);
    recent.push({id:item.id,...(whole(item.page)?{page:item.page}:{}),...(whole(item.pages)?{pages:item.pages}:{})});
  }
  const pins=[...new Set((Array.isArray(data?.pins)?data.pins:[]).filter(id=>typeof id==="string"&&ID.test(id)))];
  return {off:data?.off===true,recent:recent.slice(0,MAX_RECENT),pins:pins.slice(0,MAX_PINS)};
}

export function createRecent(storage){
  const store=()=>storage===undefined?globalThis.localStorage:storage;
  let memory=clean(null);
  // Read every time, so that two open tabs do not overwrite each other.
  const read=()=>{
    try{const text=store().getItem(KEY);memory=clean(text?JSON.parse(text):null)}catch{/* Storage can be blocked: keep it for this visit. */}
    return memory;
  };
  const write=data=>{
    memory=clean(data);
    try{
      if(memory.off||memory.recent.length||memory.pins.length)store().setItem(KEY,JSON.stringify({v:1,...memory}));
      else store().removeItem(KEY);
    }catch{}
  };
  return {
    enabled:()=>!read().off,
    recent:()=>read().recent,
    pins:()=>read().pins,
    pageOf:id=>read().recent.find(item=>item.id===id),
    isPinned:id=>read().pins.includes(id),
    visit(id){
      const data=read();
      if(data.off||!ID.test(id))return;
      const old=data.recent.find(item=>item.id===id);
      write({...data,recent:[old||{id},...data.recent.filter(item=>item.id!==id)]});
    },
    setPage(id,page,pages){
      const data=read(),item=data.recent.find(entry=>entry.id===id);
      if(data.off||!item||(item.page===page&&item.pages===pages))return;
      Object.assign(item,{page,pages});write(data);
    },
    /** Returns true when the id is pinned afterwards. */
    togglePin(id){
      const data=read(),on=!data.pins.includes(id);
      write({...data,pins:on?[id,...data.pins]:data.pins.filter(item=>item!==id)});
      return on;
    },
    remove(id){
      const data=read();
      write({...data,recent:data.recent.filter(item=>item.id!==id),pins:data.pins.filter(item=>item!==id)});
    },
    clear(){write({off:read().off})},
    /** Off forgets the history. Pins are chosen by the visitor, so they stay. */
    setEnabled(on){const data=read();write({...data,off:!on,recent:on?data.recent:[]})}
  };
}
