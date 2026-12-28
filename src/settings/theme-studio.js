import {pageHead} from "../shell/page-parts.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {
  THEME_ROLES,autoAssignTheme,kMeansPalette,normalizeTheme,
  themeContrastReport,themeCss,themeJSON,themeRegistrySnippet
} from "./theme-studio-core.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";

const ROLE_LABELS={
  primary:"Hovedfarge",
  navbar1:"Toppmeny, fra",
  navbar2:"Toppmeny, til",
  sidebar:"Sidemeny",
  background:"Bakgrunn"
};

function esc(value){
  return String(value??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
}

function roleControls(theme,palette){
  return THEME_ROLES.map(role=>{
    const selected=theme.colors[role];
    return '<div class="theme-role-row">'+
      '<label><span>'+ROLE_LABELS[role]+'</span><input type="color" data-theme-role="'+role+'" value="'+selected+'"></label>'+
      (palette.length?'<div class="theme-palette-mini">'+palette.map(color=>
        '<button type="button" data-theme-assign="'+role+'" data-theme-color="'+color+'" style="background:'+color+'" class="'+(color===selected?"selected":"")+'" aria-label="Bruk '+color+' som '+ROLE_LABELS[role].toLowerCase()+'" title="'+color+'"></button>'
      ).join("")+'</div>':"")+
    '</div>';
  }).join("");
}

function preview(theme){
  const report=themeContrastReport(theme);
  const c=report.colors;
  const issueText=report.adjustments.length
    ? '<p class="theme-contrast-note"><strong>Justert for lesbarhet:</strong> '+
      report.adjustments.map(esc).join(" ") +
      ' Fargene du valgte beholdes i feltene og i JSON; forhåndsvisningen og CSS-en bruker de justerte.</p>'
    : '<p class="theme-contrast-note">All tekst i forhåndsvisningen har en lesbar farge.</p>';
  return '<div class="theme-live-preview" aria-hidden="true">'+
    '<div class="theme-preview-navbar" style="color:'+c.navbarText+
      ';background:linear-gradient(135deg,'+c.navbar1+','+c.navbar2+')">'+
      '<strong>FolkNettside</strong><span>Prosjekter · Verktøy · Studier</span>'+
    '</div>'+
    '<div class="theme-preview-body">'+
      '<aside style="background:'+c.sidebar+';color:'+c.sidebarText+'"><strong>Sidemeny</strong><span>Oversikt</span><span>Filer</span><span>Verktøy</span></aside>'+
      '<div class="theme-preview-main" style="background:'+theme.colors.background+';color:'+c.mainText+'">'+
        '<h2 style="color:'+c.heading+'">Forhåndsvisning</h2>'+
        '<div class="theme-preview-card" style="border-left-color:'+theme.colors.primary+'"><strong>Et kort</strong><p>Slik ser fargene ut sammen.</p>'+
          '<span class="theme-preview-action" style="background:'+theme.colors.primary+
            ';color:'+c.actionText+'">Knapp</span></div>'+
      '</div>'+
    '</div>'+
  '</div>'+
  '<section class="theme-contrast-audit" aria-label="Kontrast i forhåndsvisningen">'+
    '<h2>Kontrast på tekst</h2>'+
    '<p>Beregnet etter WCAG. Hvert par av tekst og bakgrunn skal ha minst 4.5:1.</p>'+
    '<div class="theme-contrast-checks">'+report.checks.map(item=>
      '<div class="theme-contrast-check"><span>'+esc(item.label)+'</span><strong>'+
      item.ratio.toFixed(2)+':1 '+(item.ratio>=4.5?'OK':'FOR LAV')+'</strong></div>'
    ).join("")+'</div>'+issueText+
  '</section>';
}

export function themeStudioHTML(state={}){
  const mode=state.mode==="image"?"image":"manual";
  const theme=normalizeTheme({name:state.name||"custom-theme",colors:state.colors||{}});
  const palette=state.palette||[];

  return '<main class="section theme-studio-page" id="main" tabindex="-1">'+
    pageHead({crumb:{route:"/settings",label:"Innstillinger"},title:"Temaverksted",lead:"Velg farger, eller hent dem fra et bilde, og eksporter temaet."})+
    '<div class="theme-mode-tabs tabs">'+
      '<button type="button" data-theme-mode="manual" aria-pressed="'+(mode==="manual"? "true":"false")+'" class="'+(mode==="manual"?"active":"")+'">Velg farger</button>'+
      '<button type="button" data-theme-mode="image" aria-pressed="'+(mode==="image"?"true":"false")+'" class="'+(mode==="image"?"active":"")+'">Fra bilde</button>'+
    '</div>'+
    '<section class="theme-studio-layout">'+
      '<aside class="tool-inputs theme-studio-controls">'+
        '<label class="field"><span>Navn på temaet</span><input id="theme-studio-name" value="'+esc(theme.name)+'"></label>'+
        (mode==="image"?'<div class="theme-upload" id="theme-upload" role="button" tabindex="0">'+
          '<strong>Slipp et bilde her</strong><span>eller trykk for å velge JPG, PNG eller WebP</span>'+
          '<input id="theme-image-input" type="file" accept="image/*" hidden>'+
        '</div><button class="btn" id="theme-sample-image">Bruk et eksempelbilde</button>'+
        (state.imageSrc?'<img class="theme-image-preview" src="'+esc(state.imageSrc)+'" alt="Bildet fargene hentes fra">':"")+
        '<div class="theme-palette-grid">'+palette.map(color=>'<button type="button" data-theme-color-only="'+color+'" style="background:'+color+'" title="'+color+'"><span>'+color+'</span></button>').join("")+'</div>'+
        '<button class="btn" id="theme-auto-assign" '+(palette.length?"":"disabled")+'>Fordel fargene automatisk</button>':"")+
        '<div id="theme-role-controls">'+roleControls(theme,palette)+'</div>'+
        '<div class="crystal-toggle-grid">'+
          '<button class="btn" id="theme-reset">Nullstill</button>'+
          '<button class="btn primary" id="theme-copy-css">Kopier CSS</button>'+
          '<button class="btn" id="theme-copy-js">Kopier JS</button>'+
          '<button class="btn" id="theme-download-json">Last ned JSON</button>'+
        '</div>'+
      '<p class="theme-copy-status" id="theme-copy-status" role="status"></p>'+
      '</aside>'+
      '<section class="theme-studio-main">'+preview(theme)+
        '<div class="theme-output-grid">'+
          '<section><div class="title-row"><strong>CSS</strong><button class="tool-action" id="theme-copy-css-2">Kopier</button></div><pre id="theme-css-output"></pre></section>'+
          '<section><div class="title-row"><strong>JavaScript</strong><button class="tool-action" id="theme-copy-js-2">Kopier</button></div><pre id="theme-js-output"></pre></section>'+
        '</div>'+
      '</section>'+
    '</section>'+
  '</main>';
}

function pixelsFromImage(img){
  const canvas=document.createElement("canvas");
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  const max=260;
  const scale=Math.min(1,max/img.naturalWidth,max/img.naturalHeight);
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
  canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  const colors=[];
  for(let i=0;i<data.length;i+=16){
    const r=data[i],g=data[i+1],b=data[i+2],a=data[i+3];
    const nearBlack=r<18&&g<18&&b<18;
    const nearWhite=r>242&&g>242&&b>242;
    if(a>200&&!nearBlack&&!nearWhite)colors.push({r,g,b});
  }
  return colors;
}

export async function imageFileToPalette(file){
  if(!file?.type?.startsWith("image/"))throw new Error("Velg en bildefil.");
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();
    await new Promise((resolve,reject)=>{
      img.onload=resolve;
      img.onerror=()=>reject(new Error("Kunne ikke lese bildet."));
      img.src=url;
    });
    const palette=kMeansPalette(pixelsFromImage(img),5);
    const preview=await new Promise(resolve=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(String(reader.result||""));
      reader.readAsDataURL(file);
    });
    return {palette,imageSrc:preview};
  }finally{
    URL.revokeObjectURL(url);
  }
}

