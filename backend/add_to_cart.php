<?php
include './config/db.php';
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] === "POST") {
  $user_id = $_POST['user_id'] ?? null;
  $product_id = $_POST['product_id'] ?? null;
  $quantity = $_POST['quantity'] ?? 1;

  if (!$user_id || !$product_id) {
    echo json_encode(["status" => "error", "message" => "Missing required fields"]);
    exit;
  }

  $stmt = $conn->prepare("INSERT INTO cart_items (user_id, product_id, quantity) 
                          VALUES (?, ?, ?)
                          ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)");
  $stmt->bind_param("iii", $user_id, $product_id, $quantity);

  if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Item added to cart"]);
  } else {
    echo json_encode(["status" => "error", "message" => "Failed to add item"]);
  }

  $stmt->close();
}
$conn->close();
?>
