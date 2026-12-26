// Bubbles drawn over a 3D scene. They leave from the point that at() gives, in CSS pixels.
export function startBubbles(canvas,at,{breathing=false}={}){
  const context=canvas.getContext("2d");
  let list=[],frame=0;
  const draw=now=>{
    frame=requestAnimationFrame(draw);
    if(document.hidden)return;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    context.clearRect(0,0,width,height);
    // A calm breath: out for two seconds, then a pause.
    const from=(!breathing||now%5600<2000)&&at();
    if(from&&list.length<46&&Math.random()<.45)list.push({x:from[0],y:from[1],r:2+Math.random()*6,born:now,phase:Math.random()*6});
    list=list.filter(item=>now-item.born<3200&&item.y>-20);
    for(const item of list){
      const age=(now-item.born)/3200;
      item.y-=1.1+item.r*.16;
      const x=item.x+Math.sin(age*9+item.phase)*9,r=item.r*(1+age*.8);
      context.globalAlpha=Math.min(1,(1-age)*1.6)*.8;
      context.strokeStyle="#d9f4ff";context.lineWidth=1.3;context.beginPath();context.arc(x,item.y,r,0,7);context.stroke();
      context.fillStyle="#fff";context.beginPath();context.arc(x-r*.35,item.y-r*.35,r*.2,0,7);context.fill();
    }
  };
  frame=requestAnimationFrame(draw);
  return ()=>cancelAnimationFrame(frame);
}