function downloadText(filename,text,type){
  const blob=new Blob([text],{type});
  const url=URL.createObjectURL(blob);
  const anchor=document.createElement("a");
  anchor.href=url;
  anchor.download=filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(url),0);
}

export function bindThemeStudio(root,state,onState){
  const readTheme=()=>{
    const colors={};
    for(const role of THEME_ROLES){
      colors[role]=root.querySelector('[data-theme-role="'+role+'"]')?.value||state.colors?.[role];
    }
    return normalizeTheme({
      name:root.querySelector("#theme-studio-name")?.value||state.name,
      colors
    });
  };

  const syncOutputs=()=>{
    const theme=readTheme();
    const css=themeCss(theme);
    const js=themeRegistrySnippet(theme);
    const cssTarget=root.querySelector("#theme-css-output");
    const jsTarget=root.querySelector("#theme-js-output");
    if(cssTarget)cssTarget.textContent=css;
    if(jsTarget)jsTarget.textContent=js;
    return {theme,css,js};
  };
  syncOutputs();

  root.querySelectorAll("[data-theme-mode]").forEach(button=>button.addEventListener("click",()=>{
    onState({...state,mode:button.dataset.themeMode},true);
  }));

  const updateAndRender=()=>{
    const {theme}=syncOutputs();
    onState({...state,name:theme.name,colors:theme.colors},true);
  };

  root.querySelector("#theme-studio-name")?.addEventListener("change",updateAndRender);
  root.querySelectorAll("[data-theme-role]").forEach(input=>input.addEventListener("input",updateAndRender));
  root.querySelectorAll("[data-theme-assign]").forEach(button=>button.addEventListener("click",()=>{
    const colors={...readTheme().colors,[button.dataset.themeAssign]:button.dataset.themeColor};
    onState({...state,name:readTheme().name,colors},true);
  }));

  root.querySelector("#theme-auto-assign")?.addEventListener("click",()=>{
    const colors=autoAssignTheme(state.palette||[]);
    onState({...state,name:readTheme().name,colors},true);
  });

  root.querySelector("#theme-reset")?.addEventListener("click",()=>{
    onState({mode:state.mode||"manual",name:"custom-theme",colors:{},palette:[],imageSrc:""},true);
  });

  const copy=async(kind)=>{
    const output=syncOutputs();
    const text=kind==="css"?output.css:output.js;
    const status=root.querySelector("#theme-copy-status");
    try{
      await navigator.clipboard.writeText(text);
      if(status)status.textContent=(kind==="css"?"CSS":"JavaScript")+" er kopiert.";
    }catch{
      if(status)status.textContent="Kunne ikke kopiere. Merk teksten og kopier den selv.";
    }
  };
  root.querySelector("#theme-copy-css")?.addEventListener("click",()=>copy("css"));
  root.querySelector("#theme-copy-css-2")?.addEventListener("click",()=>copy("css"));
  root.querySelector("#theme-copy-js")?.addEventListener("click",()=>copy("js"));
  root.querySelector("#theme-copy-js-2")?.addEventListener("click",()=>copy("js"));
  root.querySelector("#theme-download-json")?.addEventListener("click",()=>{
    const theme=readTheme();
    downloadText(theme.name+".json",themeJSON(theme),"application/json");
  });

  const input=root.querySelector("#theme-image-input");
  const upload=root.querySelector("#theme-upload");
  const useFile=async file=>{
    try{
      const image=await imageFileToPalette(file);
      const colors=autoAssignTheme(image.palette);
      onState({...state,...image,colors,name:readTheme().name,mode:"image"},true);
    }catch(error){
      upload?.setAttribute("data-error",String(error?.message||error));
    }
  };
  upload?.addEventListener("click",()=>input?.click());
  upload?.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();input?.click()}});
  upload?.addEventListener("dragover",event=>{event.preventDefault();upload.classList.add("dragover")});
  upload?.addEventListener("dragleave",()=>upload.classList.remove("dragover"));
  upload?.addEventListener("drop",event=>{
    event.preventDefault();
    upload.classList.remove("dragover");
    useFile(event.dataTransfer?.files?.[0]);
  });
  input?.addEventListener("change",()=>useFile(input.files?.[0]));
  root.querySelector("#theme-sample-image")?.addEventListener("click",async()=>{
    const canvas=document.createElement("canvas");
    canvas.width=240;
    canvas.height=160;
    const ctx=canvas.getContext("2d");
    const sampleColors=["#b3157a","#142c3b","#2f7fa4","#8f5a00","#dce7ec"];
    sampleColors.forEach((color,index)=>{
      ctx.fillStyle=color;
      ctx.fillRect(index*48,0,48,160);
    });
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
    if(!blob){
      upload?.setAttribute("data-error","Kunne ikke lage eksempelbildet.");
      return;
    }
    await useFile(new File([blob],"theme-sample.png",{type:"image/png"}));
  });
}
