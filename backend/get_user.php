<?php
// backend/get_users.php
require './config/db.php';
session_start();

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Content-Type: application/json");

// ✅ Preflight request (OPTIONS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// ✅ Only admin can access
if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
    echo json_encode(["status" => "error", "message" => "Unauthorized"]);
    exit;
}

$currentUserId = intval($_SESSION['user']['id']); // get logged in user id

$sql = "SELECT id, name, email, phone, address, city, state, postal_code, country, role, is_active, avatar_url, last_login_at, created_at, updated_at 
        FROM users 
        WHERE id != ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $currentUserId);
$stmt->execute();
$result = $stmt->get_result();

$users = [];
while ($row = $result->fetch_assoc()) {
    // Normalize is_active as integer
    $row['is_active'] = (int)$row['is_active'];
    $users[] = $row;
}

echo json_encode(["status" => "success", "users" => $users]);
