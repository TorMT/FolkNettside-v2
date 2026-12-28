/** Turns error messages from the browser and from shared services into plain Norwegian.
 *  The thrown messages are kept as they are, because other code compares against them. */
import {accountMessage} from "../settings/messages.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";

const TABLE=[
  [/failed to fetch|networkerror|load failed|network request failed|could not reach/i,"Får ikke kontakt med serveren. Sjekk nettet og prøv igjen."],
  [/abort|timed? ?out|timeout/i,"Det tok for lang tid. Prøv igjen."],
  [/quota/i,"Det er ikke mer lagringsplass i nettleseren."],
  [/passphrase.*(12|characters)/i,"Passfrasen må ha 12–1024 tegn."],
  [/cannot unlock|could not be unlocked|unable to unlock/i,"Kunne ikke låse opp: feil passfrase eller skadet fil. Ingenting er overskrevet."],
  [/unsupported or (mismatched|incomplete)|invalid (encrypted|private) /i,"Filen er ikke en kryptert kopi som kan leses her."],
  [/unexpected token|not valid json|json\.parse|in json at|unexpected end of/i,"Filen er ikke gyldig JSON."],
  [/drive data changed|backup (already )?exists|removed\. sync again|read and (unlock|merge|decrypt)/i,"Dataene i Drive er endret. Synkroniser på nytt. Ingenting er overskrevet."],
  [/multiple (encrypted backups|drive vaults)|too many drive matches/i,"Det finnes flere sikkerhetskopier i Drive. Slett de overflødige først."],
  [/too large|exceeds .*limit/i,"Filen eller dataene er for store."],
  [/unsupported .*backup schema|duplicate id|invalid (timer|dose|backup)/i,"Filen har oppføringer som er ugyldige eller står to ganger."],
  [/google (authentication|sign-in) was cancelled/i,"Innloggingen ble avbrutt."],
  [/google.*not configured|google sign-in is unavailable/i,"Google-innlogging er ikke tilgjengelig her."],
  [/google account changed/i,"Kontoen ble byttet underveis. Prøv igjen."],
  [/sign in from|google account required/i,"Du må logge inn først."],
  [/google (returned|did not|identity)/i,"Google kunne ikke bekrefte innloggingen. Prøv igjen."],
  [/\bHTTP (\d{3})/i,"Serveren svarte med feil $1."]
];
const ENGLISH=/\b(the|is|not|could|cannot|must|invalid|unable|failed|missing|unsupported|unexpected|please|your|no)\b/i;

export function plainError(error){
  const message=String(error?.message??error??"").trim();
  const listed=accountMessage(message);
  if(message&&listed!==message&&!/^Failed to fetch/.test(message))return listed;
  const all=String(error?.name||"")+" "+message;
  for(const [pattern,text] of TABLE){
    const match=all.match(pattern);
    if(match)return text.replace("$1",match[1]||"");
  }
  // Norwegian messages are our own and are shown as written.
  if(!message||(!/[æøå]/i.test(message)&&ENGLISH.test(message)))return "Noe gikk galt. Prøv igjen.";
  return message;
}
