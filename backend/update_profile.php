<?php
include './config/db.php';
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] == "POST") {
  $id = $_POST['id'];
  $name = $_POST['name'];
  $phone = $_POST['phone'];
  $address = $_POST['address'];
  $city = $_POST['city'];
  $state = $_POST['state'];
  $postal_code = $_POST['postal_code'];
  $country = $_POST['country'];

  $stmt = $conn->prepare("UPDATE users SET name=?, phone=?, address=?, city=?, state=?, postal_code=?, country=? WHERE id=?");
  $stmt->bind_param("sssssssi", $name, $phone, $address, $city, $state, $postal_code, $country, $id);

  if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Profile updated successfully."]);
  } else {
    echo json_encode(["status" => "error", "message" => "Failed to update profile."]);
  }

  $stmt->close();
}
$conn->close();
?>
