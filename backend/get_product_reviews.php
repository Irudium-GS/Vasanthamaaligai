<?php
include './config/db.php';
session_start();

// Allow CORS from your frontend
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");
if (!isset($_GET['product_id'])) {
    echo json_encode([
        "summary" => ["avg" => 0, "total" => 0, "breakdown" => [0, 0, 0, 0, 0]],
        "reviews" => []
    ]);
    exit;
}

$productId = intval($_GET['product_id']);

// Get all approved reviews for the product
$stmt = $conn->prepare("
    SELECT r.id, r.user_id, r.rating, r.title, r.comment, r.created_at, u.name AS user_name
    FROM reviews r
    LEFT JOIN users u ON r.user_id = u.id
    WHERE r.product_id = ? AND r.is_approved = 0
    ORDER BY r.created_at DESC
");
$stmt->bind_param("i", $productId);
$stmt->execute();
$result = $stmt->get_result();

$reviews = [];
$breakdown = [0, 0, 0, 0, 0];
$totalRating = 0;

while ($row = $result->fetch_assoc()) {
    $reviews[] = $row;
    $rating = intval($row['rating']);
    $totalRating += $rating;
    if ($rating >= 1 && $rating <= 5) $breakdown[$rating - 1]++;
}

$totalReviews = count($reviews);
$avgRating = $totalReviews ? round($totalRating / $totalReviews, 2) : 0;

// Return JSON
echo json_encode([
    "summary" => [
        "avg" => $avgRating,
        "total" => $totalReviews,
        "breakdown" => array_reverse($breakdown) // optional: show 5→1 stars
    ],
    "reviews" => $reviews
]);
