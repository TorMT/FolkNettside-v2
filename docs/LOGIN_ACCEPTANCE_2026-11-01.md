# FolkNettside V2 — login acceptance and remaining setup (2026-11-01)

## Update 2026-12-26: what works and what the owner must do

**Fixed in code.** `auth.fetchImpl(...)` and `env.fetchImpl(...)` called the browser's
`fetch` as an object method, which browsers reject ("Illegal invocation"). FolkNet sign-in
and the public course labels could therefore never work outside the unit tests. Also added:
invitation, reset and confirmation links; choosing and changing a password; opt-in
"Keep me signed in on this device"; sessions that survive a network failure; the admin page
after a reload; an account chip that follows the session; and an immediate message when the
Google window is closed or blocked.

**Tested.** Unit tests, and Chrome at 320/390/1280 px against a simulated Supabase server.
**Not tested** with a real account or real Google consent.

**Read from the live services 2026-12-26:** the Supabase project answers, email sign-in is on,
public sign-up is **still on** (`disable_signup: false`) and Google as a Supabase provider is
off. `folk_course_labels` is empty. The public Google client ID from V1 is now in
`data/google-auth.json`, but Google rejects `https://tormt.github.io` for it
(`redirect_uri_mismatch`).

**Status later on 2026-12-26.** Done: Supabase Site URL; the owner's account is invited and is
course admin; `https://tormt.github.io` is an authorized origin on the Google client, the consent
screen is in production, and Google shows the account chooser for this site. Public sign-up stays
on by the owner's choice; new accounts get no editing rights. Left: open the invitation and choose
a password, then one real FolkNet sign-in and one real Google sign-in. Later the same day the
owner signed in with Google (Drive) with a real account. Google is now also a sign-in method for
FolkNet: Supabase has the Google provider on with V1's public client ID, no client secret, and
nonce checks on. `src/platform/google-identity.js` shows Google's button and
`folkSignInWithGoogle` sends the ID token; the account with the same email keeps its rights.
The steps below are kept
for reference.

**Owner steps, in order:**

1. Supabase → Authentication → URL Configuration: Site URL
   `https://tormt.github.io/FolkNettside-v2/`. The links in account emails go there.
2. Supabase → Authentication → sign-in settings: turn off new user sign-ups.
3. Supabase → Authentication → Users: invite the owner's email. Open the link in the email and
   choose a password on the site.
4. Settings → Account & connections shows the user ID. In the SQL Editor run
   `insert into public.folk_site_admins(user_id) values ('<user ID>');`
5. Google Cloud → the V1 OAuth client (`363078473530-…`) → Authorized JavaScript origins: add
   `https://tormt.github.io`. If the consent screen is in testing, add the users as test users.

The findings below are from 2026-11-01.

This is a **code/architecture and read-only backend check**, not a declaration
that real-account login is operational. V1/NTNU production has not been changed.

## Verified current state

