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
  $quantity = $_POST['quantity'] ?? null;

  if (!$user_id || !$product_id || $quantity === null) {
    echo json_encode(["status" => "error", "message" => "Missing required fields"]);
    exit;
  }

  $stmt = $conn->prepare("UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?");
  $stmt->bind_param("iii", $quantity, $user_id, $product_id);

  if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Cart quantity updated"]);
  } else {
    echo json_encode(["status" => "error", "message" => "Failed to update quantity"]);
  }

  $stmt->close();
}
$conn->close();
?>
