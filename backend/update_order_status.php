<?php
session_start();
require __DIR__ . '/config/db.php'; // this should define $conn

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");

// rest of your code


if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

// Fix keys to match React request
$order_id = intval($data['order_id']);
$order_status = $data['status'];
$payment_status = $data['payment_status'];

// Prepare update query
$stmt = $conn->prepare("UPDATE orders SET status = ?, payment_status = ? WHERE id = ?");
$stmt->bind_param("ssi", $order_status, $payment_status, $order_id);

// Execute and return JSON
if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Order updated successfully"]);
} else {
    echo json_encode(["success" => false, "message" => $conn->error]);
}

$stmt->close();
$conn->close();
?>
