// Readable Norwegian message for a failed NTNU preview. Only the HTTP status
// is read from the error; the message itself is never shown, so filenames,
// URLs or query tokens in it cannot reach the page.
export function remoteViewerErrorMessage(error){
  const detail=String(error?.message||error||"").slice(0,240);
  if(/\bHTTP (?:404|410)\b/.test(detail))
    return "Filen ble ikke funnet på NTNU. Katalogen kan være utdatert eller filen flyttet. Prøv originaladressen.";
  if(/\bHTTP (?:401|403)\b/.test(detail))
    return "NTNU krever tilgang til denne filen. Nettsiden omgår aldri adgangskontroll. Åpne originalen og logg inn hvis du har tilgang.";
  return "Forhåndsvisningen kan være blokkert av NTNUs regler for deling mellom nettsteder. Originalfilen kan åpnes direkte på NTNU.";
}

/** A calm explanation for a failed local preview. Technical text from a parser is kept, folded away. */
export function localViewerErrorHTML(error,escapeHTML){
  const detail=String(error?.message||error||"").slice(0,400);
  const technical=text=>`<p>${text}</p><details class="viewer-error-detail"><summary>Teknisk melding</summary><p>${escapeHTML(detail)}</p></details>`;
  if(/dynamically imported module|Failed to fetch|NetworkError|Load failed|importScripts|worker unavailable/i.test(detail))
    return technical("En del av viseren ble ikke lastet ned. Sjekk nettforbindelsen og prøv igjen.");
  if(error?.name==="SyntaxError")return technical("Filen er skadet og kan ikke leses.");
  if(/\b(the|is|must|exceeds|contains|invalid|missing|not|unsupported|no|could)\b/i.test(detail))
    return technical("Filen er skadet eller i et format viseren ikke støtter.");
  return `<p>${escapeHTML(detail)}</p>`;
}
