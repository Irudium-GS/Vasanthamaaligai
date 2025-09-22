<?php
include './config/db.php';
session_start();

// Allow CORS from your frontend
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$userId = $_SESSION['user']['id'] ?? null;

if (!$userId) {
    echo json_encode(["success" => false, "message" => "You must be logged in to submit a review."]);
    exit;
}


// Get POST data
$data = json_decode(file_get_contents("php://input"), true);
$productId = intval($data['product_id'] ?? 0);
$rating = intval($data['rating'] ?? 0);
$title = trim($data['title'] ?? '');
$comment = trim($data['comment'] ?? '');

if (!$productId || !$rating || $rating < 1 || $rating > 5) {
    echo json_encode(["success" => false, "message" => "Invalid review data."]);
    exit;
}

// Insert review (default is_verified = 0, is_approved = 0)
$stmt = $conn->prepare("
    INSERT INTO reviews (user_id, product_id, rating, title, comment, is_verified, is_approved, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 0, 0, NOW(), NOW())
");
$stmt->bind_param("iiiss", $userId, $productId, $rating, $title, $comment);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Review submitted successfully. Awaiting approval."]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to submit review."]);
}
