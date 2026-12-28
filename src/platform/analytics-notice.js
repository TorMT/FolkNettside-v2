import {analyticsConfigured,analyticsConsentChoice,setAnalyticsConsent} from "./analytics.js?v=4765c12418da706e530dab12d03c74bd8ec75cae";

/**
 * Compact opt-in choice. No Google Analytics network request occurs before opt-in.
 * The site works normally if the visitor declines analytics.
 */
export function mountAnalyticsNotice(doc=globalThis.document){
  if(!doc||!analyticsConfigured()||analyticsConsentChoice()!=="unset")
    return ()=>{};
  const notice=doc.createElement("aside");
  notice.className="analytics-consent-notice";
  notice.setAttribute("aria-label","Valgfri statistikk");
  notice.setAttribute("role","region");
  const message=doc.createElement("p");
  message.textContent="Statistikk er valgfritt. "+
    "Full statistikk bruker informasjonskapsler fra Google Analytics. "+
    "Begrenset statistikk sender målesignaler til Google uten informasjonskapsler (kan ta med opplysninger om nettverk og enhet). "+
    "Du kan også si nei til all statistikk. "+
    "Ingenting sendes til Google Analytics før du velger.";
  const actions=doc.createElement("div");
  actions.className="analytics-consent-actions";
  const limited=doc.createElement("button");
  limited.className="btn";limited.type="button";limited.textContent="Begrenset, uten kapsler";
  const accept=doc.createElement("button");
  accept.className="btn primary";accept.type="button";accept.textContent="Full statistikk";
  const reject=doc.createElement("button");
  reject.className="btn";reject.type="button";reject.textContent="Ingen statistikk";
  const preferences=doc.createElement("a");
  preferences.href="#/settings/privacy";
  preferences.textContent="Personvern";
  function choose(value){setAnalyticsConsent(value);notice.remove()}
  limited.addEventListener("click",()=>choose("limited"));
  accept.addEventListener("click",()=>choose("granted"));
  reject.addEventListener("click",()=>choose("denied"));
  actions.append(limited,accept,reject,preferences);
  notice.append(message,actions);
  doc.body.append(notice);
  const changed=()=>{if(analyticsConsentChoice()!=="unset")notice.remove()};
  globalThis.window?.addEventListener("folk:analytics-consent",changed);
  return ()=>{
    notice.remove();
    globalThis.window?.removeEventListener("folk:analytics-consent",changed);
  };
}
