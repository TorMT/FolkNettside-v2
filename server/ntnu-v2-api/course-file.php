<?php
declare(strict_types=1);
/*
 * Public course files for FolkNettside V2 on GitHub Pages: course-file.php?path=/semestre/N/fag/filer/...
 * NTNU sends no CORS header for the files themselves, so text and data files are read from disk here.
 * Read only: nothing is executed, included or listed. A file is served only when all of this holds:
 *   - semester and course are "beskyttet": false in NTNU's own index.json files,
 *   - the path is in the public index the site uses (the semester index on NTNU, or the hourly
 *     data/ntnu-autocatalog.json on GitHub Pages),
 *   - no folder from /semestre down to the file restricts access (.htaccess / .htpasswd),
 *   - plain text or data extension, at most 16 MB, no dot files, no symlinks.
 * Every refusal is the same 404.
 *
 * Optional environment, for local testing only: V2_COURSE_CATALOG (URL or file of the site's catalog).
 */
require __DIR__ . '/_common.php';
v2_cors('GET');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

const COURSE_FILE_MAX_BYTES = 16000000;
const COURSE_FILE_TEXT = ['py', 'ipynb', 'txt', 'csv', 'json', 'tex', 'm', 'md'];
const COURSE_FILE_DATA = ['npz', 'npy', 'dat'];
const COURSE_CATALOG = 'https://tormt.github.io/FolkNettside-v2/data/ntnu-autocatalog.json';
const COURSE_CATALOG_TTL = 600;
/* Same names as the site never links (src/courses/ntnu-catalog.js). */
const COURSE_PRIVATE = '/(?:beskyttet|protected|private|privat|restricted|hemmelig|secrets?|credentials?|passord|password|token|api[-_]?key|service[-_]?account|id[-_]?(?:rsa|ed25519)|\.env|\.htaccess)/i';
/* .htaccess directives that only change how a folder looks. Anything else counts as a restriction. */
const COURSE_HARMLESS = '/^(?:DirectoryIndex|Options|IndexOptions|IndexIgnore|IndexOrderDefault|AddType|AddCharset|AddDefaultCharset|AddDescription|HeaderName|ReadmeName|Header|ErrorDocument|ExpiresActive|ExpiresByType|ExpiresDefault)\s/i';

function course_refuse(): never {
    v2_fail('Not found', 404);
}

/** NFC, also on a PHP without intl: then only the decomposed letters Norwegian course names use. */
function course_nfc(string $text): string {
    if (class_exists('Normalizer')) {
        $out = Normalizer::normalize($text, Normalizer::FORM_C);
        return is_string($out) ? $out : $text;
    }
    return strtr($text, ["a\u{30A}" => 'å', "A\u{30A}" => 'Å', "a\u{308}" => 'ä', "A\u{308}" => 'Ä',
        "o\u{308}" => 'ö', "O\u{308}" => 'Ö', "u\u{308}" => 'ü', "U\u{308}" => 'Ü', "e\u{301}" => 'é', "E\u{301}" => 'É']);
}

/** The requested path as decoded, NFC segments: ['semestre', '5', course, ..., file]. */
function course_segments($path): array {
    if (!is_string($path) || strlen($path) > 2000 || !str_starts_with($path, '/semestre/')) course_refuse();
    $parts = [];
    foreach (explode('/', substr($path, 1)) as $raw) {
        $part = rawurldecode($raw);
        if ($part === '' || strlen($part) > 255 || preg_match('//u', $part) !== 1
            || $part[0] === '.' || str_starts_with($part, '~$')
            || preg_match('~[\\\\/%?#\x00-\x1f\x7f]~', $part) || preg_match(COURSE_PRIVATE, $part)) course_refuse();
        $parts[] = course_nfc($part);
    }
    if (count($parts) < 4 || count($parts) > 16 || $parts[0] !== 'semestre'
        || !preg_match('/^(?:[1-9]|1\d|20)$/', $parts[1])) course_refuse();
    return $parts;
}

/** The entry in $dir called $name (NFC), however the disk stores it. Symlinks are refused. */
function course_entry(string $dir, string $name): string {
    $found = $dir . '/' . $name;
    if (!file_exists($found) && !is_link($found)) {
        $found = '';
        foreach (@scandir($dir) ?: [] as $entry) {
            if (course_nfc($entry) === $name) { $found = $dir . '/' . $entry; break; }
        }
    }
    if ($found === '' || is_link($found)) course_refuse();
    return $found;
}

/** Refuse a folder that may require a password. Unreadable counts as restricted. */
function course_open_folder(string $dir): void {
    foreach (@scandir($dir) ?: course_refuse() as $entry) {
        $lower = strtolower($entry);
        if ($lower === '.htpasswd') course_refuse();
        if ($lower !== '.htaccess') continue;
        $lines = is_readable($dir . '/' . $entry) ? file($dir . '/' . $entry, FILE_IGNORE_NEW_LINES) : false;
        if ($lines === false) course_refuse();
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '' || $line[0] === '#') continue;
            if (!preg_match(COURSE_HARMLESS, $line) || str_ends_with($line, '\\')) course_refuse();
        }
    }
}

