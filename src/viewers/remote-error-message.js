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
