<?php
include './config/db.php';
session_start();

// ✅ CORS Headers
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

$user_id = $_GET['user_id'] ?? null;

if (!$user_id) {
    echo json_encode(["status" => "error", "message" => "User ID is required"]);
    exit;
}

$sql = "SELECT wi.*, 
               p.id AS product_id, 
               p.name, 
               p.slug, 
               p.description, 
               p.short_description, 
               p.price, 
               p.compare_price, 
               p.stock_quantity, 
               p.images
        FROM wishlist_items wi
        JOIN products p ON wi.product_id = p.id
        WHERE wi.user_id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

$wishlist = [];

while ($row = $result->fetch_assoc()) {
    $images = json_decode($row['images'], true);
    $wishlist[] = [
        "id" => $row['id'],
        "user_id" => $row['user_id'],
        "product_id" => $row['product_id'],
        "created_at" => $row['created_at'],
        "product" => [
            "id" => (string) $row['product_id'],
            "name" => $row['name'],
            "slug" => $row['slug'],
            "description" => $row['description'],
            "short_description" => $row['short_description'],
            "price" => floatval($row['price']),
            "compare_price" => floatval($row['compare_price']),
            "stock" => intval($row['stock_quantity']),
            "discountPercentage" => $row['compare_price'] > 0
                ? round((($row['compare_price'] - $row['price']) / $row['compare_price']) * 100, 2)
                : 0,
            "image" => $images[0] ?? "",
            "features" => [], // Optional, fill if needed
            "rating" => 4.5,  // Optional, dummy rating
            "ratingCount" => 25, // Optional
            "sku" => "SKU-001",  // Optional
            "category" => "",
            "categoryId" => "",
            "weight" => 0,
            "dimensions" => [
                "length" => 0,
                "width" => 0,
                "height" => 0,
            ],
            "isFeatured" => false
        ]
    ];
}

echo json_encode($wishlist);
$stmt->close();
$conn->close();
