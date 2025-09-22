<?php
include './config/db.php';
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] === "POST") {
  $user_id = $_POST['user_id'] ?? null;

  if (!$user_id) {
    echo json_encode(["status" => "error", "message" => "Missing user_id"]);
    exit;
  }

  $stmt = $conn->prepare("DELETE FROM cart_items WHERE user_id = ?");
  $stmt->bind_param("i", $user_id);

  if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Cart cleared"]);
  } else {
    echo json_encode(["status" => "error", "message" => "Failed to clear cart"]);
  }

  $stmt->close();
}
$conn->close();
?>
