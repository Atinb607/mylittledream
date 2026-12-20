<?php
require_once __DIR__ . '/config.php';
send_cors_headers();

$action = $_GET['action'] ?? '';

if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = json_decode(file_get_contents('php://input') ?: '{}', true);
    $password = (string)($body['password'] ?? '');

    if (ADMIN_PASSWORD_HASH === '') {
        http_response_code(503);
        echo json_encode(['error' => 'Set ADMIN_PASSWORD_HASH in api/config.php before logging in on SiteGround.']);
        exit;
    }

    if (!password_verify($password, ADMIN_PASSWORD_HASH)) {
        http_response_code(401);
        echo json_encode(['error' => 'Incorrect admin password']);
        exit;
    }

    $token = bin2hex(random_bytes(32));
    $sessions = read_json_file(SESSIONS_FILE, []);
    $now = time();
    // Clean up expired sessions
    $sessions = array_filter($sessions, fn($s) => ($s['expiresAt'] ?? 0) > $now);
    $sessions[$token] = ['createdAt' => $now, 'expiresAt' => $now + TOKEN_TTL_SECONDS];
    write_json_file(SESSIONS_FILE, $sessions);

    echo json_encode(['token' => $token]);
    exit;
}

if ($action === 'verify') {
    require_admin_auth();
    echo json_encode(['ok' => true]);
    exit;
}

http_response_code(400);
echo json_encode(['error' => 'Invalid action']);
