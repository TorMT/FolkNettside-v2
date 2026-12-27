/* The account, cloud and backup modules report errors in English. Settings shows them in Norwegian;
   a message that is not listed here is shown as it came. */
const MESSAGES=[
  [/^Invalid login credentials/i,"Feil e-post eller passord."],
  [/^Sign-in cancelled/,"Innloggingen ble avbrutt."],
  [/^Sign-in failed/,"Innloggingen mislyktes."],
  [/^Too many requests/,"For mange forsøk. Prøv igjen senere."],
  [/^FolkNet connection timed out/,"FolkNet svarte ikke i tide. Prøv igjen."],
  [/^Could not reach FolkNet\. Your sign-in is kept/,"Fikk ikke kontakt med FolkNet. Du er fortsatt innlogget; last siden på nytt for å prøve igjen."],
  [/^Could not reach FolkNet|^Failed to fetch/,"Fikk ikke kontakt. Sjekk nettet og prøv igjen."],
  [/^FolkNet (account )?is (not configured|unavailable)|^FolkNet account (configuration )?(is )?(unavailable|not configured)|^FolkNet (cloud|configuration|auth configuration|Supabase) /,"FolkNet-kontoen er ikke tilgjengelig akkurat nå."],
  [/^Enter a valid email and password/,"Skriv inn en gyldig e-postadresse og et passord."],
  [/^Enter your email first|^Use a valid email/,"Skriv inn e-postadressen din først."],
  [/^Check your email for the confirmation link/,"Se etter bekreftelseslenken i e-posten, og logg så inn."],
  [/^Supabase returned no usable session/,"Innloggingen ga ingen gyldig økt. Bekreft e-postadressen din før du logger inn."],
  [/^Supabase authentication failed|^Invalid Supabase session/,"Innloggingen mislyktes."],
  [/^If there is an account/,"Hvis adressen har en konto, er en lenke for nytt passord på vei."],
  [/^This sign-in link is incomplete/,"Innloggingslenken er ufullstendig. Be om en ny."],
  [/^This link has expired/,"Lenken er utløpt eller allerede brukt. Be om en ny nedenfor."],
  [/^The sign-in link was rejected/,"Innloggingslenken ble avvist. Be om en ny nedenfor."],
  [/^Could not check the link/,"Kunne ikke sjekke lenken. Åpne den på nytt fra e-posten."],
  [/^Use at least (\d+) characters/,"Det nye passordet må ha minst $1 tegn."],
  [/^Enter your current password/,"Skriv inn det nåværende passordet."],
  [/^The current password is wrong/,"Det nåværende passordet er feil."],
  [/^Account changed\./,"Kontoen ble byttet. Passordet ble ikke endret her."],
  [/^Sign in to your FolkNet account first|^Sign in before/,"Logg inn på FolkNet-kontoen først."],
  [/^FolkNet backend rejected/,"Tjeneren godtok ikke innloggingen. Logg inn på nytt."],
  [/^FolkNet backend unavailable \(HTTP (\d+)\)/,"Tjeneren er ikke tilgjengelig (HTTP $1)."],
  [/^Private cloud request failed \(HTTP (\d+)\)/,"Skylagringen svarte med en feil (HTTP $1)."],
  [/^Your FolkNet account cannot access/,"Kontoen din har ikke tilgang til denne kopien."],
  [/^Cloud backup changed on another device/,"Kopien i skyen er endret på en annen enhet. Hent den på nytt før du prøver igjen."],
  [/^Unrecognized Appearance choice|^Invalid cloud|^Unexpected private cloud|^Cloud backup was not acknowledged|^Invalid (signed-in|FolkNet cloud|expected cloud|private cloud)/,"Skylagringen ga et uventet svar. Ingenting er endret."],
  [/identity verification failed|^FolkNet backend identity|^No verified FolkNet/,"Kunne ikke bekrefte kontoen. Logg inn på nytt."],
  [/^Session changed/,"Innloggingen ble endret underveis. Prøv igjen."],
  [/^Google Identity Services could not be loaded/,"Innloggingen fra Google kunne ikke lastes."],
  [/^Google authentication timed out/,"Google svarte ikke i tide. Prøv igjen."],
  [/^Could not reach Google/,"Fikk ikke kontakt med Google. Sjekk nettet og prøv igjen."],
  [/^The Google window was closed/,"Google-vinduet ble lukket før innloggingen var ferdig."],
  [/^The browser blocked the Google window/,"Nettleseren blokkerte Google-vinduet. Tillat sprettoppvinduer for siden og prøv igjen."],
  [/^Backup exceeds 2\.5 MB/,"Filen er større enn 2,5 MB."],
  [/^Unsupported study progress backup|JSON/,"Filen er ikke en gyldig sikkerhetskopi."],
  [/^Study progress changed during import/,"Fremdriften endret seg under importen. Prøv igjen."],
  [/^Study progress|^Invalid video progress|^Unknown or repeated study/,"Sikkerhetskopien har ugyldige eller for store oppføringer."]
];

export function accountMessage(value){
  const text=String(value??"");
  const found=MESSAGES.find(([pattern])=>pattern.test(text));
  return found?found[1].replace("$1",text.match(found[0])[1]??""):text;
}
