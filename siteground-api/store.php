<?php
require_once __DIR__ . '/config.php';
send_cors_headers();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (!file_exists(STORE_FILE)) {
        http_response_code(404);
        echo json_encode(['error' => 'Store not initialized yet. Save from Admin Panel or import JSON.']);
        exit;
    }
    echo file_get_contents(STORE_FILE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require_admin_auth();
    $payload = json_decode(file_get_contents('php://input') ?: '', true);
    if (!is_array($payload) || !isset($payload['settings'], $payload['products'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid store payload']);
        exit;
    }
    $payload['updatedAt'] = gmdate('c');
    if (!write_json_file(STORE_FILE, $payload)) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to write store data. Check folder permissions.']);
        exit;
    }
    echo json_encode(['ok' => true, 'updatedAt' => $payload['updatedAt']]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
