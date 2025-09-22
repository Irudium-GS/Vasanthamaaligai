<?php
include './config/db.php';
session_start();

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if (!isset($_SESSION['user'])) {
    echo json_encode(["success" => false, "message" => "Not logged in"]);
    exit;
}

$user_id = $_SESSION['user']['id'];
$user_name = $_SESSION['user']['name']; // adjust based on your session data

$sql = "SELECT o.id, o.total_amount, o.status, o.created_at
        FROM orders o
        WHERE o.user_id = ?
        ORDER BY o.created_at DESC";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

$orders = [];
while ($row = $result->fetch_assoc()) {
    $row["total_amount"] = (float)$row["total_amount"];

    // fetch order items
    $items_sql = "SELECT oi.product_id, p.name, oi.quantity, oi.unit_price
                  FROM order_items oi
                  JOIN products p ON oi.product_id = p.id
                  WHERE oi.order_id = ?";
    $items_stmt = $conn->prepare($items_sql);
    $items_stmt->bind_param("i", $row["id"]);
    $items_stmt->execute();
    $items_result = $items_stmt->get_result();
    
    $row["items"] = [];
    while ($item = $items_result->fetch_assoc()) {
        $item["quantity"] = (int)$item["quantity"];
        $item["unit_price"] = (float)$item["unit_price"];
        $row["items"][] = $item;
    }

    $orders[] = $row;
}

echo json_encode([
    "success" => true,
    "user" => ["id" => $user_id, "name" => $user_name],
    "orders" => $orders
]);
