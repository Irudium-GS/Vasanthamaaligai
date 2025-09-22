<?php
session_start();
require __DIR__ . '/config/db.php';

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if (!isset($_GET['id'])) {
    echo json_encode(["error" => "Product ID is required"]);
    http_response_code(400);
    exit;
}

$id = intval($_GET['id']);

// ✅ JOIN with categories to get category name also
$query = "
    SELECT p.*, c.id AS categoryId, c.name AS category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.id = $id
";

$result = $conn->query($query);

if ($result->num_rows === 0) {
    echo json_encode(["error" => "Product not found"]);
    http_response_code(404);
    exit;
}

$row = $result->fetch_assoc();

// ✅ Decode JSON fields
$images = !empty($row['images']) ? json_decode($row['images'], true) : [];
$tags = !empty($row['tags']) ? json_decode($row['tags'], true) : [];

$product = [
    "id" => $row['id'],
    "name" => $row['name'],
    "description" => $row['description'],
    "short_description" => $row['short_description'],
    "price" => $row['price'],
    "compare_price" => $row['compare_price'],
    "cost_price" => $row['cost_price'],
    "category_id" => $row['category_id'],
    "category_name" => $row['category_name'] ?? '', // if you join categories
    "sku" => $row['sku'],
    "barcode" => $row['barcode'],
    "images" => $images,
    "tags" => $tags,
    "weight" => $row['weight'],
    "length" => $row['length'],
    "width" => $row['width'],
    "height" => $row['height'],
    "stock_quantity" => $row['stock_quantity'],
    "is_active" => $row['is_active'],
    "is_featured" => $row['is_featured'],
    "meta_title" => $row['meta_title'],
    "meta_description" => $row['meta_description'],
    "created_at" => $row['created_at'],
    "updated_at" => $row['updated_at']
];



echo json_encode($product);
$conn->close();
