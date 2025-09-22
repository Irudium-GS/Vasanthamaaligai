<?php
include './config/db.php';
session_start();

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

if (!isset($_GET['id'])) {
    echo json_encode(["success" => false, "message" => "Order ID required"]);
    exit;
}

$orderId = intval($_GET['id']);

// Get order
$stmt = $conn->prepare("SELECT * FROM orders WHERE id = ?");
$stmt->bind_param("i", $orderId);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(["success" => false, "message" => "Order not found"]);
    exit;
}

$order = $result->fetch_assoc();

// Decode JSON addresses
$order['shipping_address'] = $order['shipping_address'] 
    ? json_decode($order['shipping_address'], true) 
    : null;

$order['billing_address'] = $order['billing_address'] 
    ? json_decode($order['billing_address'], true) 
    : null;

// Get items
$itemStmt = $conn->prepare("
    SELECT 
        p.name as product_name, 
        oi.quantity, 
        oi.unit_price, 
        (oi.quantity * oi.unit_price) as subtotal
    FROM order_items oi 
    JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = ?
");
$itemStmt->bind_param("i", $orderId);
$itemStmt->execute();
$itemResult = $itemStmt->get_result();

$items = [];
$subtotal = 0;
while ($row = $itemResult->fetch_assoc()) {
    $items[] = $row;
    $subtotal += $row['subtotal'];
}

// Calculate shipping
$shipping_amount = ($subtotal >= 5000) ? 0 : 99;

// Add shipping + recalc total
$order['subtotal'] = number_format($subtotal, 2, '.', '');
$order['shipping_amount'] = number_format($shipping_amount, 2, '.', '');
$order['total_amount'] = number_format($subtotal + $shipping_amount, 2, '.', '');

// Attach items
$order['items'] = $items;

echo json_encode(["success" => true, "order" => $order]);
