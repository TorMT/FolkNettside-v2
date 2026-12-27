# NTNU proxies for GitHub Pages (`/v2-api/`)

GitHub Pages has no server, so the three features that need a secret or server storage call small
PHP files in the owner's NTNU web space: `https://tormt.folk.ntnu.no/v2-api/`. Source of truth is
`server/ntnu-v2-api/` (plus `server/quiz-leaderboard.php`, deployed there as `quiz-leaderboard-core.php`).
No key leaves NTNU and none is in this repository.

| File | What | Secret / storage |
| --- | --- | --- |
| `matpris.php?action=search\|compare` | Kassalapp search and EAN compare, cached 5–10 min | `KASSALAPP_API_KEY` from the environment or the V1 site's `.env.local` |
| `brewing.php/<service>/<file>` | Read-only GET to the four V1 routes the Supabase bridge allows (`rapt/dashboard.php`, `brewing/recipes.php`, `reference.php`, `logs.php`); drops token-, password- and user-name-like JSON fields | V1's own secrets, untouched |
| `course-file.php?path=/semestre/…` | Bytes of a public course text or data file (py ipynb txt csv json tex m md npz npy dat, ≤64 MB) for the V2 viewers. **Ikke lastet opp ennå** | Reads `semestre/` on disk; no secret. Catalog from GitHub Pages cached 10 min |
| `quiz-leaderboard.php` | The V2 leaderboard; every `semestre/*/*/quiz/quiz.json` is enabled | Scores and a generated HMAC key in `/.v2-data/quiz-leaderboard/` (mode 0700, so Apache returns 403) |
| `sivingmon.php` | Siving-Mon (games/siving-mon): kontoer, skylagring, leaderboard, bytte, PvP-lag. **Ikke deployet ennå**; `sivingMon.enabled` er `false` til den er lagt ut | SQLite i `/.v2-data/siving-mon/` (mode 0700). Passord med `password_hash` |

All of them send `Access-Control-Allow-Origin: https://tormt.github.io` only for that origin and answer
the CORS preflight. A `.htaccess` with `Header set` made its folder return 403 on folk.ntnu.no, so CORS is
done in PHP. `data/service-endpoints.json` enables them; the client modules accept only these exact URLs.

Verified 2026-11-22 from `https://tormt.github.io`: Matpris search 200, RAPT dashboard 200 (no user name),
recipes 200, leaderboard GET 200 and an invalid POST rejected with 422; the key file returns 403.

Redeploy by copying the files from a commit (e.g. with Python on a machine that has `\\webedit.ntnu.no\tormt`).

## Course files (`course-file.php`)

GitHub Pages cannot read NTNU files itself (no CORS). The frozen Supabase relay (`ntnu-public-code`) still serves its
176 paths; every other public file with the extensions above goes to `course-file.php`, so a new file needs no list edit.

Upload `course-file.php` next to `_common.php` in `v2-api/`. Nothing else changes on NTNU. Until it is there, the site
shows the same fallback as before.

A file is served only when:
- `semestre/index.json` has `beskyttet: false` for the semester, and `semestre/N/index.json` has it for the course;
- the path is listed in `semestre/N/index.json`, or in the site's `data/ntnu-autocatalog.json` (updated hourly);
- no folder from `semestre/` down to the file has `.htpasswd`, or an `.htaccess` with anything but listing/type/header
  directives, and no course `index.json` marks the section `beskyttet`;
- it is not a symlink or dot file, and no part of the path has a private-looking name.

Every refusal is 404 (413 for a file over 64 MB). Test locally with `node --test tests/course-file-php.test.mjs`
(needs PHP). After upload, check from GitHub Pages that a new file opens and that a file in a protected folder gives 404.