| Area | Finding | Verification |
| --- | --- | --- |
| FolkNet Supabase project | `aeuouzkiyddfjtjfdosp` is `ACTIVE_HEALTHY`. | Connected project listing 2026-11-01 |
| Auth users | **0 Auth users, 0 identities, 0 admins** in `public.folk_site_admins`. There is currently no real owner who can sign in. | Read-only SQL count 2026-11-01 |
| RLS | `folk_site_admins` and `folk_course_labels` both have RLS enabled. The admin table has only authenticated self-read. Public labels are SELECT-able; insert/update/delete require the authenticated UID in the admin table. | Read-only `pg_policies` check 2026-11-01 |
| Google Identity Services | Public `data/google-auth.json` is **absent from the repo main branch**. V2 can alternatively read operator-provided `window.__FOLK_GOOGLE_AUTH_CONFIG__`; this has **not been verified on the deployed origin**. Never copy a Google client secret. | Repo source, `src/platform/google-session.js` |
| Google sign-in code | A settled OAuth promise no longer pins an expired token; new tokens require a verified Google `sub`, and silent refresh cannot silently change Google accounts. | [#189](https://github.com/TorMT/FolkNettside-v2/pull/189), CI **41350314168 success 51/51** |
| FolkNet sign-in code | Failed account switching drops previous bearer credentials, stale refresh responses cannot replace a new session, and login errors are shown inline without retaining rejected passwords. | [#190](https://github.com/TorMT/FolkNettside-v2/pull/190), CI **41350592794 success 51/51** |
| FolkNet initialization retry | An offline/unavailable first configuration load no longer permanently disables later login attempts; sign-out during configuration prevents a delayed cached-session restoration. | [#191](https://github.com/TorMT/FolkNettside-v2/pull/191), [CI 41351397837](https://github.com/TorMT/FolkNettside-v2/actions/runs/41351397837) **success 51/51** |
| Live acceptance | **Not verified** with a real Supabase user or real Google consent. GitHub CI tests use synthetic accounts and browser stubs. | External gate |

Supabase security advisor raised only informational `rls_enabled_no_policy`
notices for **private**, non-client-exposed `folk_oauth_connections` and
`folk_oauth_pending`. Do not add broad client policies to silence them.

## Owner/operator activation — do not paste passwords in issues or chat

1. In [FolkNet Auth Users](https://supabase.com/dashboard/project/aeuouzkiyddfjtjfdosp/auth/users), provision **one intended owner** from a verified email using the dashboard/invitation flow. Complete email confirmation. The account ID must come from this *exact* project's actual Auth user.
2. Confirm Auth **public signup is disabled** on the server. Hiding a signup button in V2 is not an access restriction. Configure the project's Auth site URL and necessary redirect allowlist for the chosen V2 origin; do not whitelist arbitrary third-party domains.
3. Assign the verified owner UUID to the existing single-slot `public.folk_site_admins` through privileged SQL/dashboard tools **after** validating its identity. Do not invent an ID or loosen RLS. The existing setup guide `docs/FOLK_COURSE_ADMIN.md` contains the one-row seed example.
4. Test FolkNet email/password sign-in from **Settings → Account & connections**, reload in the same tab, explicitly sign out, test a second account with **no admin role**, then verify a harmless cosmetic label edit on another browser. Never treat a signed-in client claim as proof of admin rights without server RLS acceptance.
5. In Google Cloud, register a **browser OAuth client ID** with the exact authorized V2 JavaScript origins. Supply only its *public ID* in V2's optional `data/google-auth.json` (`{"clientId":"...apps.googleusercontent.com"}`); do not commit a client secret or user token. Review the unrelated [#158](https://github.com/TorMT/FolkNettside-v2/pull/158) importer separately before reuse of V1 public configuration.
6. Exercise **Sign in with Google**, Google profile verification, Drive access, expiry/refresh, Drive sign-out, re-login with a different Google account, and two real devices. Verify that private data stays per-user and cloud sync remains opt-in. Google Drive OAuth and Supabase Auth remain **separate identities**; checking a linked-provider list does not merge them.
7. Re-run security advisors and actual signed-out/non-admin/admin RLS HTTP acceptance before declaring B01/B04 complete.

## Remaining architecture limitations

- Browser Supabase session is scoped to `sessionStorage` for a tab, unless the user unticks
  "Keep me signed in on this device" (`localStorage`);
  Google access tokens are memory-only. Do not equate independent tabs with
  a verified single cross-device identity.
- Neither PR provisions user accounts, modifies auth-provider settings,
  grants administrator privileges, or enables Google OAuth on the published
  origin. These are deliberate credential/ownership gates.
- External backend, redirect and CORS configuration, password recovery,
  Google consent screen status and real account sign-in are **not proven** by CI.
- The original NTNU V1 site remains untouched, as required by `AGENTS.md`.
