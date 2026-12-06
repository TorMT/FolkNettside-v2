// Load after interiors-v12.js. Layer-aware original renderer wrapper. Frame times are local only.
(() => {
  const assets=V12_CONTENT.assets;
  function prop(ctx,id,px,py,t){const a=assets.props[id];if(!a)return false;const i=Math.floor(Math.max(0,t||0)*1000/a.frameMs)%a.frames;return blit(ctx,a.file,i*a.frameWidth,0,a.frameWidth,a.frameHeight,px,py,TILE,TILE);}
  function base(ctx,theme,part,px,py){const file=assets.themes[theme]?.[part];return file&&blit(ctx,file,0,0,32,32,px,py,TILE,TILE);}
  const oldTile=drawTile;
  drawTile=function(ctx,ch,px,py,mx,my,t,ground){const m=DRAW_MAP,r=m?.v12;if(!r)return oldTile(ctx,ch,px,py,mx,my,t,ground);const p=r.pieces.get(`${mx},${my}`);
    // Existing field barriers, portals, water, bridges and terrain remain untouched.
    if(p&&(p.mode==='replace_k'||p.mode==='solid')){if(base(ctx,r.theme,'floor',px,py)){if(!p.dialogue&&!prop(ctx,p.asset,px,py,t))oldTile(ctx,ch,px,py,mx,my,t,ground);return;}}
    const part=ch==='#'?'wall':r.renderFloorChars.includes(ch)?'floor':null;
    if(!part||!base(ctx,r.theme,part,px,py))oldTile(ctx,ch,px,py,mx,my,t,ground);
    if(p&&!p.dialogue)prop(ctx,p.asset,px,py,t);
  };
  const oldObject=drawObject;
  drawObject=function(ctx,m,o,px,py,ms,t){const s=m.v12?.skins.get(`${o.x},${o.y}`),a=o.v12Asset||(s&&o.talk===s.expectedTalk?s.asset:null);if(a&&prop(ctx,a,px,py,t))return;return oldObject(ctx,m,o,px,py,ms,t);};
})();
