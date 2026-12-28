import {localVideoProgress} from "../../video/progress-store.js?v=2de50623495ccb059754474b55a24fd868197ddf";
import {previewContentURL} from "../utils.js?v=2de50623495ccb059754474b55a24fd868197ddf";

export async function render(container,resource){
  const wrap=document.createElement("div");
  wrap.className="video-shell";
  const video=document.createElement("video");
  video.className="video-view";
  video.controls=true;
  video.preload="metadata";
  video.playsInline=true;
  video.src=previewContentURL(resource);
  const resume=document.createElement("div");
  resume.className="video-resume muted";
  wrap.append(video,resume);
  container.replaceChildren(wrap);

  let saved=localVideoProgress.read(resource);
  let lastWrite=0;

  const duration=await new Promise(resolve=>{
    let settled=false;
    const finish=value=>{
      if(settled)return;
      settled=true;
      clearTimeout(timeout);
      resolve(value);
    };
    const onMetadata=()=>{
      if(saved.position>0&&saved.position<video.duration-2){
        video.currentTime=Math.min(saved.position,Math.max(0,video.duration-1));
        resume.textContent=`Fortsetter fra ${formatTime(video.currentTime)}`;
      }else if(saved.watched){
        resume.textContent="Sett";
      }
      finish(Number.isFinite(video.duration)?video.duration:null);
    };
    const timeout=setTimeout(()=>finish(null),2500);
    if(video.readyState>=1)onMetadata();
    else{
      video.addEventListener("loadedmetadata",onMetadata,{once:true});
      video.addEventListener("error",()=>finish(null),{once:true});
    }
  });

  video.addEventListener("timeupdate",()=>{
    const now=performance.now();
    if(now-lastWrite<1500)return;
    lastWrite=now;
    const watched=Number.isFinite(video.duration)&&video.duration>0&&video.currentTime/video.duration>=0.9;
    localVideoProgress.write(resource,{
      position:video.currentTime,
      duration:video.duration,
      watched:watched||Boolean(saved.watched),
      updatedAt:Date.now()
    });
  });
  video.addEventListener("ended",()=>{
    localVideoProgress.write(resource,{position:0,duration:video.duration,watched:true,updatedAt:Date.now()});
    resume.textContent="Sett";
  });

  return {
    info:duration?`Video · ${formatTime(duration)} · fremdriften lagres i nettleseren`:"Video · fremdriften lagres i nettleseren",
    actions:{
      resetProgress(){
        localVideoProgress.clear(resource);
        saved={};
        try{video.currentTime=0}catch{}
        resume.textContent="Fremdriften er nullstilt";
      }
    }
  };
}

function formatTime(seconds){
  const total=Math.max(0,Math.round(seconds||0)),m=Math.floor(total/60),s=total%60;
  return `${m}:${String(s).padStart(2,"0")}`;
}
