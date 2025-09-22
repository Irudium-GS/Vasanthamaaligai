<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

require 'vendor/autoload.php';  // Razorpay SDK
use Razorpay\Api\Api;

// 🔑 Put your real Razorpay keys
$keyId = "rzp_test_R8DY6cwldl1SNv";
$keySecret = "BxgnUepZlQqjwuut0L46C9i2";

$input = json_decode(file_get_contents("php://input"), true);

if (!$input || !isset($input['amount'])) {
    echo json_encode(["status" => "error", "message" => "Invalid request"]);
    exit;
}

try {
    $api = new Api($keyId, $keySecret);

    // Amount must be in paise
    $order = $api->order->create([
        'receipt' => 'order_rcptid_' . time(),
        'amount' => intval($input['amount']),  // frontend should already send *100
        'currency' => 'INR',
        'payment_capture' => 1
    ]);

    echo json_encode([
        "order_id" => $order['id'],
        "amount"   => $order['amount'],
        "currency" => $order['currency'],
        "key"      => $keyId
    ]);
} catch (Exception $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}

