// The parts every page is made of, so that all pages open and answer the same way.
const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const ROUTE=/^\/[a-z0-9/_-]*$/i;

/** The way back: always a link to the page above in the menu. `attributes` is trusted markup, such as "data-photo-back". */
export function crumbHTML({route,label},attributes=""){
  if(!ROUTE.test(route||""))throw new Error("Ugyldig rute i stien: "+route);
  return `<nav class="crumbs" aria-label="Tilbake"><a href="#${esc(route)}"${attributes?" "+attributes:""}>${esc(label)}</a></nav>`;
}

/**
 * The top of a page: the way back, the heading, one sentence and, when there is something to do at once, its buttons.
 * `title` and `lead` are text; `actions` is trusted markup.
 */
export function pageHead({crumb=null,crumbAttributes="",title,lead="",actions=""}){
  return `<header class="page-head">${crumb?crumbHTML(crumb,crumbAttributes):""}<h1>${esc(title)}</h1>${lead?`<p>${esc(lead)}</p>`:""}${
    actions?`<div class="page-head-actions">${actions}</div>`:""}</header>`;
}

/**
 * One calm message where the content would have been. kind: "empty", "error" or "loading".
 * `action` is {label, attributes}: a button the page listens to itself, such as {label:"Prøv igjen",attributes:"data-retry"}.
 */
export function stateMessage({kind="empty",title="",text="",action=null}){
  const role=kind==="error"?' role="alert"':kind==="loading"?' role="status"':"";
  return `<div class="state state-${esc(kind)}"${role}>${title?`<strong>${esc(title)}</strong>`:""}${text?`<p>${esc(text)}</p>`:""}${
    action?`<button type="button" class="btn" ${action.attributes||""}>${esc(action.label)}</button>`:""}</div>`;
}
