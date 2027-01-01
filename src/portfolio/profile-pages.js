import {pageHead} from "../shell/page-parts.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
const GH="https://github.com/TorMT/FolkNettside-v2";
const FALLBACK_LINKEDIN="https://www.linkedin.com/in/tor-t%C3%B8nnessen-b9589a210";
const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
function safeURL(value){
 try{const u=new URL(String(value));return u.protocol==="https:"?u.href:""}catch{return ""}
}
function entries(items=[]){
 return `<div class="cv-entries">${items.map(item=>`<section class="cv-entry">
 <p class="cv-date">${esc(item.period)}</p>
 <div><h3>${esc(item.title)}</h3>
 ${item.organization?`<p class="cv-entry-org">${esc(item.organization)}</p>`:""}
 ${item.description?`<p>${esc(item.description)}</p>`:""}
 ${safeURL(item.url)?`<a class="cv-link" href="${esc(safeURL(item.url))}" target="_blank" rel="noopener noreferrer">Se prosjektet ↗</a>`:""}
 </div></section>`).join("")}</div>`;
}
const section=(title,items)=>items?.length?`<section class="cv-section"><h2>${title}</h2>${entries(items)}</section>`:"";
// Printed paper shows the address itself, with æøå instead of percent codes.
const readableURL=url=>{const short=url.replace("https://www.","");try{return decodeURI(short)}catch{return short}};
const linkedinURL=cv=>safeURL(cv.linkedin)||FALLBACK_LINKEDIN;
const phoneHref=phone=>esc(phone.replace(/[^+0-9]/g,""));
export function renderCV(cv){
 const mail=String(cv.email||"").trim(),phone=String(cv.phone||"").trim(),linkedin=esc(linkedinURL(cv));
 return `<main class="section cv-page" id="main" tabindex="-1">
 <header class="cv-header"><div><h1>${esc(cv.name)}</h1><p class="cv-tagline">${esc(cv.tagline)}</p></div>
 <address class="cv-contact">
 ${cv.location?`<span>${esc(cv.location)}</span>`:""}
 ${mail?`<a href="mailto:${esc(mail)}">${esc(mail)}</a>`:""}
 ${phone?`<a href="tel:${phoneHref(phone)}">${esc(phone)}</a>`:""}
 <a target="_blank" rel="noopener noreferrer" href="${linkedin}">LinkedIn<span class="cv-print-url">: ${readableURL(linkedin)}</span></a>
 </address></header>
 <div class="cv-actions"><button class="btn primary" type="button" data-cv-print>Skriv ut eller lagre som PDF</button><a class="btn" target="_blank" rel="noopener noreferrer" href="${GH}">Kildekoden på GitHub ↗</a></div>
 <article class="cv-main">
 <p class="cv-profile">${esc(cv.profile)}</p>
 ${section("Utdanning",cv.education)}
 ${section("Erfaring",cv.experience)}
 ${section("Prosjekter",cv.projects)}
 ${section("Nytt",cv.updates)}
 </article>
 <aside class="cv-side">
 <section class="cv-section"><h2>Ferdigheter</h2><ul class="cv-skills">${(cv.skills||[]).map(skill=>`<li>${esc(skill)}</li>`).join("")}</ul></section>
 ${section("Kurs og sertifikater",cv.certifications)}
 </aside></main>`;
}
export async function loadCV(fetcher=fetch){
 const response=await fetcher("./data/cv.json",{cache:"no-cache"});
 if(!response.ok)throw new Error("Kunne ikke hente CV-en (HTTP "+response.status+").");
 const cv=await response.json();
 if(cv?.schemaVersion!==1||typeof cv.name!=="string"||!Array.isArray(cv.experience)||!Array.isArray(cv.projects))throw new Error("CV-dataene har et ukjent format.");
 return cv;
}
const row=(label,value)=>value?`<div><dt>${label}</dt><dd>${value}</dd></div>`:"";
// A whole row is one link, so the employer view can drop it without leaving a label behind.
const contactLink=(label,value,href,external=true)=>`<a class="contact-row" href="${href}"${external?' target="_blank" rel="noopener noreferrer"':""}><span>${label}</span><strong>${value}</strong></a>`;
export function portfolioInfoPageHTML(page,cv={}){
 if(page==="cv")return renderCV(cv);
 const mail=esc(cv.email||"tormtonnessen@gmail.com"),name=esc(cv.name||"Tor Markus Tønnessen");
 if(page==="about"){
  const study=cv.education?.[0],now=cv.experience?.find(item=>/nå$|present$/i.test(item.period||""));
  return `<main class="section profile-page" id="main" tabindex="-1">${pageHead({title:cv.name||"Tor Markus Tønnessen",lead:"Student i marin teknikk ved NTNU"})}
 <div class="profile-columns"><div><p class="profile-text">${esc(cv.about||"Jeg studerer marin teknikk og liker å ta ideer fra de første beregningene til noe som virker.")}</p>
 <div class="hero-actions"><a class="btn primary" href="#/cv">Les CV-en</a><a class="btn" href="#/contact">Kontakt</a></div></div>
 <dl class="profile-facts">${row("Studium",study?`${esc(study.title)}, ${esc(study.organization)}, ${esc(study.period)}`:"")}${row("Nå",now?`${esc(now.title)} i ${esc(now.organization)}`:"")}${row("Sted",esc(cv.location))}</dl></div></main>`;
 }
 if(page==="contact")return `<main class="section profile-page" id="main" tabindex="-1">${pageHead({title:"Kontakt",lead:"Send meg en e-post, eller skriv til meg på LinkedIn."})}
 <div class="contact-list">${contactLink("E-post",mail,`mailto:${mail}`,false)}${contactLink("LinkedIn",`${name} ↗`,esc(linkedinURL(cv)))}${contactLink("Kildekode","FolkNettside på GitHub ↗",GH)}${contactLink("Feil på siden","Meld fra på GitHub ↗",`${GH}/issues`)}</div></main>`;
 return "";
}
