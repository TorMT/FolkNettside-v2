let promise;

export function getYouTubeAPI(){
  if(globalThis.YT?.Player)return Promise.resolve(globalThis.YT);

  if(!promise){
    promise=new Promise((resolve,reject)=>{
      const previous=globalThis.onYouTubeIframeAPIReady;
      globalThis.onYouTubeIframeAPIReady=()=>{
        try{previous?.()}catch{}
        if(globalThis.YT?.Player)resolve(globalThis.YT);
        else reject(new Error("YouTube-spilleren svarte ikke. Prøv igjen."));
      };

      const existing=document.querySelector('script[data-v2-youtube-api]');
      if(!existing){
        const script=document.createElement("script");
        script.src="https://www.youtube.com/iframe_api";
        script.async=true;
        script.dataset.v2YoutubeApi="";
        // Forget the failed attempt so that "Prøv igjen" can load the script again.
        script.onerror=()=>{
          script.remove();promise=undefined;
          reject(new Error("Kunne ikke laste YouTube-spilleren. Sjekk nettet og prøv igjen."));
        };
        document.head.append(script);
      }

      setTimeout(()=>{
        if(globalThis.YT?.Player)resolve(globalThis.YT);
      },0);
    });
  }
  return promise;
}
