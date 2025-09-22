<?php
include './config/db.php';
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] == "POST") {
  $user_id = $_POST['user_id'];
  $product_id = $_POST['product_id'];

  $stmt = $conn->prepare("INSERT IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)");
  $stmt->bind_param("ii", $user_id, $product_id);

  if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Item added to wishlist"]);
  } else {
    echo json_encode(["status" => "error", "message" => "Failed to add item"]);
  }

  $stmt->close();
}
$conn->close();
?>
