<?php
include './config/db.php';
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] == "POST") {
  $id = $_POST['id'];

  $stmt = $conn->prepare("DELETE FROM users WHERE id=?");
  $stmt->bind_param("i", $id);

  if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Account deleted successfully."]);
  } else {
    echo json_encode(["status" => "error", "message" => "Failed to delete account."]);
  }

  $stmt->close();
}
$conn->close();
?>
