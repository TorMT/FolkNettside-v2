<?php
declare(strict_types=1);
/*
 * Siving-Mon backend (kontoer, skylagring, leaderboard, bytte, PvP-lag) for spillet i games/siving-mon/.
 * Deployes til https://tormt.folk.ntnu.no/v2-api/sivingmon.php. SQLite-databasen ligger i
 * /.v2-data/siving-mon/ (mode 0700, så Apache svarer 403). Token sendes som POST-felt (ikke header).
 *
 * Valgfritt miljø:
 *   SIVINGMON_DB             full sti til SQLite-fil (lokal testing)
 *   SIVINGMON_INVITE_CODE    krev invitasjonskode ved registrering (tom = åpent)
 *   SIVINGMON_EXTRA_ORIGINS  kommaseparerte ekstra CORS-origins (f.eks. http://localhost:8080 ved testing)
 */
require __DIR__ . '/_common.php';

const MAX_SAVE_BYTES = 200 * 1024;
const MAX_USERS = 500;

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$extra = array_filter(array_map('trim', explode(',', getenv('SIVINGMON_EXTRA_ORIGINS') ?: '')));
if ($origin !== '' && in_array($origin, $extra, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }
} else {
    v2_cors('POST');
}
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function db_path(): string {
    $env = getenv('SIVINGMON_DB');
    if (is_string($env) && $env !== '') return $env;
    $data = dirname(__DIR__) . '/.v2-data';
    $store = $data . '/siving-mon';
    if (!is_dir($store)) @mkdir($store, 0700, true);
    @chmod($data, 0700);
    @chmod($store, 0700);
    return $store . '/sivingmon.sqlite';
}
function out($data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function fail(string $msg, int $code = 400): void {
    try { if (db()->inTransaction()) db()->rollBack(); } catch (Throwable $e) { /* ingen åpen transaksjon */ }
    out(['error' => $msg], $code);
}
function param(string $k, $default = null) { return $_POST[$k] ?? ($k === 'action' ? ($_GET[$k] ?? $default) : $default); }

// ---------- Database ----------
function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $pdo = new PDO('sqlite:' . db_path());
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->exec('PRAGMA busy_timeout = 3000');
    $pdo->exec('CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL COLLATE NOCASE,
        pass_hash TEXT NOT NULL,
        token TEXT,
        created INTEGER NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS saves (
        user_id INTEGER PRIMARY KEY,
        data TEXT NOT NULL,
        rev INTEGER NOT NULL DEFAULT 1,
        updated INTEGER NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS trades (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        from_user INTEGER NOT NULL,
        offer_mon TEXT NOT NULL,
        want TEXT NOT NULL DEFAULT \'\',
        to_user INTEGER,
        reply_mon TEXT,
        status TEXT NOT NULL DEFAULT \'open\',   -- open | done | cancelled
        created INTEGER NOT NULL,
        closed INTEGER)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS tournaments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        owner INTEGER NOT NULL,
        created INTEGER NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS tour_players (
        tour_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        PRIMARY KEY (tour_id, user_id))');
    $pdo->exec('CREATE TABLE IF NOT EXISTS tour_results (
        tour_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        opponent INTEGER NOT NULL,
        win INTEGER NOT NULL,
        created INTEGER NOT NULL,
        PRIMARY KEY (tour_id, user_id, opponent))');
    // Flerspiller: hvem er pålogget, direkte kamper (lockstep: klientene simulerer, serveren videreformidler valg) og Elo.
    $pdo->exec('CREATE TABLE IF NOT EXISTS presence (
        user_id INTEGER PRIMARY KEY,
        seen INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT \'idle\',
        skin TEXT,
        place TEXT)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS duels (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        p1 INTEGER NOT NULL,
        p2 INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT \'pending\',  -- pending | active | done | declined | cancelled | disputed | abandoned
        fair INTEGER NOT NULL DEFAULT 0,
        seed INTEGER,
        team1 TEXT,
        team2 TEXT,
        r1 TEXT,
        r2 TEXT,
        winner INTEGER,
        last1 INTEGER,
        last2 INTEGER,
        created INTEGER NOT NULL,
        updated INTEGER NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS duel_moves (
        duel_id INTEGER NOT NULL,
        step INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        act TEXT NOT NULL,
        created INTEGER NOT NULL,
        PRIMARY KEY (duel_id, step, user_id))');
    $pdo->exec('CREATE TABLE IF NOT EXISTS chat (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        text TEXT NOT NULL,
        created INTEGER NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS ratings (
        user_id INTEGER PRIMARY KEY,
        elo REAL NOT NULL DEFAULT 1000,
        wins INTEGER NOT NULL DEFAULT 0,
        losses INTEGER NOT NULL DEFAULT 0,
        draws INTEGER NOT NULL DEFAULT 0)');
    try { $pdo->exec('ALTER TABLE trades ADD COLUMN target INTEGER'); } catch (PDOException $e) { /* finnes allerede */ }
    // V8 A1: autoritativ eierlogg for monstre (uid → eier), hendelseslogg, karantene og idempotensnøkler
    $pdo->exec('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)');
    // V15: fiskekonkurranse per uke, og hvor spillerne står (synlige venner i hub-områdene)
    $pdo->exec('CREATE TABLE IF NOT EXISTS fish_scores (user_id INTEGER NOT NULL, week TEXT NOT NULL, points INTEGER NOT NULL DEFAULT 0, last INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, week))');
    // V15: felles bosskamp for to spillere. Hver spiller tar opptil to kamper; skaden (i prosent av sjefens HP) legges sammen.
    $pdo->exec('CREATE TABLE IF NOT EXISTS coop (id INTEGER PRIMARY KEY AUTOINCREMENT, a INTEGER NOT NULL, b INTEGER NOT NULL, created INTEGER NOT NULL,
        dmg_a INTEGER NOT NULL DEFAULT 0, dmg_b INTEGER NOT NULL DEFAULT 0, hits_a INTEGER NOT NULL DEFAULT 0, hits_b INTEGER NOT NULL DEFAULT 0, last_hit INTEGER NOT NULL DEFAULT 0)');
    $cols = array_column($pdo->query('PRAGMA table_info(presence)')->fetchAll(), 'name');
    if (!in_array('map', $cols, true)) { $pdo->exec('ALTER TABLE presence ADD COLUMN map TEXT'); $pdo->exec('ALTER TABLE presence ADD COLUMN x INTEGER'); $pdo->exec('ALTER TABLE presence ADD COLUMN y INTEGER'); }
    // Venner på kartet: siste posisjon og de siste rutene, lever bare noen sekunder
    $pdo->exec('CREATE TABLE IF NOT EXISTS live (user_id INTEGER PRIMARY KEY, at INTEGER NOT NULL, map TEXT NOT NULL, x INTEGER NOT NULL, y INTEGER NOT NULL,
        dir TEXT NOT NULL, path TEXT NOT NULL, n INTEGER NOT NULL, species INTEGER NOT NULL, shiny INTEGER NOT NULL, skin TEXT, status TEXT NOT NULL,
        emote INTEGER NOT NULL DEFAULT 0, emote_at INTEGER NOT NULL DEFAULT 0)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS mon_owner (
        uid TEXT PRIMARY KEY,
        owner INTEGER,                         -- NULL når eierskapet er omstridt
        state TEXT NOT NULL,                   -- held | escrow | contested
        trade_id INTEGER,
        seq INTEGER NOT NULL,
        updated INTEGER NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS mon_events (
        seq INTEGER PRIMARY KEY AUTOINCREMENT,
        uid TEXT NOT NULL,
        kind TEXT NOT NULL,                    -- claim | escrow | trade_in | cancel | migrate | contested
        from_user INTEGER,
        to_user INTEGER,
        trade_id INTEGER,
        created INTEGER NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS quarantine (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        uid TEXT NOT NULL,
        reason TEXT NOT NULL,
        data TEXT NOT NULL,
        created INTEGER NOT NULL,
        resolved INTEGER NOT NULL DEFAULT 0)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS idem (
        user_id INTEGER NOT NULL,
        k TEXT NOT NULL,
        response TEXT NOT NULL,
        created INTEGER NOT NULL,
        PRIMARY KEY (user_id, k))');
    // V8 A3: flere økter per konto (én per enhet), lagret som hash. Innloggingsforsøk for enkel ratebegrensning.
    $pdo->exec('CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        created INTEGER NOT NULL,
        last_used INTEGER NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS auth_attempts (
        k TEXT NOT NULL,
        at INTEGER NOT NULL)');
    try { $pdo->exec('ALTER TABLE duels ADD COLUMN rules TEXT'); } catch (PDOException $e) { /* finnes allerede */ }
    try { $pdo->exec('ALTER TABLE duels ADD COLUMN proto INTEGER'); } catch (PDOException $e) { /* finnes allerede */ }
    $ver = $pdo->query("SELECT v FROM meta WHERE k = 'ownership'")->fetchColumn();
    if ($ver !== '1') migrate_ownership($pdo);
    return $pdo;
}

// ---------- Eierlogg (V8 A1) ----------
// Hvert monster (uid) har én eier på serveren. Bytter flytter eierskapet i samme transaksjon som lagringene,
// og hver lagring sjekkes mot loggen: en eldre klient kan aldri gjeninnføre et monster som er byttet bort
// eller ligger i deponi. Ukjente uid-er gjøres krav på av den første som lagrer dem (offline-fangster).
// Ingenting slettes: monstre som fjernes fra en lagring, kopieres til karantene for manuell avklaring.
function mon_event(PDO $pdo, string $uid, string $kind, ?int $from, ?int $to, ?int $trade): int {
    $pdo->prepare('INSERT INTO mon_events (uid, kind, from_user, to_user, trade_id, created) VALUES (?, ?, ?, ?, ?, ?)')
        ->execute([$uid, $kind, $from, $to, $trade, time()]);
    return (int)$pdo->lastInsertId();
}
function set_owner(PDO $pdo, string $uid, ?int $owner, string $state, ?int $trade, string $kind, ?int $from = null): void {
    $seq = mon_event($pdo, $uid, $kind, $from, $owner, $trade);
    $pdo->prepare('INSERT INTO mon_owner (uid, owner, state, trade_id, seq, updated) VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(uid) DO UPDATE SET owner = excluded.owner, state = excluded.state, trade_id = excluded.trade_id, seq = excluded.seq, updated = excluded.updated')
        ->execute([$uid, $owner, $state, $trade, $seq, time()]);
}
function owner_row(string $uid): ?array {
    $q = db()->prepare('SELECT * FROM mon_owner WHERE uid = ?');
    $q->execute([$uid]);
    return $q->fetch() ?: null;
}
function quarantine(PDO $pdo, int $user, $mon, string $reason): void {
    $pdo->prepare('INSERT INTO quarantine (user_id, uid, reason, data, created) VALUES (?, ?, ?, ?, ?)')
        ->execute([$user, is_array($mon) ? (string)($mon['uid'] ?? '') : '', $reason, json_encode($mon, JSON_UNESCAPED_UNICODE), time()]);
}
// Alle monstre i en lagring: [plass, indeks, monster]. Campervanen (daycare) er også en plass.
function save_mons(array $save): array {
    $out = [];
    foreach (['party', 'box'] as $w) foreach (($save[$w] ?? []) as $i => $m) $out[] = [$w, $i, $m];
    foreach (($save['daycare']['slots'] ?? []) as $i => $sl) $out[] = ['daycare', $i, $sl['mon'] ?? null];
    return $out;
}
function valid_mon($m): bool {
    if (!is_array($m)) return false;
    $uid = $m['uid'] ?? null;
    if (!is_string($uid) || $uid === '' || strlen($uid) > 64) return false;
    if (!is_int($m['species'] ?? null) || $m['species'] < 1 || $m['species'] > 99999) return false;
    if (!is_int($m['level'] ?? null) || $m['level'] < 1 || $m['level'] > 100) return false;
    if (isset($m['moves'])) {
        if (!is_array($m['moves']) || count($m['moves']) > 4) return false;
        foreach ($m['moves'] as $mv) if (!is_array($mv) && !is_int($mv) && !is_string($mv)) return false;
    }
    return true;
}
// Rydder en lagring mot eierloggen. Returnerer hva som ble endret. Kalles innenfor en åpen transaksjon.
function enforce_save(int $user, array &$save): array {
    $pdo = db();
    $rep = ['removed' => [], 'claimed' => 0, 'moved' => 0];
    foreach (['party', 'box'] as $w) $save[$w] = array_values(is_array($save[$w] ?? null) ? $save[$w] : []);
    if (isset($save['daycare']) && is_array($save['daycare'])) $save['daycare']['slots'] = array_values(is_array($save['daycare']['slots'] ?? null) ? $save['daycare']['slots'] : []);
    $drop = ['party' => [], 'box' => [], 'daycare' => []];
    $seen = [];
    foreach (save_mons($save) as [$w, $i, $m]) {
        $uid = is_array($m) ? (string)($m['uid'] ?? '') : '';
        if (!valid_mon($m)) { quarantine($pdo, $user, $m, 'invalid'); $drop[$w][] = $i; $rep['removed'][] = ['uid' => $uid, 'reason' => 'invalid']; continue; }
        if (isset($seen[$uid])) { quarantine($pdo, $user, $m, 'dup_in_save'); $drop[$w][] = $i; $rep['removed'][] = ['uid' => $uid, 'reason' => 'duplicate']; continue; }
        $seen[$uid] = true;
        $row = owner_row($uid);
        if (!$row) { set_owner($pdo, $uid, $user, 'held', null, 'claim'); $rep['claimed']++; continue; }
        if ($row['state'] === 'contested') continue;                       // venter på manuell avklaring, blir der den er
        if ((int)$row['owner'] === $user && $row['state'] === 'held') continue;
        // Byttet bort, i deponi i et åpent tilbud, eller eid av en annen: en gammel kopi. Tas ut, men tas vare på.
        $why = (int)$row['owner'] === $user ? 'in_escrow' : 'not_owner';
        if ($why === 'not_owner') quarantine($pdo, $user, $m, 'not_owner');
        $drop[$w][] = $i; $rep['removed'][] = ['uid' => $uid, 'reason' => $why];
    }
    foreach ($drop as $w => $idx) {
        if (!$idx) continue;
        if ($w === 'daycare') { foreach (array_reverse($idx) as $i) array_splice($save['daycare']['slots'], $i, 1); }
        else foreach (array_reverse($idx) as $i) array_splice($save[$w], $i, 1);
    }
    while (count($save['party']) > 6) { $save['box'][] = array_pop($save['party']); $rep['moved']++; }
    return $rep;
}
function changed(array $rep): bool { return $rep['removed'] || $rep['moved']; }
// Engangsmigrering: bygg eierloggen fra lagringene og bytteloggen. Dubletter uten bytte som avgjør dem blir omstridt.
function migrate_ownership(PDO $pdo): void {
    $pdo->exec('BEGIN IMMEDIATE');
    if ($pdo->query("SELECT v FROM meta WHERE k = 'ownership'")->fetchColumn() === '1') { $pdo->exec('COMMIT'); return; }
    $holders = []; $mons = [];
    foreach ($pdo->query('SELECT user_id, data FROM saves ORDER BY user_id') as $r) {
        $save = json_decode($r['data'], true);
        if (!is_array($save)) continue;
        foreach (save_mons($save) as [, , $m]) {
            if (!valid_mon($m)) continue;
            $holders[$m['uid']][(int)$r['user_id']] = true; $mons[$m['uid']][(int)$r['user_id']] = $m;
        }
    }
    $byTrade = []; $escrow = [];
    foreach ($pdo->query("SELECT * FROM trades ORDER BY id") as $t) {
        $offer = json_decode($t['offer_mon'], true); $reply = $t['reply_mon'] ? json_decode($t['reply_mon'], true) : null;
        if ($t['status'] === 'done') {
            if (isset($offer['uid'])) $byTrade[$offer['uid']] = [(int)$t['to_user'], (int)$t['id']];
            if (isset($reply['uid'])) $byTrade[$reply['uid']] = [(int)$t['from_user'], (int)$t['id']];
        } elseif ($t['status'] === 'open' && isset($offer['uid'])) $escrow[$offer['uid']] = [(int)$t['from_user'], (int)$t['id']];
    }
    foreach ($escrow as $uid => [$u, $tid]) set_owner($pdo, (string)$uid, $u, 'escrow', $tid, 'migrate');
    foreach ($holders as $uid => $hs) {
        $uid = (string)$uid;
        if (isset($escrow[$uid])) continue;
        if (isset($byTrade[$uid])) { set_owner($pdo, $uid, $byTrade[$uid][0], 'held', $byTrade[$uid][1], 'migrate'); continue; }
        if (count($hs) === 1) { set_owner($pdo, $uid, (int)array_key_first($hs), 'held', null, 'migrate'); continue; }
        set_owner($pdo, $uid, null, 'contested', null, 'contested');
        foreach (array_keys($hs) as $u) quarantine($pdo, (int)$u, $mons[$uid][$u], 'contested');
    }
    $pdo->exec("INSERT OR REPLACE INTO meta (k, v) VALUES ('ownership', '1')");
    $pdo->exec('COMMIT');
}
// Idempotens: samme nøkkel fra samme bruker gir samme svar (dobbeltklikk, nettfeil og nytt forsøk)
function idem_key(): ?string {
    $k = (string)param('idem', '');
    return preg_match('/^[A-Za-z0-9_-]{8,64}$/', $k) ? $k : null;
}
function idem_replay(int $user): void {
    $k = idem_key();
    if (!$k) return;
    $q = db()->prepare('SELECT response FROM idem WHERE user_id = ? AND k = ?');
    $q->execute([$user, $k]);
    $r = $q->fetchColumn();
    if ($r !== false) { if (db()->inTransaction()) db()->rollBack(); out(json_decode($r, true) + ['replayed' => true]); }
}
function idem_store(int $user, array $resp): void {
    $k = idem_key();
    if (!$k) return;
    db()->prepare('INSERT OR REPLACE INTO idem (user_id, k, response, created) VALUES (?, ?, ?, ?)')->execute([$user, $k, json_encode($resp, JSON_UNESCAPED_UNICODE), time()]);
    db()->prepare('DELETE FROM idem WHERE created < ?')->execute([time() - 7 * 86400]);
}

// ---------- Vær (V8 B2) ----------
function weather_class(string $s): ?string {
    foreach (['thunder' => 'thunder', 'sleet' => 'sleet', 'snow' => 'snow', 'rain' => 'rain', 'fog' => 'fog'] as $k => $v) if (strpos($s, $k) !== false) return $v;
    if (strpos($s, 'clearsky') !== false || strpos($s, 'fair') === 0) return 'clear';
    if (strpos($s, 'cloudy') !== false) return 'cloudy';
    return null;
}
function weather_now(): array {
    $pdo = db();
    $now = time();
    $pdo->exec('BEGIN IMMEDIATE');
    $cache = json_decode((string)($pdo->query("SELECT v FROM meta WHERE k = 'weather'")->fetchColumn() ?: 'null'), true) ?: [];
    if (($cache['nextFetch'] ?? 0) <= $now) {
        $agent = getenv('SIVINGMON_WEATHER_AGENT') ?: 'Siving-Mon/1.0 (studentspill; https://tormt.folk.ntnu.no/)';
        $hdr = ['Accept: application/json', 'User-Agent: ' . $agent];
        if (!empty($cache['lastModified'])) $hdr[] = 'If-Modified-Since: ' . $cache['lastModified'];
        $headers = []; $code = 0; $body = '';
        if (function_exists('curl_init')) {
            $ch = curl_init('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=63.43&lon=10.40');
            curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_HTTPHEADER => $hdr, CURLOPT_ENCODING => '',
                CURLOPT_HEADERFUNCTION => function ($c, $line) use (&$headers) { $p = explode(':', $line, 2); if (count($p) === 2) $headers[strtolower(trim($p[0]))] = trim($p[1]); return strlen($line); }]);
            $body = (string)curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
        }
        $next = max($now + 1800, strtotime($headers['expires'] ?? '') ?: 0);
        $doc = $code === 200 ? json_decode($body, true) : null;
        $ts = $doc['properties']['timeseries'][0] ?? null;
        $sym = (string)($ts['data']['next_1_hours']['summary']['symbol_code'] ?? '');
        if ($code === 200 && ($w = weather_class($sym))) {
            $cache = ['weather' => $w, 'symbol' => $sym, 'asOf' => $ts['time'] ?? gmdate('c'), 'fetchedAt' => $now, 'nextFetch' => $next, 'lastModified' => $headers['last-modified'] ?? null];
        } elseif ($code === 304 && !empty($cache['weather'])) {
            $cache['fetchedAt'] = $now; $cache['nextFetch'] = $next;
        } else {
            // 429/503/feil: vent minst 30 min (eller Retry-After) før neste forsøk
            $cache['nextFetch'] = max($now + 1800, $now + (int)($headers['retry-after'] ?? 0));
        }
        $pdo->prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('weather', ?)")->execute([json_encode($cache)]);
    }
    $pdo->exec('COMMIT');
    if (empty($cache['weather']) || $now - (int)($cache['fetchedAt'] ?? 0) > 3 * 3600) fail('Værvarselet er ikke tilgjengelig', 503);
    return ['weather' => $cache['weather'], 'symbol' => $cache['symbol'], 'asOf' => $cache['asOf'], 'fetchedAt' => (int)$cache['fetchedAt'],
        'validUntil' => (int)$cache['fetchedAt'] + 3 * 3600, 'source' => 'MET-varsel', 'attribution' => 'MET Norway (Locationforecast 2.0, avledet spillvær)'];
}

// ---------- Kontoer og økter (V8 A3) ----------
// Hver innlogging får en egen økt, så flere enheter kan være pålogget samtidig. Bare en hash av tokenet lagres.
// Gamle tokens i users.token godtas én gang til og flyttes inn som økt.
const MAX_SESSIONS = 8;
const SESSION_DAYS = 120;
const MIN_PASSWORD = 8;
// ---------- Admin (utviklermodus) ----------
// Kontoer i SIVINGMON_ADMIN_USERS (standard «admin») får utviklermodus. Passordet ligger aldri i koden: kontoen opprettes
// med vanlig registrering, men et reservert navn kan bare registreres mens filen «admin-setup» finnes i den private
// datamappen (samme mappe som databasen). Filen slettes når kontoen er laget. Adminkontoer er utenfor leaderboard,
// bytter og direkte kamper; testlagringer i utviklermodus sendes aldri til serveren.
function admin_users(): array {
    $env = getenv('SIVINGMON_ADMIN_USERS');
    return array_values(array_filter(array_map(fn($x) => mb_strtolower(trim($x)), explode(',', is_string($env) && $env !== '' ? $env : 'admin'))));
}
function is_admin_name(string $name): bool { return in_array(mb_strtolower($name), admin_users(), true); }
function admin_setup_file(): string { return dirname(db_path()) . '/admin-setup'; }
function no_admin(array $u, string $what): void { if (is_admin_name($u['username'])) fail("Adminkontoen kan ikke $what (testkonto).", 403); }
function token_hash(string $t): string { return hash('sha256', $t); }
function new_session(int $uid): string {
    $token = bin2hex(random_bytes(24));
    $pdo = db();
    $pdo->prepare('INSERT INTO sessions (token_hash, user_id, created, last_used) VALUES (?, ?, ?, ?)')->execute([token_hash($token), $uid, time(), time()]);
    // Eldste økter ut når det blir for mange (glemte enheter)
    $pdo->prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash NOT IN (SELECT token_hash FROM sessions WHERE user_id = ? ORDER BY last_used DESC LIMIT ' . MAX_SESSIONS . ')')->execute([$uid, $uid]);
    return $token;
}
function auth(): array {
    $t = (string)param('token', '');
    if ($t === '' || strlen($t) > 128) fail('Ikke innlogget', 401);
    $pdo = db();
    $s = $pdo->prepare('SELECT u.id, u.username, s.last_used FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?');
    $s->execute([token_hash($t)]);
    $u = $s->fetch();
    if ($u) {
        if ((int)$u['last_used'] < time() - SESSION_DAYS * 86400) { $pdo->prepare('DELETE FROM sessions WHERE token_hash = ?')->execute([token_hash($t)]); fail('Innloggingen har utløpt – logg inn på nytt', 401); }
        if ((int)$u['last_used'] < time() - 300) $pdo->prepare('UPDATE sessions SET last_used = ? WHERE token_hash = ?')->execute([time(), token_hash($t)]);
        return ['id' => $u['id'], 'username' => $u['username']];
    }
    // Token fra før øktene: godta og flytt over (slettes fra users)
    $s = $pdo->prepare('SELECT id, username FROM users WHERE token = ?');
    $s->execute([$t]);
    $u = $s->fetch();
    if (!$u) fail('Ugyldig token – logg inn på nytt', 401);
    $pdo->prepare('INSERT OR IGNORE INTO sessions (token_hash, user_id, created, last_used) VALUES (?, ?, ?, ?)')->execute([token_hash($t), $u['id'], time(), time()]);
    $pdo->prepare('UPDATE users SET token = NULL WHERE id = ?')->execute([$u['id']]);
    return $u;
}
// Enkel ratebegrensning per IP (hashet, lagres maks et døgn)
function client_key(string $what): string { return $what . ':' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|siving-mon'); }
function rate_limit(string $k, int $max, int $seconds, string $msg): void {
    $pdo = db();
    $pdo->prepare('DELETE FROM auth_attempts WHERE at < ?')->execute([time() - 86400]);
    $q = $pdo->prepare('SELECT COUNT(*) FROM auth_attempts WHERE k = ? AND at > ?');
    $q->execute([$k, time() - $seconds]);
    if ((int)$q->fetchColumn() >= $max) fail($msg, 429);
}
function note_attempt(string $k): void { db()->prepare('INSERT INTO auth_attempts (k, at) VALUES (?, ?)')->execute([$k, time()]); }
function weak_password(string $p, string $user): ?string {
    if (mb_strlen($p) < MIN_PASSWORD) return 'Passordet må ha minst ' . MIN_PASSWORD . ' tegn';
    $low = mb_strtolower($p);
    if ($low === mb_strtolower($user) || in_array($low, ['passord1', 'password', 'password1', '12345678', '123456789', 'qwertyui', 'sivingmon', 'trondheim', 'gloshaugen'], true)) return 'Velg et passord som er vanskeligere å gjette';
    if (count(array_unique(preg_split('//u', $low, -1, PREG_SPLIT_NO_EMPTY))) < 4) return 'Passordet har for få forskjellige tegn';
    return null;
}

// ---------- Lagringsfiler (save-JSON) ----------
function load_save(int $uid): ?array {
    $s = db()->prepare('SELECT data, rev FROM saves WHERE user_id = ?');
    $s->execute([$uid]);
    $r = $s->fetch();
    return $r ? ['save' => json_decode($r['data'], true), 'rev' => (int)$r['rev']] : null;
}
function write_save(int $uid, array $save): int {
    // json_decode(..., true) gjør tomme objekter {} om til []. Gjør dem til objekter igjen.
    foreach (['stats', 'bag', 'dex', 'pos', 'respawn', 'flags', 'maps', 'rival'] as $k) {
        if (isset($save[$k]) && $save[$k] === []) $save[$k] = new stdClass();
    }
    if (is_array($save['maps'] ?? null)) foreach ($save['maps'] as $id => $ms) {
        if (!is_array($ms)) continue;
        foreach (['sw', 'slots', 'crates', 'seq', 'cleared'] as $k) if (isset($ms[$k]) && $ms[$k] === []) $save['maps'][$id][$k] = new stdClass();
    }
    $json = json_encode($save, JSON_UNESCAPED_UNICODE);
    if (strlen($json) > MAX_SAVE_BYTES) fail('Lagringsfila er for stor');
    db()->prepare('INSERT INTO saves (user_id, data, rev, updated) VALUES (?, ?, 1, ?)
        ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, rev = saves.rev + 1, updated = excluded.updated')
        ->execute([$uid, $json, time()]);
    return load_save($uid)['rev'];
}
// Fjern et monster (via uid) fra lag eller boks. Returnerer monsteret, eller null.
function take_mon(array &$save, string $uid): ?array {
    foreach (['party', 'box'] as $where) {
        foreach ($save[$where] ?? [] as $i => $m) {
            if (($m['uid'] ?? '') === $uid) {
                array_splice($save[$where], $i, 1);
                return $m;
            }
        }
    }
    return null;
}
function give_mon(array &$save, array $mon): void {
    if (count($save['party'] ?? []) < 6) $save['party'][] = $mon; else $save['box'][] = $mon;
    $id = $mon['species'];
    $save['dex']['caught'] = array_values(array_unique(array_merge($save['dex']['caught'] ?? [], [$id])));
    $save['dex']['seen']   = array_values(array_unique(array_merge($save['dex']['seen'] ?? [], [$id])));
}
function mon_summary(array $m): array {
    return ['species' => $m['species'], 'name' => $m['nick'] ?? null, 'level' => $m['level'], 'ot' => $m['ot'] ?? null, 'shiny' => !empty($m['shiny'])];
}

// ---------- Leaderboard og profil (lagringsformat v2) ----------
// Legendariske arter i assetpakkens regler (Mannhullmonsteret, Singulariteten). Saves uten rules: 4 er fra før pakken.
const LEGENDARY_IDS = [115, 1210];
const RANKS = [[0, 'Førstis'], [7.5, 'Ny Mannhullitt'], [15, 'Ingeniørstudent'], [30, 'Viderekommen student'], [45, 'Seniorstudent'], [60, 'Ligakvalifisert']];
function rank_title(array $s): string {
    $f = $s['flags'] ?? [];
    if (!empty($f['sluppen_cleared'])) return 'Overlevde Sluppen';
    if (!empty($f['league_cleared'])) return 'Sivilingeniørmester';
    $t = RANKS[0][1];
    foreach (RANKS as [$sp, $name]) if ((float)($s['studiepoeng'] ?? 0) >= $sp) $t = $name;
    return $t;
}
function int_list($v): array { return is_array($v) ? array_values(array_filter($v, 'is_int')) : []; }
function str_list($v, int $max = 60): array {
    return is_array($v) ? array_slice(array_values(array_map(fn($x) => mb_substr((string)$x, 0, 120), array_filter($v, 'is_string'))), 0, $max) : [];
}

// ---------- Turneringer: private, alle mot alle (lagrede lag, kampen kjøres i klienten) ----------
function tour_by_code(string $code): array {
    $q = db()->prepare('SELECT * FROM tournaments WHERE code = ?');
    $q->execute([strtoupper(trim($code))]);
    return $q->fetch() ?: fail('Fant ikke turneringen', 404);
}
function user_id_by_name(string $name): int {
    $q = db()->prepare('SELECT id FROM users WHERE username = ?');
    $q->execute([$name]);
    $r = $q->fetch() ?: fail('Fant ikke spilleren', 404);
    return (int)$r['id'];
}
function in_tour(int $tid, int $uid): bool {
    $q = db()->prepare('SELECT 1 FROM tour_players WHERE tour_id = ? AND user_id = ?');
    $q->execute([$tid, $uid]);
    return (bool)$q->fetch();
}

// ---------- Flerspiller ----------
const ONLINE_SECONDS = 40;     // regnes som pålogget så lenge klienten har pinget nylig
const CHALLENGE_SECONDS = 90;  // en utfordring utløper hvis den ikke besvares
const CLAIM_SECONDS = 90;      // motstanderen har vært borte så lenge → du kan kreve seier
const ABANDON_SECONDS = 600;   // ingen av dem har gjort noe på ti minutter → kampen er forlatt
const SKIN_RE = '/^[a-z_]{1,24}$/';

// Laget slik det ligger i serverens lagring. Klienten regner ut stats selv fra art, level og uid.
// V15: uke og ukedag i norsk tid (fiskekonkurranse lørdag, turnering fredag). SIVINGMON_TEST_WEEKDAY overstyrer i testene.
function iso_week(): string { $d = new DateTimeImmutable('now', new DateTimeZone('Europe/Oslo')); return $d->format('o-\WW'); }
function oslo_weekday(): int { $t = getenv('SIVINGMON_TEST_WEEKDAY'); if (is_string($t) && $t !== '') return (int)$t; return (int)(new DateTimeImmutable('now', new DateTimeZone('Europe/Oslo')))->format('N'); }
function coop_of(int $uid, bool $includeDone = false): ?array {
    $q = db()->prepare('SELECT * FROM coop WHERE (a = ? OR b = ?) AND created >= ? ORDER BY id DESC LIMIT 1');
    $q->execute([$uid, $uid, time() - 1800]);
    $c = $q->fetch() ?: null;
    if ($c && !$includeDone && (int)$c['dmg_a'] + (int)$c['dmg_b'] >= 100) return null;
    return $c;
}
function coop_view(array $c, int $me): array {
    $mine = (int)$c['a'] === $me ? 'a' : 'b'; $other = $mine === 'a' ? 'b' : 'a';
    $n = db()->prepare('SELECT username FROM users WHERE id = ?'); $n->execute([(int)$c[$other]]);
    $total = min(100, (int)$c['dmg_a'] + (int)$c['dmg_b']);
    return ['active' => true, 'id' => (int)$c['id'], 'partner' => $n->fetchColumn(), 'progress' => $total, 'done' => $total >= 100,
        'myHits' => (int)$c['hits_' . $mine], 'partnerHits' => (int)$c['hits_' . $other], 'expires' => (int)$c['created'] + 1800];
}
function team_of(array $save): array {
    $rules = $save['rules'] ?? null;
    return array_map(fn($m) => [
        'species' => $m['species'], 'level' => $m['level'], 'moves' => $m['moves'] ?? [], 'nick' => $m['nick'] ?? null,
        'uid' => is_string($m['uid'] ?? null) ? mb_substr($m['uid'], 0, 40) : null, 'fieldLearned' => str_list($m['fieldLearned'] ?? [], 10),
        'heldItem' => is_string($m['heldItem'] ?? null) && preg_match(SKIN_RE, $m['heldItem']) ? $m['heldItem'] : null,
        'shiny' => !empty($m['shiny']), 'hiddenAbility' => !empty($m['hiddenAbility']), 'rules' => $rules,
        'friendship' => is_int($m['friendship'] ?? null) ? max(0, min(255, $m['friendship'])) : 50,
    ], array_slice($save['party'] ?? [], 0, 6));
}
function rating(int $uid): array {
    $q = db()->prepare('SELECT elo, wins, losses, draws FROM ratings WHERE user_id = ?');
    $q->execute([$uid]);
    return $q->fetch() ?: ['elo' => 1000.0, 'wins' => 0, 'losses' => 0, 'draws' => 0];
}
function put_rating(int $uid, array $r): void {
    db()->prepare('INSERT INTO ratings (user_id, elo, wins, losses, draws) VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET elo = excluded.elo, wins = excluded.wins, losses = excluded.losses, draws = excluded.draws')
        ->execute([$uid, $r['elo'], $r['wins'], $r['losses'], $r['draws']]);
}
// Avslutter en kamp. $score1 = 1 (spiller 1 vant), 0 (tapte) eller 0.5 (uavgjort). Elo med K = 32.
function finish_duel(array $d, float $score1, string $status = 'done'): void {
    $a = rating((int)$d['p1']); $b = rating((int)$d['p2']);
    $exp = 1 / (1 + pow(10, ($b['elo'] - $a['elo']) / 400));
    $a['elo'] = round($a['elo'] + 32 * ($score1 - $exp), 1);
    $b['elo'] = round($b['elo'] + 32 * ((1 - $score1) - (1 - $exp)), 1);
    if ($score1 === 1.0) { $a['wins']++; $b['losses']++; } elseif ($score1 === 0.0) { $a['losses']++; $b['wins']++; } else { $a['draws']++; $b['draws']++; }
    put_rating((int)$d['p1'], $a); put_rating((int)$d['p2'], $b);
    $winner = $score1 === 1.0 ? $d['p1'] : ($score1 === 0.0 ? $d['p2'] : null);
    db()->prepare('UPDATE duels SET status = ?, winner = ?, updated = ? WHERE id = ?')->execute([$status, $winner, time(), $d['id']]);
}
function duel_for(int $id, int $uid): array {
    $q = db()->prepare('SELECT * FROM duels WHERE id = ?');
    $q->execute([$id]);
    $d = $q->fetch() ?: fail('Fant ikke kampen', 404);
    if ((int)$d['p1'] !== $uid && (int)$d['p2'] !== $uid) fail('Du er ikke med i denne kampen', 403);
    // Ingen av dem har gjort noe på lenge: kampen er forlatt (teller ikke).
    if ($d['status'] === 'active' && time() - max((int)$d['last1'], (int)$d['last2']) > ABANDON_SECONDS) {
        db()->prepare("UPDATE duels SET status = 'abandoned', updated = ? WHERE id = ?")->execute([time(), $d['id']]);
        $d['status'] = 'abandoned';
    }
    return $d;
}
function name_of(int $uid): string {
    $q = db()->prepare('SELECT username FROM users WHERE id = ?');
    $q->execute([$uid]);
    return (string)$q->fetchColumn();
}
function active_duel_of(int $uid): ?array {
    $q = db()->prepare("SELECT * FROM duels WHERE status = 'active' AND (p1 = ? OR p2 = ?) AND MAX(last1, last2) > ? ORDER BY id DESC LIMIT 1");
    $q->execute([$uid, $uid, time() - ABANDON_SECONDS]);
    return $q->fetch() ?: null;
}
// Gyldig handling i en kamp: {t: move|switch|replace|wait|forfeit, i: 0–5}
// Kampreglenes hash (klienten regner den ut av typer, angrep, arter, evner og kamp-hooks) og protokollversjon
function duel_version(): array {
    $rules = (string)param('rules', '');
    if (!preg_match('/^[0-9a-f]{8,64}$/', $rules)) fail('Oppdater siden for å kjempe: spillet ditt er for gammelt.', 409);
    $proto = (int)param('proto', 0);
    if ($proto < 1) fail('Oppdater siden for å kjempe: spillet ditt er for gammelt.', 409);
    return [$rules, $proto];
}
function clean_act($raw): array {
    $a = json_decode((string)$raw, true);
    if (!is_array($a) || !in_array($a['t'] ?? '', ['move', 'switch', 'replace', 'wait', 'forfeit'], true)) fail('Ugyldig handling');
    $i = $a['i'] ?? 0;
    if (!is_int($i) || $i < -1 || $i > 5) fail('Ugyldig handling');
    return ['t' => $a['t'], 'i' => $i];
}


// ---------- Handlinger ----------
$action = param('action', '');
try {
switch ($action) {

case 'weather': {
    // V8 B2: Trondheim-vær fra MET Norway Locationforecast 2.0 (korttidsvarsel, ikke observasjon), delt cache for alle
    // spillere. Hentes høyst hver 30. min (eller når Expires/Retry-After tillater), med If-Modified-Since. Ingen posisjon
    // fra spilleren. Verdier eldre enn 3 timer gis ikke ut (klienten bruker da simulert vær).
    header('Cache-Control: public, max-age=300');
    out(weather_now());
}

case 'register': {
    $user = trim((string)param('username', ''));
    $pass = (string)param('password', '');
    $invite = getenv('SIVINGMON_INVITE_CODE') ?: '';
    if ($invite !== '' && !hash_equals($invite, (string)param('invite', ''))) fail('Feil invitasjonskode', 403);
    if ((int)db()->query('SELECT COUNT(*) FROM users')->fetchColumn() >= MAX_USERS) fail('Maks antall brukere er nådd', 403);
    if (!preg_match('/^[\p{L}0-9_\-]{2,20}$/u', $user)) fail('Brukernavn: 2–20 tegn, bokstaver/tall/_/-');
    if ($why = weak_password($pass, $user)) fail($why);
    $adminSetup = false;
    if (is_admin_name($user)) {
        if (!is_file(admin_setup_file())) fail('Brukernavnet er reservert');
        $adminSetup = true;
    }
    rate_limit(client_key('register'), 20, 3600, 'For mange nye kontoer herfra. Prøv igjen senere.');
    try {
        db()->prepare('INSERT INTO users (username, pass_hash, token, created) VALUES (?, ?, NULL, ?)')
            ->execute([$user, password_hash($pass, PASSWORD_DEFAULT), time()]);
    } catch (PDOException $e) { fail('Brukernavnet er tatt'); }
    $newId = (int)db()->lastInsertId();
    note_attempt(client_key('register'));
    if ($adminSetup) @unlink(admin_setup_file());
    out(['token' => new_session($newId), 'username' => $user, 'admin' => is_admin_name($user)]);
}

case 'login': {
    $name = trim((string)param('username', ''));
    $kIp = client_key('login'); $kUser = 'login-user:' . hash('sha256', mb_strtolower($name));
    rate_limit($kIp, 20, 600, 'For mange innloggingsforsøk. Vent litt og prøv igjen.');
    rate_limit($kUser, 8, 600, 'For mange feil passord for denne brukeren. Vent ti minutter.');
    $s = db()->prepare('SELECT id, username, pass_hash FROM users WHERE username = ?');
    $s->execute([$name]);
    $u = $s->fetch();
    if (!$u || !password_verify((string)param('password', ''), $u['pass_hash'])) { note_attempt($kIp); note_attempt($kUser); fail('Feil brukernavn eller passord', 401); }
    if (password_needs_rehash($u['pass_hash'], PASSWORD_DEFAULT)) db()->prepare('UPDATE users SET pass_hash = ? WHERE id = ?')->execute([password_hash((string)param('password', ''), PASSWORD_DEFAULT), $u['id']]);
    out(['token' => new_session((int)$u['id']), 'username' => $u['username'], 'admin' => is_admin_name($u['username'])]);
}

case 'logout': {
    // Logger ut denne enheten. all=1 logger ut alle enheter (f.eks. etter et mistet passord).
    $u = auth();
    if (param('all')) db()->prepare('DELETE FROM sessions WHERE user_id = ?')->execute([$u['id']]);
    else db()->prepare('DELETE FROM sessions WHERE token_hash = ?')->execute([token_hash((string)param('token', ''))]);
    out(['ok' => true]);
}

case 'password': {
    // Bytt passord: alle andre økter logges ut
    $u = auth();
    $q = db()->prepare('SELECT pass_hash FROM users WHERE id = ?');
    $q->execute([$u['id']]);
    if (!password_verify((string)param('old', ''), (string)$q->fetchColumn())) fail('Feil nåværende passord', 403);
    $new = (string)param('new', '');
    if ($why = weak_password($new, $u['username'])) fail($why);
    db()->prepare('UPDATE users SET pass_hash = ?, token = NULL WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), $u['id']]);
    db()->prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?')->execute([$u['id'], token_hash((string)param('token', ''))]);
    out(['ok' => true]);
}

case 'load': {
    // Dekodes som objekter (ikke assosiative lister), så tomme {} forblir {} på veien tilbake til klienten.
    $u = auth();
    $q = db()->prepare('SELECT data, rev FROM saves WHERE user_id = ?');
    $q->execute([$u['id']]);
    $r = $q->fetch();
    $adm = is_admin_name($u['username']);
    out($r ? ['save' => json_decode($r['data']), 'rev' => (int)$r['rev'], 'admin' => $adm] : ['save' => null, 'rev' => 0, 'admin' => $adm]);
}

case 'save': {
    // rev = versjonen klienten sist lastet. Hvis serveren har nyere (f.eks. etter et bytte), avvis.
    $u = auth();
    $save = json_decode((string)param('save', ''), true);
    if (!is_array($save)) fail('Ugyldig save');
    db()->exec('BEGIN IMMEDIATE');
    $cur = load_save($u['id']);
    if ($cur && (int)param('rev', -1) !== $cur['rev']) {
        db()->exec('ROLLBACK');
        out(['error' => 'Serveren har en nyere lagring (bytte?). Last inn på nytt.', 'conflict' => true], 409);
    }
    $rep = enforce_save((int)$u['id'], $save);
    $rev = write_save($u['id'], $save);
    db()->exec('COMMIT');
    // Hvis lagringen måtte ryddes (gamle kopier av byttede monstre, dubletter), får klienten den rensede versjonen tilbake
    out(changed($rep) ? ['rev' => $rev, 'save' => $save, 'removed' => $rep['removed']] : ['rev' => $rev]);
}

case 'leaderboard': {
    $rows = db()->query('SELECT u.id, u.username, s.data, r.elo, r.wins AS dw, r.losses AS dl, p.seen, p.skin
        FROM saves s JOIN users u ON u.id = s.user_id LEFT JOIN ratings r ON r.user_id = u.id LEFT JOIN presence p ON p.user_id = u.id')->fetchAll();
    $list = [];
    foreach ($rows as $r) {
        $s = json_decode($r['data'], true);
        if (!is_array($s) || ($s['v'] ?? 1) !== 2) continue;              // gamle v1-lagringer vises ikke
        if (is_admin_name((string)$r['username'])) continue;               // adminkontoen er en testkonto
        $f = is_array($s['flags'] ?? null) ? $s['flags'] : [];
        $caught = int_list($s['dex']['caught'] ?? []);
        $grade = $s['sluppenGrade'] ?? null;
        $party = is_array($s['party'] ?? null) ? $s['party'] : [];
        $box = is_array($s['box'] ?? null) ? $s['box'] : [];
        $top = null;
        foreach (array_merge($party, $box) as $m) if (is_array($m) && is_int($m['level'] ?? null) && (!$top || $m['level'] > $top['level'])) $top = $m;
        $list[] = [
            'username' => $r['username'],
            'xp'       => (int)($s['xp'] ?? 0),
            'seen'     => count(int_list($s['dex']['seen'] ?? [])),
            'caught'   => count($caught),
            'pvp'      => (int)($s['stats']['pvpWins'] ?? 0),
            'medals'   => count(str_list($s['medals'] ?? [], 8)),
            'legends'  => ($s['rules'] ?? null) === 4 ? count(array_intersect($caught, LEGENDARY_IDS)) : 0,
            'time'     => !empty($f['league_cleared']) && is_numeric($s['leagueTime'] ?? null) ? (int)$s['leagueTime'] : null,
            'sluppen'  => is_string($grade) && preg_match('/^[A-E]$/', $grade) ? $grade : null,
            'rank'     => rank_title($s),
            'league'   => !empty($f['league_cleared']),
            'hasTeam'  => count($party) > 0,
            'topLevel' => $top ? (int)$top['level'] : 0,
            'topMon'   => $top ? mon_summary($top) : null,
            'teamLevel'=> array_sum(array_map(fn($m) => is_int($m['level'] ?? null) ? $m['level'] : 0, array_slice($party, 0, 6))),
            'elo'      => $r['elo'] !== null ? (int)round((float)$r['elo']) : 1000,
            'duelW'    => (int)($r['dw'] ?? 0),
            'duelL'    => (int)($r['dl'] ?? 0),
            'achievements' => is_array($s['achievements'] ?? null) ? count($s['achievements']) : 0,
            'skin'     => is_string($r['skin']) && preg_match(SKIN_RE, $r['skin']) ? $r['skin'] : null,
            'online'   => $r['seen'] !== null && time() - (int)$r['seen'] <= ONLINE_SECONDS,
            'lastSeen' => $r['seen'] !== null ? (int)$r['seen'] : null,
        ];
    }
    usort($list, fn($a, $b) => $b['xp'] <=> $a['xp']);
    out(['players' => $list]);
}

case 'profile': {
    auth();
    $q = db()->prepare('SELECT u.username, s.data FROM saves s JOIN users u ON u.id = s.user_id WHERE u.username = ?');
    $q->execute([(string)param('user', '')]);
    $r = $q->fetch() ?: fail('Fant ikke spilleren', 404);
    $s = json_decode($r['data'], true) ?: [];
    out([
        'username'    => $r['username'],
        'rank'        => rank_title($s),
        'studiepoeng' => (float)($s['studiepoeng'] ?? 0),
        'medals'      => str_list($s['medals'] ?? [], 8),
        'cv'          => str_list($s['cv'] ?? []),
        'caught'      => int_list($s['dex']['caught'] ?? []),
    ]);
}

// ---------- Turneringer (private, alle mot alle) ----------
case 'tour_mine': {
    $u = auth();
    $q = db()->prepare('SELECT t.code, t.name FROM tournaments t JOIN tour_players p ON p.tour_id = t.id WHERE p.user_id = ? ORDER BY t.id DESC LIMIT 50');
    $q->execute([$u['id']]);
    out(['tours' => $q->fetchAll()]);
}

case 'tour_create': {
    $u = auth();
    $name = trim(mb_substr((string)param('name', ''), 0, 60));
    if ($name === '') fail('Turneringen trenger et navn');
    $mine = db()->prepare('SELECT COUNT(*) AS n FROM tournaments WHERE owner = ?');
    $mine->execute([$u['id']]);
    if ((int)$mine->fetch()['n'] >= 20) fail('Du har opprettet mange turneringer allerede');
    $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    do {
        $code = '';
        for ($i = 0; $i < 6; $i++) $code .= $alphabet[random_int(0, strlen($alphabet) - 1)];
        $exists = db()->prepare('SELECT 1 FROM tournaments WHERE code = ?');
        $exists->execute([$code]);
    } while ($exists->fetch());
    db()->prepare('INSERT INTO tournaments (code, name, owner, created) VALUES (?, ?, ?, ?)')->execute([$code, $name, $u['id'], time()]);
    $tid = (int)db()->lastInsertId();
    db()->prepare('INSERT INTO tour_players (tour_id, user_id) VALUES (?, ?)')->execute([$tid, $u['id']]);
    out(['code' => $code]);
}

case 'tour_join': {
    $u = auth();
    $t = tour_by_code((string)param('code', ''));
    $n = db()->prepare('SELECT COUNT(*) AS n FROM tour_players WHERE tour_id = ?');
    $n->execute([$t['id']]);
    if ((int)$n->fetch()['n'] >= 32 && !in_tour((int)$t['id'], (int)$u['id'])) fail('Turneringen er full');
    db()->prepare('INSERT OR IGNORE INTO tour_players (tour_id, user_id) VALUES (?, ?)')->execute([$t['id'], $u['id']]);
    out(['ok' => true, 'name' => $t['name']]);
}

case 'tour_get': {
    $u = auth();
    $t = tour_by_code((string)param('code', ''));
    if (!in_tour((int)$t['id'], (int)$u['id'])) fail('Du er ikke med i denne turneringen', 403);
    $p = db()->prepare('SELECT u.username FROM tour_players p JOIN users u ON u.id = p.user_id WHERE p.tour_id = ? ORDER BY u.username');
    $p->execute([$t['id']]);
    $res = db()->prepare('SELECT a.username AS player, b.username AS opponent, r.win FROM tour_results r
        JOIN users a ON a.id = r.user_id JOIN users b ON b.id = r.opponent WHERE r.tour_id = ?');
    $res->execute([$t['id']]);
    out([
        'name' => $t['name'],
        'players' => array_column($p->fetchAll(), 'username'),
        'results' => array_map(fn($r) => ['player' => $r['player'], 'opponent' => $r['opponent'], 'win' => (bool)$r['win']], $res->fetchAll()),
    ]);
}

case 'tour_report': {
    // Resultatet rapporteres av klienten (vennegjeng – juks er ikke et tema). Én kamp per motstander.
    $u = auth();
    $t = tour_by_code((string)param('code', ''));
    $opp = user_id_by_name((string)param('opponent', ''));
    if ($opp === (int)$u['id']) fail('Du kan ikke kjempe mot deg selv');
    if (!in_tour((int)$t['id'], (int)$u['id']) || !in_tour((int)$t['id'], $opp)) fail('Begge må være med i turneringen', 403);
    db()->prepare('INSERT OR IGNORE INTO tour_results (tour_id, user_id, opponent, win, created) VALUES (?, ?, ?, ?, ?)')
        ->execute([$t['id'], $u['id'], $opp, (int)param('win', 0) ? 1 : 0, time()]);
    out(['ok' => true]);
}

case 'team': {
    // Laget til en annen spiller, for PvP mot lagret lag (styres av klientens AI).
    auth();
    $s = db()->prepare('SELECT s.data FROM saves s JOIN users u ON u.id = s.user_id WHERE u.username = ?');
    $s->execute([(string)param('user', '')]);
    $r = $s->fetch() ?: fail('Fant ikke spilleren', 404);
    // uid trengs for individuelle stats (+2/−2); stats regnes ut av klienten fra art, level og uid, aldri fra lagrede tall.
    out(['team' => team_of(json_decode($r['data'], true))]);
}

case 'trades': {
    $u = auth();
    // Åpne tilbud til alle, tilbud til deg og dine egne. Ferdige bytter vises for alle.
    $q = db()->prepare("SELECT t.*, a.username AS from_name, b.username AS to_name, c.username AS target_name
        FROM trades t JOIN users a ON a.id = t.from_user LEFT JOIN users b ON b.id = t.to_user LEFT JOIN users c ON c.id = t.target
        WHERE t.status <> 'open' OR t.target IS NULL OR t.target = ? OR t.from_user = ?
        ORDER BY t.id DESC LIMIT 100");
    $q->execute([$u['id'], $u['id']]);
    $q = $q->fetchAll();
    $list = array_map(fn($t) => [
        'id' => (int)$t['id'], 'status' => $t['status'], 'want' => $t['want'],
        'from' => $t['from_name'], 'to' => $t['to_name'], 'mine' => (int)$t['from_user'] === (int)$u['id'],
        'target' => $t['target_name'], 'forMe' => (int)($t['target'] ?? 0) === (int)$u['id'],
        'offer' => mon_summary(json_decode($t['offer_mon'], true)),
        'reply' => $t['reply_mon'] ? mon_summary(json_decode($t['reply_mon'], true)) : null,
        'created' => (int)$t['created'],
    ], $q);
    out(['trades' => $list]);
}

case 'trade_create': {
    // Monsteret tas ut av lagringen din og legges i "deponi" til noen godtar eller du trekker tilbudet.
    $u = auth();
    no_admin($u, 'bytte');
    db()->exec('BEGIN IMMEDIATE');
    idem_replay((int)$u['id']);
    $cur = load_save($u['id']) ?? fail('Lagre spillet først');
    if ((int)param('rev', -1) !== $cur['rev']) { db()->exec('ROLLBACK'); out(['error' => 'Lagre/last inn på nytt først', 'conflict' => true], 409); }
    $save = $cur['save'];
    enforce_save((int)$u['id'], $save);
    $own = owner_row((string)param('mon', ''));
    if ($own && $own['state'] === 'contested') fail('Dette monsteret venter på avklaring av eierskap og kan ikke byttes ennå');
    $mon = take_mon($save, (string)param('mon', '')) ?? fail('Fant ikke monsteret');
    if (count($save['party']) === 0) fail('Du kan ikke bytte bort ditt siste monster på laget');
    $to = trim((string)param('to', ''));
    $target = $to !== '' ? user_id_by_name($to) : null;
    if ($to !== '' && is_admin_name($to)) fail('Adminkontoen kan ikke bytte (testkonto).', 403);
    if ($target === (int)$u['id']) fail('Du kan ikke bytte med deg selv');
    db()->prepare('INSERT INTO trades (from_user, offer_mon, want, created, target) VALUES (?, ?, ?, ?, ?)')
        ->execute([$u['id'], json_encode($mon, JSON_UNESCAPED_UNICODE), mb_substr((string)param('want', ''), 0, 120), time(), $target]);
    set_owner(db(), (string)$mon['uid'], (int)$u['id'], 'escrow', (int)db()->lastInsertId(), 'escrow', (int)$u['id']);
    $rev = write_save($u['id'], $save);
    $resp = ['save' => $save, 'rev' => $rev];
    idem_store((int)$u['id'], $resp);
    db()->exec('COMMIT');
    out($resp);
}

case 'trade_accept': {
    // Du gir ett av dine monstre og får tilbudet. Den andre får ditt monster inn i sin lagring med en gang.
    $u = auth();
    no_admin($u, 'bytte');
    db()->exec('BEGIN IMMEDIATE');
    idem_replay((int)$u['id']);
    $s = db()->prepare("SELECT * FROM trades WHERE id = ? AND status = 'open'");
    $s->execute([(int)param('id')]);
    $t = $s->fetch() ?: fail('Tilbudet finnes ikke lenger');
    if ((int)$t['from_user'] === (int)$u['id']) fail('Du kan ikke godta ditt eget tilbud');
    if ($t['target'] !== null && (int)$t['target'] !== (int)$u['id']) fail('Tilbudet er til en annen spiller', 403);
    $cur = load_save($u['id']) ?? fail('Lagre spillet først');
    if ((int)param('rev', -1) !== $cur['rev']) { db()->exec('ROLLBACK'); out(['error' => 'Lagre/last inn på nytt først', 'conflict' => true], 409); }
    $mine = $cur['save'];
    enforce_save((int)$u['id'], $mine);
    $own = owner_row((string)param('mon', ''));
    if ($own && $own['state'] === 'contested') fail('Dette monsteret venter på avklaring av eierskap og kan ikke byttes ennå');
    $reply = take_mon($mine, (string)param('mon', '')) ?? fail('Fant ikke monsteret ditt');
    $offer = json_decode($t['offer_mon'], true);
    $esc = owner_row((string)($offer['uid'] ?? ''));
    if ($esc && ($esc['state'] !== 'escrow' || (int)$esc['trade_id'] !== (int)$t['id'])) fail('Tilbudet er ikke gyldig lenger');
    $offer['traded'] = true; $reply['traded'] = true;
    $offer['friendship'] = 50; $reply['friendship'] = 50;   // ny eier: vennskapet starter på nytt (V7)
    give_mon($mine, $offer);
    $theirs = load_save((int)$t['from_user'])['save'];
    give_mon($theirs, $reply);
    // Eierskapet flyttes i samme transaksjon som begge lagringene og byttet
    set_owner(db(), (string)$offer['uid'], (int)$u['id'], 'held', (int)$t['id'], 'trade_in', (int)$t['from_user']);
    set_owner(db(), (string)$reply['uid'], (int)$t['from_user'], 'held', (int)$t['id'], 'trade_in', (int)$u['id']);
    write_save((int)$t['from_user'], $theirs);
    $rev = write_save($u['id'], $mine);
    db()->prepare("UPDATE trades SET status = 'done', to_user = ?, reply_mon = ?, closed = ? WHERE id = ?")
        ->execute([$u['id'], json_encode($reply, JSON_UNESCAPED_UNICODE), time(), $t['id']]);
    $resp = ['save' => $mine, 'rev' => $rev, 'tradeId' => (int)$t['id'], 'received' => (string)$offer['uid']];
    idem_store((int)$u['id'], $resp);
    db()->exec('COMMIT');
    out($resp);
}

case 'trade_cancel': {
    $u = auth();
    db()->exec('BEGIN IMMEDIATE');
    idem_replay((int)$u['id']);
    $s = db()->prepare("SELECT * FROM trades WHERE id = ? AND status = 'open' AND from_user = ?");
    $s->execute([(int)param('id'), $u['id']]);
    $t = $s->fetch() ?: fail('Fant ikke tilbudet');
    $save = load_save($u['id'])['save'];
    $offer = json_decode($t['offer_mon'], true);
    set_owner(db(), (string)$offer['uid'], (int)$u['id'], 'held', (int)$t['id'], 'cancel', (int)$u['id']);
    enforce_save((int)$u['id'], $save);
    give_mon($save, $offer);
    $rev = write_save($u['id'], $save);
    db()->prepare("UPDATE trades SET status = 'cancelled', closed = ? WHERE id = ?")->execute([time(), $t['id']]);
    $resp = ['save' => $save, 'rev' => $rev];
    idem_store((int)$u['id'], $resp);
    db()->exec('COMMIT');
    out($resp);
}

case 'live': {
    // Venner på kartet. Klienten kaller dette omtrent hvert 1,5. sekund, men bare mens andre er pålogget.
    // hidden=1 sletter egen rad (spilleren har slått av «Vis meg på kartet»), men gir fortsatt de andre.
    $u = auth();
    $me = (int)$u['id'];
    $map = preg_match('/^[a-z0-9_]{1,30}$/', (string)param('map', '')) ? (string)param('map') : null;
    if ($map === null || param('hidden')) db()->prepare('DELETE FROM live WHERE user_id = ?')->execute([$me]);
    if ($map === null) out(['peers' => []]);
    if (!param('hidden')) {
        $path = (string)param('path', '');
        if (strlen($path) > 320 || !preg_match('/^(\d{1,3},\d{1,3}(;\d{1,3},\d{1,3}){0,31})?$/', $path)) $path = '';
        $skin = preg_match(SKIN_RE, (string)param('skin', '')) ? (string)param('skin') : null;
        $emote = max(0, min(4, (int)param('emote', 0)));
        db()->prepare('INSERT INTO live (user_id, at, map, x, y, dir, path, n, species, shiny, skin, status, emote, emote_at)
            VALUES (:u, :at, :map, :x, :y, :dir, :path, :n, :sp, :shiny, :skin, :status, :emote, :eat)
            ON CONFLICT(user_id) DO UPDATE SET at = excluded.at, map = excluded.map, x = excluded.x, y = excluded.y, dir = excluded.dir,
                path = excluded.path, n = excluded.n, species = excluded.species, shiny = excluded.shiny, skin = excluded.skin, status = excluded.status,
                emote = CASE WHEN excluded.emote > 0 THEN excluded.emote ELSE live.emote END,
                emote_at = CASE WHEN excluded.emote > 0 THEN excluded.emote_at ELSE live.emote_at END')
            ->execute(['u' => $me, 'at' => time(), 'map' => $map, 'x' => max(0, min(999, (int)param('x', 0))), 'y' => max(0, min(999, (int)param('y', 0))),
                'dir' => in_array(param('dir'), ['up', 'down', 'left', 'right'], true) ? param('dir') : 'down', 'path' => $path,
                'n' => max(0, (int)param('n', 0)), 'sp' => max(0, min(99999, (int)param('species', 0))), 'shiny' => param('shiny') ? 1 : 0,
                'skin' => $skin, 'status' => in_array(param('status'), ['idle', 'battle', 'duel'], true) ? param('status') : 'idle',
                'emote' => $emote, 'eat' => $emote ? time() : 0]);
    }
    $q = db()->prepare('SELECT u.username, l.x, l.y, l.dir, l.path, l.n, l.species, l.shiny, l.skin, l.status, l.emote, l.emote_at
        FROM live l JOIN users u ON u.id = l.user_id WHERE l.map = ? AND l.at >= ? AND l.user_id <> ? ORDER BY u.username LIMIT 30');
    $q->execute([$map, time() - 8, $me]);
    $peers = [];
    foreach ($q->fetchAll() as $r) {
        $fresh = (int)$r['emote_at'] >= time() - 4;
        $peers[] = ['username' => $r['username'], 'x' => (int)$r['x'], 'y' => (int)$r['y'], 'dir' => $r['dir'], 'path' => $r['path'], 'n' => (int)$r['n'],
            'species' => (int)$r['species'], 'shiny' => (bool)$r['shiny'], 'skin' => $r['skin'], 'status' => $r['status'],
            'emote' => $fresh ? (int)$r['emote'] : 0, 'emoteAt' => $fresh ? (int)$r['emote_at'] : 0];
    }
    out(['peers' => $peers]);
}

case 'ping': {
    // Klienten pinger hvert ~10. sekund når du er logget inn. Svaret er alt lobbyen trenger.
    $u = auth();
    $me = (int)$u['id'];
    $status = in_array(param('status'), ['idle', 'battle', 'duel'], true) ? param('status') : 'idle';
    $skin = preg_match(SKIN_RE, (string)param('skin', '')) ? (string)param('skin') : null;
    $place = mb_substr(preg_replace('/[^\p{L}0-9 \-]/u', '', (string)param('place', '')), 0, 30);
    // V15: kart og posisjon (bare i hub-områdene), så venner kan vises som figurer der
    $map = preg_match('/^[a-z0-9_]{1,30}$/', (string)param('map', '')) ? (string)param('map') : null;
    $px = $map !== null ? max(0, min(999, (int)param('x', 0))) : null;
    $py = $map !== null ? max(0, min(999, (int)param('y', 0))) : null;
    db()->prepare('INSERT INTO presence (user_id, seen, status, skin, place, map, x, y) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET seen = excluded.seen, status = excluded.status, skin = excluded.skin, place = excluded.place, map = excluded.map, x = excluded.x, y = excluded.y')
        ->execute([$me, time(), $status, $skin, $place, $map, $px, $py]);
    $q = db()->prepare('SELECT u.username, p.status, p.skin, p.place, p.map, p.x, p.y, s.data, r.elo FROM presence p JOIN users u ON u.id = p.user_id
        LEFT JOIN saves s ON s.user_id = u.id LEFT JOIN ratings r ON r.user_id = u.id WHERE p.seen >= ? AND p.user_id <> ? ORDER BY u.username');
    $q->execute([time() - ONLINE_SECONDS, $me]);
    $online = [];
    foreach ($q->fetchAll() as $r) {
        $s = json_decode((string)$r['data'], true) ?: [];
        $levels = array_map(fn($m) => (int)($m['level'] ?? 0), array_merge($s['party'] ?? [], $s['box'] ?? []));
        $online[] = ['username' => $r['username'], 'status' => $r['status'], 'skin' => $r['skin'], 'place' => $r['place'],
            'rank' => rank_title($s), 'topLevel' => $levels ? max($levels) : 0, 'elo' => $r['elo'] !== null ? (int)round((float)$r['elo']) : 1000,
            'hasTeam' => count($s['party'] ?? []) > 0, 'lead' => isset($s['party'][0]) ? mon_summary($s['party'][0]) : null,
            'map' => $r['map'], 'x' => $r['x'] !== null ? (int)$r['x'] : null, 'y' => $r['y'] !== null ? (int)$r['y'] : null];
    }
    $in = db()->prepare("SELECT d.id, d.fair, u.username AS from_name FROM duels d JOIN users u ON u.id = d.p1 WHERE d.p2 = ? AND d.status = 'pending' AND d.created >= ?");
    $in->execute([$me, time() - CHALLENGE_SECONDS]);
    $outq = db()->prepare("SELECT d.id, d.status, u.username AS to_name FROM duels d JOIN users u ON u.id = d.p2 WHERE d.p1 = ? AND d.status IN ('pending', 'active', 'declined') AND d.updated >= ? ORDER BY d.id DESC LIMIT 1");
    $outq->execute([$me, time() - CHALLENGE_SECONDS]);
    $active = active_duel_of($me);
    $tr = db()->prepare("SELECT COUNT(*) FROM trades WHERE status = 'open' AND target = ?");
    $tr->execute([$me]);
    $mine = rating($me);
    $chatLast = (int)db()->query('SELECT COALESCE(MAX(id), 0) FROM chat')->fetchColumn();
    out(['chatLast' => $chatLast, 'online' => $online, 'challenges' => $in->fetchAll(), 'outgoing' => $outq->fetch() ?: null,
        'active' => $active ? (int)$active['id'] : null, 'tradesForMe' => (int)$tr->fetchColumn(),
        'rating' => ['elo' => (int)round((float)$mine['elo']), 'wins' => (int)$mine['wins'], 'losses' => (int)$mine['losses'], 'draws' => (int)$mine['draws']]]);
}

case 'duel_challenge': {
    $u = auth();
    no_admin($u, 'kjempe mot andre');
    $me = (int)$u['id'];
    $to = user_id_by_name((string)param('user', ''));
    if ($to === $me) fail('Du kan ikke utfordre deg selv');
    $p = db()->prepare('SELECT seen FROM presence WHERE user_id = ?');
    $p->execute([$to]);
    if (time() - (int)$p->fetchColumn() > ONLINE_SECONDS) fail('Spilleren er ikke pålogget');
    if (active_duel_of($me)) fail('Du er allerede i en kamp');
    if (active_duel_of($to)) fail('Spilleren er opptatt i en annen kamp');
    $mine = load_save($me) ?? fail('Lagre spillet først');
    if (!count($mine['save']['party'] ?? [])) fail('Du har ingen på laget');
    [$rules, $proto] = duel_version();
    db()->prepare("UPDATE duels SET status = 'cancelled', updated = ? WHERE p1 = ? AND status = 'pending'")->execute([time(), $me]);
    db()->prepare('INSERT INTO duels (p1, p2, fair, team1, created, updated, rules, proto) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        ->execute([$me, $to, param('fair') ? 1 : 0, json_encode(team_of($mine['save']), JSON_UNESCAPED_UNICODE), time(), time(), $rules, $proto]);
    out(['id' => (int)db()->lastInsertId()]);
}

case 'duel_cancel': {
    $u = auth();
    db()->prepare("UPDATE duels SET status = 'cancelled', updated = ? WHERE id = ? AND p1 = ? AND status = 'pending'")->execute([time(), (int)param('id'), $u['id']]);
    out(['ok' => true]);
}

case 'duel_respond': {
    $u = auth();
    no_admin($u, 'kjempe mot andre');
    $me = (int)$u['id'];
    db()->exec('BEGIN IMMEDIATE');
    $d = duel_for((int)param('id'), $me);
    if ((int)$d['p2'] !== $me || $d['status'] !== 'pending' || time() - (int)$d['created'] > CHALLENGE_SECONDS) { db()->exec('ROLLBACK'); fail('Utfordringen er ikke lenger gyldig'); }
    if (!param('accept')) {
        db()->prepare("UPDATE duels SET status = 'declined', updated = ? WHERE id = ?")->execute([time(), $d['id']]);
        db()->exec('COMMIT');
        out(['ok' => true]);
    }
    if (active_duel_of($me)) { db()->exec('ROLLBACK'); fail('Du er allerede i en kamp'); }
    // Begge må kjøre samme kampregler og protokoll, ellers kan de ende med ulikt resultat
    [$rules, $proto] = duel_version();
    if ($rules !== (string)$d['rules'] || $proto !== (int)$d['proto']) {
        db()->prepare("UPDATE duels SET status = 'cancelled', updated = ? WHERE id = ?")->execute([time(), $d['id']]);
        db()->exec('COMMIT');
        out(['error' => 'Dere har ulike versjoner av spillet. Begge må laste inn siden på nytt før dere kan kjempe.', 'version' => true], 409);
    }
    $mine = load_save($me);
    if (!$mine || !count($mine['save']['party'] ?? [])) { db()->exec('ROLLBACK'); fail('Lagre spillet først'); }
    db()->prepare("UPDATE duels SET status = 'active', team2 = ?, seed = ?, last1 = ?, last2 = ?, updated = ? WHERE id = ?")
        ->execute([json_encode(team_of($mine['save']), JSON_UNESCAPED_UNICODE), random_int(1, 2147483646), time(), time(), time(), $d['id']]);
    db()->exec('COMMIT');
    out(['id' => (int)$d['id']]);
}

case 'duel_state': {
    // Valg vises først når begge har valgt i samme steg, så ingen kan se motstanderens valg på forhånd.
    $u = auth();
    $me = (int)$u['id'];
    $d = duel_for((int)param('id'), $me);
    $n = (int)$d['p1'] === $me ? 1 : 2;
    if ($d['status'] === 'active') db()->prepare("UPDATE duels SET last$n = ? WHERE id = ?")->execute([time(), $d['id']]);
    $q = db()->prepare('SELECT step, user_id, act FROM duel_moves WHERE duel_id = ? AND step >= ? ORDER BY step');
    $q->execute([$d['id'], max(0, (int)param('from', 0))]);
    $by = [];
    foreach ($q->fetchAll() as $r) $by[(int)$r['step']][(int)$r['user_id'] === (int)$d['p1'] ? 1 : 2] = json_decode($r['act'], true);
    $steps = [];
    foreach ($by as $step => $acts) if (isset($acts[1], $acts[2])) $steps[] = ['step' => $step, 'a1' => $acts[1], 'a2' => $acts[2]];
    $opp = $n === 1 ? 'last2' : 'last1';
    out(['id' => (int)$d['id'], 'status' => $d['status'], 'me' => $n, 'p1' => name_of((int)$d['p1']), 'p2' => name_of((int)$d['p2']),
        'fair' => (bool)$d['fair'], 'seed' => $d['status'] === 'pending' ? null : (int)$d['seed'],
        'team1' => json_decode((string)$d['team1'], true), 'team2' => json_decode((string)$d['team2'], true),
        'steps' => $steps, 'winner' => $d['winner'] !== null ? ((int)$d['winner'] === (int)$d['p1'] ? 1 : 2) : null,
        'oppIdle' => $d['status'] === 'active' ? time() - (int)$d[$opp] : 0]);
}

case 'duel_move': {
    $u = auth();
    $me = (int)$u['id'];
    db()->exec('BEGIN IMMEDIATE');
    $d = duel_for((int)param('id'), $me);
    if ($d['status'] !== 'active') { db()->exec('ROLLBACK'); fail('Kampen er over'); }
    $n = (int)$d['p1'] === $me ? 1 : 2;
    $step = (int)param('step', -1);
    // Neste steg er etter det siste steget begge har valgt i.
    $q = db()->prepare('SELECT step FROM duel_moves WHERE duel_id = ? GROUP BY step HAVING COUNT(*) = 2 ORDER BY step DESC LIMIT 1');
    $q->execute([$d['id']]);
    $last = $q->fetchColumn();
    $expect = $last === false ? 0 : (int)$last + 1;
    if ($step !== $expect) { db()->exec('ROLLBACK'); fail("Feil steg (venter $expect)", 409); }
    $act = clean_act(param('act'));
    try {
        db()->prepare('INSERT INTO duel_moves (duel_id, step, user_id, act, created) VALUES (?, ?, ?, ?, ?)')
            ->execute([$d['id'], $step, $me, json_encode($act), time()]);
    } catch (PDOException $e) { db()->exec('ROLLBACK'); fail('Du har allerede valgt i dette steget', 409); }
    db()->prepare("UPDATE duels SET last$n = ?, updated = ? WHERE id = ?")->execute([time(), time(), $d['id']]);
    if ($act['t'] === 'forfeit') finish_duel($d, $n === 1 ? 0.0 : 1.0);
    db()->exec('COMMIT');
    out(['ok' => true]);
}

case 'duel_result': {
    // Begge klientene melder hva de så. Stemmer det, telles kampen. Ellers merkes den som omstridt (teller ikke).
    $u = auth();
    $me = (int)$u['id'];
    db()->exec('BEGIN IMMEDIATE');
    $d = duel_for((int)param('id'), $me);
    if ($d['status'] !== 'active') { db()->exec('COMMIT'); out(['status' => $d['status']]); }
    $n = (int)$d['p1'] === $me ? 1 : 2;
    $res = in_array(param('result'), ['win', 'lose', 'draw'], true) ? param('result') : fail('Ugyldig resultat');
    // Oversett til spiller 1 sitt perspektiv
    $as1 = $n === 1 ? $res : ($res === 'win' ? 'lose' : ($res === 'lose' ? 'win' : 'draw'));
    db()->prepare("UPDATE duels SET r$n = ?, last$n = ?, updated = ? WHERE id = ?")->execute([$as1, time(), time(), $d['id']]);
    $other = $n === 1 ? $d['r2'] : $d['r1'];
    $status = 'active';
    if ($other !== null) {
        if ($other === $as1) { finish_duel($d, $as1 === 'win' ? 1.0 : ($as1 === 'lose' ? 0.0 : 0.5)); $status = 'done'; }
        else { db()->prepare("UPDATE duels SET status = 'disputed', updated = ? WHERE id = ?")->execute([time(), $d['id']]); $status = 'disputed'; }
    }
    db()->exec('COMMIT');
    out(['status' => $status]);
}

case 'duel_forfeit': {
    $u = auth();
    $me = (int)$u['id'];
    db()->exec('BEGIN IMMEDIATE');
    $d = duel_for((int)param('id'), $me);
    if ($d['status'] === 'active') finish_duel($d, (int)$d['p1'] === $me ? 0.0 : 1.0);
    db()->exec('COMMIT');
    out(['ok' => true]);
}

case 'duel_claim': {
    $u = auth();
    $me = (int)$u['id'];
    db()->exec('BEGIN IMMEDIATE');
    $d = duel_for((int)param('id'), $me);
    if ($d['status'] !== 'active') { db()->exec('ROLLBACK'); fail('Kampen er over'); }
    $n = (int)$d['p1'] === $me ? 1 : 2;
    if (time() - (int)$d[$n === 1 ? 'last2' : 'last1'] < CLAIM_SECONDS) { db()->exec('ROLLBACK'); fail('Motstanderen er fortsatt med'); }
    finish_duel($d, $n === 1 ? 1.0 : 0.0);
    db()->exec('COMMIT');
    out(['ok' => true]);
}

case 'duels_recent': {
    $u = auth();
    $q = db()->prepare("SELECT d.id, d.status, d.winner, d.fair, d.updated, a.username AS p1, b.username AS p2, d.p1 AS p1id
        FROM duels d JOIN users a ON a.id = d.p1 JOIN users b ON b.id = d.p2 WHERE d.status IN ('done', 'disputed') ORDER BY d.updated DESC LIMIT 20");
    $q->execute();
    out(['duels' => array_map(fn($r) => ['p1' => $r['p1'], 'p2' => $r['p2'], 'status' => $r['status'], 'fair' => (bool)$r['fair'],
        'winner' => $r['winner'] === null ? null : ((int)$r['winner'] === (int)$r['p1id'] ? $r['p1'] : $r['p2']), 'at' => (int)$r['updated']], $q->fetchAll())]);
}

// ---------- V15: hybelbesøk, fiskekonkurranse og Samfundet-turnering ----------
// Hybelbesøk: et lesbart utdrag av en annen spillers lagring (pynt, titler, undergrupper, medaljer og lag). Aldri sanntid.
case 'visit': {
    auth();
    $q = db()->prepare('SELECT u.username, s.data FROM saves s JOIN users u ON u.id = s.user_id WHERE u.username = ?');
    $q->execute([(string)param('user', '')]);
    $r = $q->fetch() ?: fail('Fant ikke spilleren', 404);
    if (is_admin_name($r['username'])) fail('Fant ikke spilleren', 404);
    $s = json_decode($r['data'], true) ?: [];
    $v = is_array($s['v8d'] ?? null) ? $s['v8d'] : [];
    $placed = [];
    foreach ((is_array($v['decor']['placed'] ?? null) ? $v['decor']['placed'] : []) as $k => $id) {
        if (preg_match('/^\d{1,2},\d{1,2}$/', (string)$k) && is_string($id) && preg_match('/^[a-z0-9_]{1,40}$/', $id)) $placed[(string)$k] = $id;
        if (count($placed) >= 16) break;
    }
    out(['username' => $r['username'], 'rank' => rank_title($s), 'medals' => str_list($s['medals'] ?? [], 8), 'decor' => $placed,
        'titles' => str_list($v['titles'] ?? [], 20), 'guilds' => str_list($v['guilds'] ?? [], 12),
        'achievements' => is_array($s['achievements'] ?? null) ? count($s['achievements']) : 0, 'team' => team_of($s)]);
}


// Fiskekonkurransen (lørdag): poeng for fangster med fiskestang. Maks 60 poeng per fangst og én innsending per 8 sekunder.
case 'fish_score': {
    $u = auth(); no_admin($u, 'delta i fiskekonkurransen');
    if (oslo_weekday() !== 6) fail('Fiskekonkurransen er bare på lørdager.', 409);
    $pts = max(1, min(60, (int)param('points', 0)));
    $week = iso_week(); $pdo = db();
    $row = $pdo->prepare('SELECT points, last FROM fish_scores WHERE user_id = ? AND week = ?'); $row->execute([(int)$u['id'], $week]);
    $cur = $row->fetch();
    if ($cur && (int)$cur['last'] > time() - 8) fail('Vent litt mellom hver fangst.', 429);
    $pdo->prepare('INSERT INTO fish_scores (user_id, week, points, last) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, week) DO UPDATE SET points = points + excluded.points, last = excluded.last')
        ->execute([(int)$u['id'], $week, $pts, time()]);
    out(['ok' => true, 'week' => $week, 'points' => ((int)($cur['points'] ?? 0)) + $pts]);
}
case 'fish_board': {
    $week = iso_week();
    $q = db()->prepare('SELECT u.username, f.points FROM fish_scores f JOIN users u ON u.id = f.user_id WHERE f.week = ? ORDER BY f.points DESC, f.last ASC LIMIT 10');
    $q->execute([$week]);
    out(['week' => $week, 'saturday' => oslo_weekday() === 6, 'top' => array_map(fn($r) => ['username' => $r['username'], 'points' => (int)$r['points']], $q->fetchAll())]);
}

// Samfundet-turneringen (fredag): tre motstandere trukket fra andre spilleres lagrede lag. Klienten kjemper mot dem som
// datastyrte lag (nivåene skaleres til ditt eget lag), så ingen må være pålogget samtidig.
case 'tour_ghosts': {
    $u = auth(); no_admin($u, 'delta i turneringen');
    if (oslo_weekday() !== 5) fail('Samfundet-turneringen er bare på fredager.', 409);
    $admins = admin_users();
    $q = db()->prepare('SELECT u.username, s.data FROM saves s JOIN users u ON u.id = s.user_id WHERE u.id <> ? ORDER BY s.updated DESC LIMIT 60');
    $q->execute([(int)$u['id']]);
    $pool = [];
    foreach ($q->fetchAll() as $r) {
        if (in_array(mb_strtolower($r['username']), $admins, true)) continue;
        $t = team_of(json_decode($r['data'], true) ?: []);
        if ($t) $pool[] = ['username' => $r['username'], 'team' => $t];
    }
    shuffle($pool);
    out(['week' => iso_week(), 'opponents' => array_slice($pool, 0, 3)]);
}

case 'coop_start': {
    // Start en felles bosskamp med en annen pålogget spiller. Varer i 30 minutter.
    $u = auth(); no_admin($u, 'delta i felles bosskamp');
    $me = (int)$u['id'];
    $to = user_id_by_name((string)param('user', ''));
    if ($to === $me) fail('Du kan ikke samarbeide med deg selv');
    $p = db()->prepare('SELECT seen FROM presence WHERE user_id = ?'); $p->execute([$to]);
    if (time() - (int)$p->fetchColumn() > ONLINE_SECONDS) fail('Spilleren er ikke pålogget');
    if (coop_of($me) || coop_of($to)) fail('En av dere er allerede med i en felles bosskamp', 409);
    $r = db()->prepare('SELECT MAX(created) FROM coop WHERE a = ?'); $r->execute([$me]);
    if (time() - (int)$r->fetchColumn() < 300) fail('Vent litt før du starter en ny felles bosskamp', 429);
    db()->prepare('INSERT INTO coop (a, b, created) VALUES (?, ?, ?)')->execute([$me, $to, time()]);
    out(coop_view(coop_of($me), $me));
}

case 'coop_state': {
    $u = auth(); $me = (int)$u['id'];
    $c = coop_of($me, true);
    out($c ? coop_view($c, $me) : ['active' => false]);
}

case 'coop_hit': {
    // Skade i prosent av sjefens HP etter én kamp. Maks 60 % per spiller totalt, maks to kamper per spiller, 20 s mellom.
    $u = auth(); $me = (int)$u['id'];
    $c = coop_of($me) ?? fail('Ingen aktiv felles bosskamp', 404);
    $side = (int)$c['a'] === $me ? 'a' : 'b';
    if ((int)$c['hits_' . $side] >= 2) fail('Du har brukt begge kampene dine', 409);
    if (time() - (int)$c['last_hit'] < 20 && (int)$c['last_hit'] > 0 && (int)$c['hits_' . $side] > 0) fail('Vent litt mellom kampene', 429);
    $pct = max(0, min(60, (int)param('pct', 0)));
    // Hver spiller kan bidra med høyst 60 % totalt, så sjefen kan bare slås sammen
    db()->prepare("UPDATE coop SET dmg_$side = MIN(60, dmg_$side + ?), hits_$side = hits_$side + 1, last_hit = ? WHERE id = ?")->execute([$pct, time(), (int)$c['id']]);
    out(coop_view(coop_of($me, true), $me));
}

case 'chat': {
    // Felles chat for alle spillere. Henter de siste meldingene (eller bare de nye etter «since»).
    auth();
    $since = max(0, (int)param('since', 0));
    $q = db()->prepare('SELECT c.id, c.text, c.created, u.username, p.skin FROM chat c JOIN users u ON u.id = c.user_id
        LEFT JOIN presence p ON p.user_id = c.user_id WHERE c.id > ? ORDER BY c.id DESC LIMIT 60');
    $q->execute([$since]);
    $rows = array_reverse($q->fetchAll());
    out(['messages' => array_map(fn($r) => ['id' => (int)$r['id'], 'username' => $r['username'], 'text' => $r['text'], 'at' => (int)$r['created'],
        'skin' => is_string($r['skin']) && preg_match(SKIN_RE, $r['skin']) ? $r['skin'] : null], $rows)]);
}

case 'chat_send': {
    $u = auth();
    $text = trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', (string)param('text', '')));
    $text = mb_substr($text, 0, 300);
    if ($text === '') fail('Tom melding');
    $last = db()->prepare('SELECT MAX(created) FROM chat WHERE user_id = ?');
    $last->execute([(int)$u['id']]);
    if (time() - (int)$last->fetchColumn() < 2) fail('Vent litt før du sender en ny melding.', 429);
    db()->prepare('INSERT INTO chat (user_id, text, created) VALUES (?, ?, ?)')->execute([(int)$u['id'], $text, time()]);
    $id = (int)db()->lastInsertId();
    db()->prepare('DELETE FROM chat WHERE id <= ?')->execute([$id - 1000]);      // behold de siste 1000
    out(['ok' => true, 'id' => $id]);
}

default:
    fail('Ukjent action');
}
} catch (Throwable $e) {
    if (db()->inTransaction()) db()->rollBack();
    fail('Serverfeil: ' . $e->getMessage(), 500);
}