function course_json(string $file): ?array {
    if (!is_file($file) || is_link($file) || !is_readable($file) || filesize($file) > 4000000) return null;
    $data = json_decode((string)file_get_contents($file), true);
    return is_array($data) ? $data : null;
}

/** The site's own catalog (cached); null when it cannot be read. */
function course_catalog(): ?array {
    $source = getenv('V2_COURSE_CATALOG') ?: COURSE_CATALOG;
    $body = v2_cache_get('course-catalog ' . $source, COURSE_CATALOG_TTL);
    if ($body === null) {
        if (str_starts_with($source, 'https://')) {
            $ch = curl_init($source);
            curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => false,
                CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 10,
                CURLOPT_USERAGENT => 'FolkNettside-v2-proxy/1.0']);
            $body = curl_exec($ch);
            if ((int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE) !== 200) $body = false;
            curl_close($ch);
        } else {
            $body = is_file($source) ? file_get_contents($source) : false;
        }
        if (!is_string($body) || strlen($body) > 8000000 || !is_array(json_decode($body, true))) return null;
        v2_cache_put('course-catalog ' . $source, $body);
    }
    $data = json_decode($body, true);
    return is_array($data) ? $data : null;
}

/** Is the file published? The semester and course flags on NTNU decide, whatever lists the file. */
function course_listed(string $semestre, array $parts): bool {
    [, $sid, $slug] = $parts;
    $root = course_json($semestre . '/index.json');
    if ($root === null || ($root[$sid]['beskyttet'] ?? null) !== false) return false;
    $index = course_json(course_entry($semestre, $sid) . '/index.json');
    if ($index === null) return false;
    $record = null;
    foreach ($index as $key => $value) {
        if (course_nfc((string)$key) === $slug) { $record = $value; break; }
    }
    if (!is_array($record) || ($record['beskyttet'] ?? null) !== false
        || course_nfc((string)($record['dir'] ?? $slug)) !== $slug) return false;

    $relative = implode('/', array_slice($parts, 3));
    $files = is_array($record['files'] ?? null) ? $record['files'] : [];
    if (is_string($record['quiz'] ?? null)) $files[] = $record['quiz'];
    foreach ($files as $file) {
        if (is_string($file) && course_nfc($file) === $relative) return true;
    }
    /* NTNU's index is not regenerated for every new file; the site's hourly catalog finds those. */
    $wanted = '/' . implode('/', $parts);
    foreach (course_catalog()['semesters'] ?? [] as $semester) {
        foreach ($semester['courses'] ?? [] as $course) {
            foreach ($course['resources'] ?? [] as $resource) {
                if (is_string($resource['path'] ?? null) && course_nfc(rawurldecode($resource['path'])) === $wanted) return true;
            }
        }
    }
    return false;
}

/** A course or section index may mark a folder below the course as protected. */
function course_section_open(string $dir, string $next, bool $courseLevel): void {
    $file = $dir . '/index.json';
    if (!file_exists($file)) return;
    $index = course_json($file);
    if ($index === null) { if ($courseLevel) course_refuse(); return; }
    foreach ($index as $key => $value) {
        if ($key === 'beskyttet' && $value !== false) course_refuse();
        if (course_nfc((string)$key) === $next && is_array($value)
            && array_key_exists('beskyttet', $value) && $value['beskyttet'] !== false) course_refuse();
    }
}

if (count($_GET) !== 1) course_refuse();
$parts = course_segments($_GET['path'] ?? null);
$name = $parts[count($parts) - 1];
$extension = strtolower(pathinfo($name, PATHINFO_EXTENSION));
$text = in_array($extension, COURSE_FILE_TEXT, true);
if (!$text && !in_array($extension, COURSE_FILE_DATA, true)) course_refuse();

$semestre = realpath(dirname(__DIR__) . '/semestre');
if ($semestre === false || !course_listed($semestre, $parts)) course_refuse();

$current = $semestre;
course_open_folder($current);
for ($i = 1; $i < count($parts) - 1; $i++) {
    $current = course_entry($current, $parts[$i]);
    if (!is_dir($current)) course_refuse();
    course_open_folder($current);
    if ($i >= 2) course_section_open($current, $parts[$i + 1], $i === 2);
}
$file = realpath(course_entry($current, $name));
if ($file === false || !str_starts_with($file, $semestre . DIRECTORY_SEPARATOR) || !is_file($file) || !is_readable($file)) {
    course_refuse();
}
$size = filesize($file);
if ($size === false || $size > COURSE_FILE_MAX_BYTES) v2_fail('File too large', 413);

$etag = '"' . dechex((int)filemtime($file)) . '-' . dechex($size) . '"';
header('Cache-Control: public, max-age=300');
header('ETag: ' . $etag);
if (trim((string)($_SERVER['HTTP_IF_NONE_MATCH'] ?? '')) === $etag) { http_response_code(304); exit; }
header('Content-Type: ' . ($text ? 'text/plain; charset=utf-8' : 'application/octet-stream'));
header('Content-Disposition: inline');
header('Content-Length: ' . $size);
readfile($file);
