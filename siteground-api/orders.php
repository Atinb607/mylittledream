<?php
require_once __DIR__ . '/config.php';
send_cors_headers();

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

function generate_unique_order_id(array $orders, string $preferred = ''): string {
    $existing = [];
    foreach ($orders as $o) {
        $existing[strtoupper(trim($o['id'] ?? ''))] = true;
    }
    $cleanPreferred = strtoupper(trim($preferred));
    if ($cleanPreferred !== '' && !isset($existing[$cleanPreferred])) {
        return $cleanPreferred;
    }
    $year = gmdate('Y');
    do {
        $candidate = 'MLD-' . $year . '-' . strtoupper(bin2hex(random_bytes(3)));
    } while (isset($existing[$candidate]));
    return $candidate;
}

function to_public_tracked_order(array $order): array {
    $items = [];
    foreach (($order['items'] ?? []) as $item) {
        $items[] = [
            'name' => $item['name'] ?? '',
            'colorName' => $item['colorName'] ?? '',
            'colorHex' => $item['colorHex'] ?? '',
            'quantity' => $item['quantity'] ?? 1,
            'price' => $item['price'] ?? 0,
        ];
    }
    return [
        'id' => $order['id'] ?? '',
        'createdAt' => $order['createdAt'] ?? '',
        'updatedAt' => $order['updatedAt'] ?? null,
        'city' => $order['customer']['city'] ?? '',
        'state' => $order['customer']['state'] ?? '',
        'pincode' => $order['customer']['pincode'] ?? '',
        'items' => $items,
        'total' => $order['total'] ?? 0,
        'paymentMethod' => $order['paymentMethod'] ?? 'COD',
        'paymentStatus' => $order['paymentStatus'] ?? 'COD_PENDING',
        'orderStatus' => $order['orderStatus'] ?? 'NEW',
        'courierName' => $order['courierName'] ?? null,
        'trackingNumber' => $order['trackingNumber'] ?? null,
        'trackingUrl' => $order['trackingUrl'] ?? null,
        'publicStatusNote' => $order['publicStatusNote'] ?? null,
    ];
}

// Public Track Order lookup — REQUIRES Order ID, Phone Number, AND Email Address
if ($method === 'GET' && $action === 'track') {
    $id = strtoupper(trim($_GET['id'] ?? ''));
    $phone = substr(preg_replace('/\D/', '', $_GET['phone'] ?? ''), -10);
    $email = strtolower(trim($_GET['email'] ?? ''));

    if ($id === '' || strlen($phone) !== 10 || $email === '') {
        http_response_code(400);
        echo json_encode(['error' => 'Order ID, 10-digit phone, and email are all required']);
        exit;
    }

    $orders = read_json_file(ORDERS_FILE, []);
    foreach ($orders as $order) {
        $orderId = strtoupper(trim($order['id'] ?? ''));
        $orderPhone = substr(preg_replace('/\D/', '', $order['customer']['phone'] ?? ''), -10);
        $orderEmail = strtolower(trim($order['customer']['email'] ?? ''));
        if ($orderId === $id && $orderPhone === $phone && $orderEmail === $email) {
            echo json_encode(['order' => to_public_tracked_order($order)]);
            exit;
        }
    }
    echo json_encode(['order' => null]);
    exit;
}

// Public New Order submission (COD or Scan UPI QR confirmation)
if ($method === 'POST') {
    $order = json_decode(file_get_contents('php://input') ?: '', true);
    if (
        !is_array($order) ||
        empty($order['customer']['phone']) ||
        empty($order['customer']['email']) ||
        empty($order['items'])
    ) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid order payload']);
        exit;
    }

    $orders = read_json_file(ORDERS_FILE, []);
    $now = gmdate('c');
    $order['id'] = generate_unique_order_id($orders, (string)($order['id'] ?? ''));
    $order['createdAt'] = $now;
    $order['updatedAt'] = $now;
    $isUpi = ($order['paymentMethod'] ?? 'COD') === 'UPI_QR';
    $order['paymentStatus'] = $isUpi ? 'PENDING_VERIFICATION' : 'COD_PENDING';
    $order['orderStatus'] = $isUpi ? 'PENDING_PAYMENT_CHECK' : 'NEW';
    unset($order['adminNotes']);

    array_unshift($orders, $order);

    if (!write_json_file(ORDERS_FILE, $orders)) {
        http_response_code(500);
        echo json_encode(['error' => 'Could not save order']);
        exit;
    }

    // TODO: Future Email Triggering hookup (e.g. PHPMailer / SiteGround SMTP / Resend API)
    // send_order_notification_email($order);

    echo json_encode(['ok' => true, 'order' => $order]);
    exit;
}

// Admin-only endpoints (separate admin.mylittledream.in origin)
require_admin_auth();

if ($method === 'GET') {
    $orders = read_json_file(ORDERS_FILE, []);
    echo json_encode(['orders' => $orders]);
    exit;
}

if ($method === 'PUT') {
    $updated = json_decode(file_get_contents('php://input') ?: '', true);
    if (!is_array($updated) || empty($updated['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid order update']);
        exit;
    }
    $orders = read_json_file(ORDERS_FILE, []);
    $found = false;
    $savedOrder = null;
    foreach ($orders as $i => $existing) {
        if (($existing['id'] ?? '') === $updated['id']) {
            $merged = array_merge($existing, $updated);
            $merged['updatedAt'] = gmdate('c');
            $orders[$i] = $merged;
            $savedOrder = $merged;
            $found = true;
            break;
        }
    }
    if (!$found) {
        http_response_code(404);
        echo json_encode(['error' => 'Order not found']);
        exit;
    }
    write_json_file(ORDERS_FILE, $orders);
    echo json_encode(['ok' => true, 'order' => $savedOrder]);
    exit;
}

if ($method === 'DELETE') {
    $id = trim($_GET['id'] ?? '');
    $orders = read_json_file(ORDERS_FILE, []);
    $orders = array_values(array_filter($orders, fn($o) => ($o['id'] ?? '') !== $id));
    write_json_file(ORDERS_FILE, $orders);
    echo json_encode(['ok' => true]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
