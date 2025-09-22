<?php
// require 'config.php'; // Your DB + Razorpay keys
// require 'vendor/autoload.php'; // Composer Razorpay SDK

// use Razorpay\Api\Api;

// header('Content-Type: application/json');

// session_start();
// $user_id = $_SESSION['user_id'] ?? null;

// if (!$user_id) {
//     echo json_encode(['error' => 'User not logged in']);
//     exit;
// }

// $data = json_decode(file_get_contents('php://input'), true);
// $amount = $data['amount'] ?? 0; // in rupees
// $orderItems = $data['orderItems'] ?? [];

// if ($amount <= 0) {
//     echo json_encode(['error' => 'Invalid amount']);
//     exit;
// }

// $api = new Api('YOUR_RAZORPAY_KEY_ID', 'YOUR_RAZORPAY_KEY_SECRET');

// // Convert amount to paise
// $razorpayAmount = $amount * 100;

// $order = $api->order->create([
//     'receipt' => 'order_rcpt_' . time(),
//     'amount' => $razorpayAmount,
//     'currency' => 'INR',
//     'payment_capture' => 1
// ]);

// // Insert order into orders table with status 'pending'
// $order_number = 'ORD-' . time();
// $stmt = $conn->prepare("INSERT INTO orders (user_id, order_number, status, payment_status, subtotal, total_amount, currency, created_at, updated_at) VALUES (?, ?, 'pending', 'pending', ?, ?, 'INR', NOW(), NOW())");
// $subtotal = $amount;
// $total = $amount;
// $stmt->bind_param("isdd", $user_id, $order_number, $subtotal, $total);
// $stmt->execute();
// $order_id = $stmt->insert_id;

// $response = [
//     'order_id' => $order['id'],
//     'key' => 'YOUR_RAZORPAY_KEY_ID',
//     'amount' => $razorpayAmount,
//     'currency' => 'INR',
//     'order_db_id' => $order_id
// ];

// echo json_encode($response);


// backend/create_paymentorder.php
session_start();
require __DIR__ . '/config/db.php';      // sets $conn (mysqli)
require __DIR__ . '/vendor/autoload.php'; // composer autoload for Razorpay SDK
use Razorpay\Api\Api;

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// check login
if (!isset($_SESSION['user']) || !isset($_SESSION['user']['id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Not logged in']);
    exit;
}
$user_id = intval($_SESSION['user']['id']);

// read input
$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid input']);
    exit;
}

$amount = floatval($input['amount'] ?? 0); // in rupees (frontend should send rupees)
$orderItems = $input['items'] ?? []; // array of {product_id, quantity, price}

if ($amount <= 0) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid amount']);
    exit;
}

// RAZORPAY KEYS — put your real keys here or use a secure config file
$keyId = 'rzp_test_R8DY6cwldl1SNv';
$keySecret = 'BxgnUepZlQqjwuut0L46C9i2'; // replace with your real secret

try {
    $api = new Api($keyId, $keySecret);

    // create razorpay order (amount in paise)
    $razorAmount = intval(round($amount * 100)); // careful: convert rupees->paise
    $razorOrder = $api->order->create([
        'receipt' => 'rcpt_' . time(),
        'amount' => $razorAmount,
        'currency' => 'INR',
        'payment_capture' => 1
    ]);

    // create order in DB (status pending)
    $order_number = 'ORD-' . time();
    $stmt = $conn->prepare("INSERT INTO orders (user_id, order_number, status, payment_status, subtotal, total_amount, currency, created_at, updated_at) VALUES (?, ?, 'pending', 'pending', ?, ?, 'INR', NOW(), NOW())");
    if (!$stmt) {
        throw new Exception("DB prepare failed (orders): " . $conn->error);
    }
    $subtotal = floatval($input['subtotal'] ?? $amount);
    $total = floatval($amount);
    $stmt->bind_param("isdd", $user_id, $order_number, $subtotal, $total);
    if (!$stmt->execute()) {
        throw new Exception("DB execute failed (orders): " . $stmt->error);
    }
    $order_db_id = $stmt->insert_id;
    $stmt->close();

    // insert order_items if provided
    if (is_array($orderItems) && count($orderItems) > 0) {
        $stmtItem = $conn->prepare("INSERT INTO order_items (order_id, product_id, product_name, product_sku, quantity, unit_price, total_price, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())");
        if (!$stmtItem) {
            throw new Exception("DB prepare failed (order_items): " . $conn->error);
        }

        foreach ($orderItems as $it) {
            $product_id = intval($it['product_id'] ?? 0);
            $quantity = intval($it['quantity'] ?? 1);
            $unit_price = floatval($it['price'] ?? 0);
            $total_price = $unit_price * $quantity;

            // Try to fetch product name/sku for denormalization (optional)
            $product_name = '';
            $product_sku = '';
            if ($product_id > 0) {
                $pRes = $conn->query("SELECT name, sku FROM products WHERE id = " . $product_id . " LIMIT 1");
                if ($pRes && $pRes->num_rows) {
                    $pRow = $pRes->fetch_assoc();
                    $product_name = $pRow['name'];
                    $product_sku = $pRow['sku'];
                }
            }

            $stmtItem->bind_param("iissidd", $order_db_id, $product_id, $product_name, $product_sku, $quantity, $unit_price, $total_price);
            if (!$stmtItem->execute()) {
                // don't fail whole order if one item fails, but log
                file_put_contents(__DIR__.'/create_order_errors.log', "Failed to insert item: " . $stmtItem->error . PHP_EOL, FILE_APPEND);
            }
        }
        $stmtItem->close();
    }

    // Return razorpay order id + also our DB order id (order_db_id)
    echo json_encode([
        'status' => 'success',
        'order_id' => $razorOrder['id'],
        'amount' => $razorOrder['amount'],
        'currency' => $razorOrder['currency'],
        'key' => $keyId,
        'order_db_id' => $order_db_id
    ]);
    exit;
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    exit;
}
