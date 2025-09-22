<?php
session_start();
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");

require_once 'db.php'; // ✅ $pdo connection
require 'vendor/autoload.php';

use Razorpay\Api\Api;
use Razorpay\Api\Errors\SignatureVerificationError;

// ✅ Check if user is logged in
if (!isset($_SESSION['user']['id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Not logged in']);
    exit;
}

$input = json_decode(file_get_contents("php://input"), true);
$user_id = intval($_SESSION['user']['id']);

$razorpay_order_id   = $input['razorpay_order_id'] ?? '';
$razorpay_payment_id = $input['razorpay_payment_id'] ?? '';
$razorpay_signature  = $input['razorpay_signature'] ?? '';
$currency            = $input['currency'] ?? "INR";
$address_id          = $input['address_id'] ?? null;

// ✅ Cart: array of products
$order_items = $input['order_items'] ?? null;

// ✅ Buy Now: single product
$product_id   = $input['product_id'] ?? null;
$product_name = $input['product_name'] ?? null;
$product_sku  = $input['product_sku'] ?? null;
$quantity     = $input['quantity'] ?? null;
$amount       = $input['amount'] ?? null;

if ((!$order_items && !$product_id) || !$razorpay_order_id || !$razorpay_payment_id || !$razorpay_signature || !$address_id) {
    echo json_encode(['status' => 'error', 'message' => 'Missing required fields']);
    exit;
}

// ✅ Razorpay test keys
$razorpayKeyId     = 'rzp_test_R8DY6cwldl1SNv';
$razorpayKeySecret = 'BxgnUepZlQqjwuut0L46C9i2';

$api = new Api($razorpayKeyId, $razorpayKeySecret);

try {
    // 1️⃣ Verify payment signature
    $attributes = [
        'razorpay_order_id' => $razorpay_order_id,
        'razorpay_payment_id' => $razorpay_payment_id,
        'razorpay_signature' => $razorpay_signature
    ];
    $api->utility->verifyPaymentSignature($attributes);

    // 2️⃣ Get address
    $stmt = $pdo->prepare("SELECT * FROM addresses WHERE id = ? AND user_id = ?");
    $stmt->execute([$address_id, $user_id]);
    $address = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$address) {
        throw new Exception("Address not found");
    }

    $shipping_address = json_encode([
        'door_no' => $address['door_no'],
        'street_name' => $address['street_name'],
        'landmark' => $address['landmark'],
        'city' => $address['city'],
        'district' => $address['district'],
        'state' => $address['state'],
        'pin_code' => $address['pin_code']
    ]);
    $billing_address = $shipping_address;

    $pdo->beginTransaction();

    // ✅ Calculate totals
    $subtotal = 0;
    if ($order_items) {
        foreach ($order_items as $item) {
            $subtotal += $item['price'] * $item['quantity'];
        }
    } else {
        $subtotal = $amount * $quantity;
    }

    $shipping = ($subtotal > 5000) ? 0 : 99;
    $total_amount = $subtotal + $shipping;

    // 3️⃣ Insert into orders
    $order_number = "ORD" . time();
    $stmt = $pdo->prepare("INSERT INTO orders 
        (user_id, order_number, status, payment_status, subtotal, total_amount, currency, shipping_address, billing_address, created_at, updated_at) 
        VALUES (?, ?, 'completed', 'paid', ?, ?, ?, ?, ?, NOW(), NOW())");
    $stmt->execute([$user_id, $order_number, $subtotal, $total_amount, $currency, $shipping_address, $billing_address]);
    $order_id = $pdo->lastInsertId();

    // 4️⃣ Insert payment
    $stmt = $pdo->prepare("INSERT INTO payments 
        (order_id, user_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, currency, status, payment_method, gateway_response, created_at, updated_at) 
        VALUES (?, ?, ?, ?, ?, ?, ?, 'success', 'razorpay', ?, NOW(), NOW())");
    $gateway_response = json_encode($attributes);
    $stmt->execute([$order_id, $user_id, $razorpay_order_id, $razorpay_payment_id, $razorpay_signature, $total_amount, $currency, $gateway_response]);

    // 5️⃣ Insert order_items
    if ($order_items) {
        $stmt = $pdo->prepare("INSERT INTO order_items 
            (order_id, product_id, product_name, product_sku, quantity, unit_price, total_price, created_at, updated_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())");
        foreach ($order_items as $item) {
            $stmt->execute([
                $order_id,
                $item['product_id'],
                $item['product_name'],
                $item['product_sku'] ?? null,
                $item['quantity'],
                $item['price'],
                $item['price'] * $item['quantity']
            ]);
        }
    } else {
        $stmt = $pdo->prepare("INSERT INTO order_items 
            (order_id, product_id, product_name, product_sku, quantity, unit_price, total_price, created_at, updated_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())");
        $stmt->execute([$order_id, $product_id, $product_name, $product_sku, $quantity, $amount, $amount * $quantity]);
    }

    $pdo->commit();

    echo json_encode(["status" => "success", "order_id" => $order_id]);

} catch (SignatureVerificationError $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    echo json_encode(["status" => "error", "message" => "Payment signature verification failed: " . $e->getMessage()]);
} catch (Exception $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
