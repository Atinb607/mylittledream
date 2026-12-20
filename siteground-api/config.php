<?php
/**
 * My Little Dream — SiteGround API Configuration
 *
 * Upload this entire folder as /public_html/api/ on SiteGround.
 * 1. Generate a strong password hash once via PHP CLI or an online bcrypt generator:
 *    php -r "echo password_hash('YourStrongPasswordHere', PASSWORD_DEFAULT);"
 * 2. Replace ADMIN_PASSWORD_HASH below with your generated hash.
 * 3. Ensure /api/data/ is writable by PHP (0755 or 0750).
 */

define('DATA_DIR', __DIR__ . '/data');
define('STORE_FILE', DATA_DIR . '/store.json');
define('ORDERS_FILE', DATA_DIR . '/orders.json');
define('SESSIONS_FILE', DATA_DIR . '/sessions.json');
define('TOKEN_TTL_SECONDS', 86400 * 7); // 7 days

// REQUIRED before going live on SiteGround:
// Generate a bcrypt hash for your chosen password:
//   php -r "echo password_hash('YOUR_OWN_STRONG_PASSWORD', PASSWORD_DEFAULT);"
// Paste the resulting hash string between the quotes below.
define('ADMIN_PASSWORD_HASH', '');
define('ALLOW_ORIGIN', 'https://mylittledream.in');
define('ADMIN_ORIGIN', 'https://admin.mylittledream.in');

if (!is_dir(DATA_DIR)) {
    mkdir(DATA_DIR, 0755, true);
}

function send_cors_headers(): void {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = [
        ALLOW_ORIGIN,
        'https://www.mylittledream.in',
        ADMIN_ORIGIN,
        'http://localhost:5173',
        'http://localhost:5174',
    ];
    if (in_array($origin, $allowed, true)) {
        header("Access-Control-Allow-Origin: $origin");
    }
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Content-Type: application/json; charset=utf-8');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function read_json_file(string $path, $default) {
    if (!file_exists($path)) return $default;
    $raw = file_get_contents($path);
    $decoded = json_decode($raw ?: '', true);
    return is_array($decoded) ? $decoded : $default;
}

function write_json_file(string $path, $data): bool {
    $fp = fopen($path, 'c+');
    if (!$fp) return false;
    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        return false;
    }
    ftruncate($fp, 0);
    rewind($fp);
    $ok = fwrite($fp, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)) !== false;
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return $ok;
}

function get_bearer_token(): string {
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/Bearer\s+(\S+)/i', $header, $m)) {
        return $m[1];
    }
    return '';
}

function require_admin_auth(): void {
    $token = get_bearer_token();
    if (!$token) {
        http_response_code(401);
        echo json_encode(['error' => 'Unauthorized']);
        exit;
    }
    $sessions = read_json_file(SESSIONS_FILE, []);
    $now = time();
    if (!isset($sessions[$token]) || ($sessions[$token]['expiresAt'] ?? 0) < $now) {
        http_response_code(401);
        echo json_encode(['error' => 'Session expired']);
        exit;
    }
}
