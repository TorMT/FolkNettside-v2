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
function fail(string $msg, int $code = 400): void { out(['error' => $msg], $code); }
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
    return $pdo;
}

function auth(): array {
    $t = param('token');
    if (!$t) fail('Ikke innlogget', 401);
    $s = db()->prepare('SELECT id, username FROM users WHERE token = ?');
    $s->execute([$t]);
    $u = $s->fetch();
    if (!$u) fail('Ugyldig token – logg inn på nytt', 401);
    return $u;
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
    return ['species' => $m['species'], 'name' => $m['nick'] ?? null, 'level' => $m['level'], 'ot' => $m['ot'] ?? null];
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


// ---------- Handlinger ----------
$action = param('action', '');
try {
switch ($action) {

case 'register': {
    $user = trim((string)param('username', ''));
    $pass = (string)param('password', '');
    $invite = getenv('SIVINGMON_INVITE_CODE') ?: '';
    if ($invite !== '' && !hash_equals($invite, (string)param('invite', ''))) fail('Feil invitasjonskode', 403);
    if ((int)db()->query('SELECT COUNT(*) FROM users')->fetchColumn() >= MAX_USERS) fail('Maks antall brukere er nådd', 403);
    if (!preg_match('/^[\p{L}0-9_\-]{2,20}$/u', $user)) fail('Brukernavn: 2–20 tegn, bokstaver/tall/_/-');
    if (strlen($pass) < 4) fail('Passordet må ha minst 4 tegn');
    $token = bin2hex(random_bytes(24));
    try {
        db()->prepare('INSERT INTO users (username, pass_hash, token, created) VALUES (?, ?, ?, ?)')
            ->execute([$user, password_hash($pass, PASSWORD_DEFAULT), $token, time()]);
    } catch (PDOException $e) { fail('Brukernavnet er tatt'); }
    out(['token' => $token, 'username' => $user]);
}

case 'login': {
    $s = db()->prepare('SELECT id, username, pass_hash FROM users WHERE username = ?');
    $s->execute([trim((string)param('username', ''))]);
    $u = $s->fetch();
    if (!$u || !password_verify((string)param('password', ''), $u['pass_hash'])) fail('Feil brukernavn eller passord', 401);
    $token = bin2hex(random_bytes(24));
    db()->prepare('UPDATE users SET token = ? WHERE id = ?')->execute([$token, $u['id']]);
    out(['token' => $token, 'username' => $u['username']]);
}

case 'load': {
    // Dekodes som objekter (ikke assosiative lister), så tomme {} forblir {} på veien tilbake til klienten.
    $u = auth();
    $q = db()->prepare('SELECT data, rev FROM saves WHERE user_id = ?');
    $q->execute([$u['id']]);
    $r = $q->fetch();
    out($r ? ['save' => json_decode($r['data']), 'rev' => (int)$r['rev']] : ['save' => null, 'rev' => 0]);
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
    $rev = write_save($u['id'], $save);
    db()->exec('COMMIT');
    out(['rev' => $rev]);
}

case 'leaderboard': {
    $rows = db()->query('SELECT u.id, u.username, s.data FROM saves s JOIN users u ON u.id = s.user_id')->fetchAll();
    $list = [];
    foreach ($rows as $r) {
        $s = json_decode($r['data'], true);
        if (!is_array($s) || ($s['v'] ?? 1) !== 2) continue;              // gamle v1-lagringer vises ikke
        $f = is_array($s['flags'] ?? null) ? $s['flags'] : [];
        $caught = int_list($s['dex']['caught'] ?? []);
        $grade = $s['sluppenGrade'] ?? null;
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
            'hasTeam'  => count($s['party'] ?? []) > 0,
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
    $save = json_decode($r['data'], true);
    // uid trengs for individuelle stats (+2/−2); stats regnes ut av klienten fra art, level og uid, aldri fra lagrede tall.
    $rules = $save['rules'] ?? null;
    $team = array_map(fn($m) => ['species' => $m['species'], 'level' => $m['level'], 'moves' => $m['moves'] ?? [], 'nick' => $m['nick'] ?? null,
        'uid' => is_string($m['uid'] ?? null) ? mb_substr($m['uid'], 0, 40) : null, 'fieldLearned' => str_list($m['fieldLearned'] ?? [], 10), 'rules' => $rules],
        array_slice($save['party'] ?? [], 0, 6));
    out(['team' => $team]);
}

case 'trades': {
    $u = auth();
    $q = db()->query("SELECT t.*, a.username AS from_name, b.username AS to_name
        FROM trades t JOIN users a ON a.id = t.from_user LEFT JOIN users b ON b.id = t.to_user
        ORDER BY t.id DESC LIMIT 100")->fetchAll();
    $list = array_map(fn($t) => [
        'id' => (int)$t['id'], 'status' => $t['status'], 'want' => $t['want'],
        'from' => $t['from_name'], 'to' => $t['to_name'], 'mine' => (int)$t['from_user'] === (int)$u['id'],
        'offer' => mon_summary(json_decode($t['offer_mon'], true)),
        'reply' => $t['reply_mon'] ? mon_summary(json_decode($t['reply_mon'], true)) : null,
        'created' => (int)$t['created'],
    ], $q);
    out(['trades' => $list]);
}

case 'trade_create': {
    // Monsteret tas ut av lagringen din og legges i "deponi" til noen godtar eller du trekker tilbudet.
    $u = auth();
    db()->exec('BEGIN IMMEDIATE');
    $cur = load_save($u['id']) ?? fail('Lagre spillet først');
    if ((int)param('rev', -1) !== $cur['rev']) { db()->exec('ROLLBACK'); out(['error' => 'Lagre/last inn på nytt først', 'conflict' => true], 409); }
    $save = $cur['save'];
    $mon = take_mon($save, (string)param('mon', '')) ?? fail('Fant ikke monsteret');
    if (count($save['party']) === 0) fail('Du kan ikke bytte bort ditt siste monster på laget');
    db()->prepare('INSERT INTO trades (from_user, offer_mon, want, created) VALUES (?, ?, ?, ?)')
        ->execute([$u['id'], json_encode($mon, JSON_UNESCAPED_UNICODE), mb_substr((string)param('want', ''), 0, 120), time()]);
    $rev = write_save($u['id'], $save);
    db()->exec('COMMIT');
    out(['save' => $save, 'rev' => $rev]);
}

case 'trade_accept': {
    // Du gir ett av dine monstre og får tilbudet. Den andre får ditt monster inn i sin lagring med en gang.
    $u = auth();
    db()->exec('BEGIN IMMEDIATE');
    $s = db()->prepare("SELECT * FROM trades WHERE id = ? AND status = 'open'");
    $s->execute([(int)param('id')]);
    $t = $s->fetch() ?: fail('Tilbudet finnes ikke lenger');
    if ((int)$t['from_user'] === (int)$u['id']) fail('Du kan ikke godta ditt eget tilbud');
    $cur = load_save($u['id']) ?? fail('Lagre spillet først');
    if ((int)param('rev', -1) !== $cur['rev']) { db()->exec('ROLLBACK'); out(['error' => 'Lagre/last inn på nytt først', 'conflict' => true], 409); }
    $mine = $cur['save'];
    $reply = take_mon($mine, (string)param('mon', '')) ?? fail('Fant ikke monsteret ditt');
    $offer = json_decode($t['offer_mon'], true);
    $offer['traded'] = true; $reply['traded'] = true;
    give_mon($mine, $offer);
    $theirs = load_save((int)$t['from_user'])['save'];
    give_mon($theirs, $reply);
    write_save((int)$t['from_user'], $theirs);
    $rev = write_save($u['id'], $mine);
    db()->prepare("UPDATE trades SET status = 'done', to_user = ?, reply_mon = ?, closed = ? WHERE id = ?")
        ->execute([$u['id'], json_encode($reply, JSON_UNESCAPED_UNICODE), time(), $t['id']]);
    db()->exec('COMMIT');
    out(['save' => $mine, 'rev' => $rev]);
}

case 'trade_cancel': {
    $u = auth();
    db()->exec('BEGIN IMMEDIATE');
    $s = db()->prepare("SELECT * FROM trades WHERE id = ? AND status = 'open' AND from_user = ?");
    $s->execute([(int)param('id'), $u['id']]);
    $t = $s->fetch() ?: fail('Fant ikke tilbudet');
    $save = load_save($u['id'])['save'];
    give_mon($save, json_decode($t['offer_mon'], true));
    $rev = write_save($u['id'], $save);
    db()->prepare("UPDATE trades SET status = 'cancelled', closed = ? WHERE id = ?")->execute([time(), $t['id']]);
    db()->exec('COMMIT');
    out(['save' => $save, 'rev' => $rev]);
}

default:
    fail('Ukjent action');
}
} catch (Throwable $e) {
    if (db()->inTransaction()) db()->rollBack();
    fail('Serverfeil: ' . $e->getMessage(), 500);
}
