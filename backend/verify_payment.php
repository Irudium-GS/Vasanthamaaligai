<?php
session_start();

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

require 'config.php';
require 'razorpay-php/Razorpay.php';
use Razorpay\Api\Api;

error_reporting(E_ALL);
ini_set('display_errors', 1);

$raw = file_get_contents('php://input');
file_put_contents("verify_debug.log", date("c")." RAW INPUT: ".$raw."\n", FILE_APPEND);
file_put_contents("verify_debug.log", date("c")." SESSION USER: ".(isset($_SESSION["user"]) ? json_encode($_SESSION["user"]) : "null")."\n", FILE_APPEND);

$input = json_decode($raw, true);

// Razorpay data
$razorpay_order_id = $input['razorpay_order_id'] ?? '';
$razorpay_payment_id = $input['razorpay_payment_id'] ?? '';
$razorpay_signature = $input['razorpay_signature'] ?? '';
$internal_order_id  = $input['internal_order_id'] ?? '';
$amount             = $input['amount'] ?? '';
$currency           = $input['currency'] ?? '';

// ✅ Check if user is logged in (same style as add_address.php)
if (!isset($_SESSION['user'])) {
    echo json_encode(["status" => "error", "message" => "Not logged in"]);
    exit;
}

$user_id = $_SESSION['user']['id'];

try {
    $api = new Api($RAZORPAY_KEY_ID, $RAZORPAY_KEY_SECRET);

    // Verify Razorpay signature
    $api->utility->verifyPaymentSignature([
        'razorpay_order_id' => $razorpay_order_id,
        'razorpay_payment_id' => $razorpay_payment_id,
        'razorpay_signature' => $razorpay_signature
    ]);

    // Insert into payments table
    $stmt = $pdo->prepare("INSERT INTO payments 
        (order_id, user_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, currency, status, payment_method, gateway_response, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())");

    $stmt->execute([
        $internal_order_id,
        $user_id,
        $razorpay_order_id,
        $razorpay_payment_id,
        $razorpay_signature,
        $amount,
        $currency,
        'success',
        'razorpay',
        json_encode($input)
    ]);

    // Update order status
    $pdo->prepare("UPDATE orders SET status='completed', payment_status='paid' WHERE id=?")
        ->execute([$internal_order_id]);

    echo json_encode(["status" => "success"]);
} catch (\Exception $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
