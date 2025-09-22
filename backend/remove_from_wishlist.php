<?php
include './config/db.php';

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $user_id = $_POST['user_id'] ?? null;
    $product_id = $_POST['product_id'] ?? null;

    if (!$user_id || !$product_id) {
        echo json_encode(["status" => "error", "message" => "User ID and Product ID are required"]);
        exit;
    }

    $stmt = $conn->prepare("DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?");
    $stmt->bind_param("ii", $user_id, $product_id);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Item removed from wishlist"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to remove item"]);
    }

    $stmt->close();
}
$conn->close();
