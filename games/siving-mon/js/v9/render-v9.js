// Load after maps-v9.js. Renderer additions; original assets and collision remain untouched.
const V9_RENDER=(()=>{
 const oldVisible=visible;visible=function(m,o){return o.v9Door?true:oldVisible(m,o);}; // doWarp shows locked text instead of silently hiding the door
 const oldObject=drawObject, animated=new Set(['crystal','control','server','sonar','gear','magma','buoy','flask','lamp','tree','ore']);
 drawObject=function(ctx,m,o,px,py,ms,t){
   if(o.v9Hint){if(!tileImg(ctx,'v9_notice',px,py))oldObject(ctx,m,{...o,type:'sign'},px,py,ms,t);return;}
   if(o.type==='thing'&&o.img?.startsWith('v9_')){
      const kind=o.img.slice(3);
      if(animated.has(kind)){const frame=Math.floor((t||0)*1000/160)%4;if(blit(ctx,'assets/v9/animations/'+kind+'.png',frame*32,0,32,32,px,py,TILE,TILE))return;}
      if(tileImg(ctx,o.img,px,py))return;
   }
   return oldObject(ctx,m,o,px,py,ms,t);
 };
 // Engine reads 16 px tiles at 2x; our 32 px tiles have native TILE dimensions. Theme-specific tile selection only on V9 maps.
 const oldTile=tileImg, by=Object.fromEntries(V9_CONTENT.areas.map(a=>[a.id,a]));
 tileImg=function(ctx,name,px,py){
   const a=typeof DRAW_MAP!=='undefined'&&DRAW_MAP&&by[DRAW_MAP.id];
   if(a&&['floor_wood','rock_floor','wall'].includes(name)){
      const file='assets/v9/tiles/'+a.theme+'_'+(name==='wall'?'wall':'floor')+'.png';
      if(blit(ctx,file,0,0,32,32,px,py,TILE,TILE))return true;
   }
   return oldTile(ctx,name,px,py);
 };
 return true;
})();
