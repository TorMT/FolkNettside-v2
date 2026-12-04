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
    foreach (['stats', 'bag', 'dex', 'pos', 'respawn'] as $k) {
        if (isset($save[$k]) && $save[$k] === []) $save[$k] = new stdClass();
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
    $u = auth();
    out(load_save($u['id']) ?? ['save' => null, 'rev' => 0]);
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
    $tradeCount = [];
    foreach (db()->query("SELECT from_user, to_user FROM trades WHERE status = 'done'") as $t) {
        $tradeCount[$t['from_user']] = ($tradeCount[$t['from_user']] ?? 0) + 1;
        $tradeCount[$t['to_user']]   = ($tradeCount[$t['to_user']] ?? 0) + 1;
    }
    $list = [];
    foreach ($rows as $r) {
        $s = json_decode($r['data'], true);
        $all = array_merge($s['party'] ?? [], $s['box'] ?? []);
        $list[] = [
            'username' => $r['username'],
            'level'    => (int)floor(sqrt(max(0, (int)($s['sp'] ?? 0)) / 6)) + 1,
            'badges'   => count($s['badges'] ?? []),
            'champion' => !empty($s['champion']),
            'caught'   => count($s['dex']['caught'] ?? []),
            'best'     => $all ? max(array_column($all, 'level')) : 0,
            'pvp'      => (int)($s['stats']['pvpWins'] ?? 0),
            'trades'   => $tradeCount[$r['id']] ?? 0,
            'hasTeam'  => count($s['party'] ?? []) > 0,
        ];
    }
    usort($list, fn($a, $b) => [$b['champion'], $b['badges'], $b['caught'], $b['best']] <=> [$a['champion'], $a['badges'], $a['caught'], $a['best']]);
    out(['players' => $list]);
}

case 'team': {
    // Laget til en annen spiller, for PvP mot lagret lag (styres av klientens AI).
    auth();
    $s = db()->prepare('SELECT s.data FROM saves s JOIN users u ON u.id = s.user_id WHERE u.username = ?');
    $s->execute([(string)param('user', '')]);
    $r = $s->fetch() ?: fail('Fant ikke spilleren', 404);
    $save = json_decode($r['data'], true);
    $team = array_map(fn($m) => ['species' => $m['species'], 'level' => $m['level'], 'moves' => $m['moves'] ?? [], 'nick' => $m['nick'] ?? null],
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
