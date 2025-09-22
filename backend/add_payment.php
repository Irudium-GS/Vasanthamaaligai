//< ?php
// session_start();
// include './config/db.php';

// header("Access-Control-Allow-Origin: http://localhost:5173");
// header("Access-Control-Allow-Credentials: true");
// header("Content-Type: application/json");

// $data = json_decode(file_get_contents("php://input"), true);

// if (!isset($_SESSION['user'])) {
//     echo json_encode(["status" => "error", "message" => "Not logged in"]);
//     exit;
// }

// $user_id = $_SESSION['user']['id'];

// $stmt = $conn->prepare("
// INSERT INTO payments 
// (order_id, user_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, currency, status) 
// VALUES (?, ?, ?, ?, ?, ?, ?, ?)
// ");

// $stmt->bind_param(
//     "iissdsss",
//     $data['order_id'],
//     $user_id,
//     $data['razorpay_order_id'],
//     $data['razorpay_payment_id'],
//     $data['razorpay_signature'],
//     $data['amount'],
//     $data['currency'],
//     $data['status']
// );

// if ($stmt->execute()) {
//     echo json_encode(["status" => "success", "message" => "Payment saved"]);
// } else {
//     echo json_encode(["status" => "error", "message" => "Failed to save payment"]);
// }

<?php
// backend/add_payment.php
require './config/db.php';
session_start();

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

$input = json_decode(file_get_contents("php://input"), true);
if (!$input) { echo json_encode(["status"=>"error", "message"=>"Invalid input"]); exit; }

$user_id = null;
if (isset($_SESSION['user']) && isset($_SESSION['user']['id'])) $user_id = intval($_SESSION['user']['id']);
elseif (isset($_SESSION['user_id'])) $user_id = intval($_SESSION['user_id']);
if (!$user_id) { echo json_encode(["status"=>"error","message"=>"Not logged in"]); exit; }

$order_id = intval($input['order_id'] ?? 0);
$razorpay_order_id = $input['razorpay_order_id'] ?? '';
$razorpay_payment_id = $input['razorpay_payment_id'] ?? '';
$razorpay_signature = $input['razorpay_signature'] ?? '';
$amount = floatval($input['amount'] ?? 0);
$currency = $input['currency'] ?? 'INR';
$status = $input['status'] ?? 'captured';

$stmt = $conn->prepare("INSERT INTO payments (order_id, user_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, currency, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
$stmt->bind_param("iissdsss", $order_id, $user_id, $razorpay_order_id, $razorpay_payment_id, $razorpay_signature, $amount, $currency, $status);
if ($stmt->execute()) {
    echo json_encode(["status"=>"success","message"=>"Payment saved"]);
} else {
    echo json_encode(["status"=>"error","message"=>"Failed to save payment: " . $stmt->error]);
}
exit;
