<?php
include './config/db.php';
session_start();

// ✅ CORS Headers
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

// ✅ Preflight request (OPTIONS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// ✅ Admin check
if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
    echo json_encode(["status" => "error", "message" => "Unauthorized"]);
    exit;
}

// ✅ Get input
$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['id'])) {
    echo json_encode(["status" => "error", "message" => "User ID required"]);
    exit;
}

$id = intval($data['id']);

// ✅ Build dynamic query based on fields provided
$fields = [];
$params = [];
$types = "";

// Name
if (isset($data['name'])) {
    $fields[] = "name=?";
    $params[] = $data['name'];
    $types .= "s";
}
// Email
if (isset($data['email'])) {
    $fields[] = "email=?";
    $params[] = $data['email'];
    $types .= "s";
}
// Phone
if (isset($data['phone'])) {
    $fields[] = "phone=?";
    $params[] = $data['phone'];
    $types .= "s";
}
// Address
if (isset($data['address'])) {
    $fields[] = "address=?";
    $params[] = $data['address'];
    $types .= "s";
}
// City
if (isset($data['city'])) {
    $fields[] = "city=?";
    $params[] = $data['city'];
    $types .= "s";
}
// State
if (isset($data['state'])) {
    $fields[] = "state=?";
    $params[] = $data['state'];
    $types .= "s";
}
// Postal Code
if (isset($data['postal_code'])) {
    $fields[] = "postal_code=?";
    $params[] = $data['postal_code'];
    $types .= "s";
}
// Country
if (isset($data['country'])) {
    $fields[] = "country=?";
    $params[] = $data['country'];
    $types .= "s";
}
// Role
if (isset($data['role'])) {
    $fields[] = "role=?";
    $params[] = $data['role'];
    $types .= "s";
}
// Active Status
if (isset($data['is_active'])) {
    $fields[] = "is_active=?";
    $params[] = intval($data['is_active']);
    $types .= "i";
}


if (empty($fields)) {
    echo json_encode(["status" => "error", "message" => "No fields to update"]);
    exit;
}

// ✅ Prepare SQL
$sql = "UPDATE users SET " . implode(", ", $fields) . " WHERE id=?";
$params[] = $id;
$types .= "i";

$stmt = $conn->prepare($sql);
$stmt->bind_param($types, ...$params);

// ✅ Execute
if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "User updated"]);
} else {
    echo json_encode(["status" => "error", "message" => $stmt->error]);
}
