<?php
include './config/db.php';

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json");

// Query products with category join
$query = "
  SELECT 
    p.id, p.name, p.slug, p.description, p.short_description, 
    p.price, p.compare_price, p.cost_price, 
    p.stock_quantity, p.images, 
    p.length, p.width, p.height,
    p.sku, p.barcode, p.weight,
    p.is_featured, p.is_active,
    p.tags,
    c.name AS category_name, c.id AS category_id
  FROM products p
  LEFT JOIN categories c ON p.category_id = c.id
  WHERE p.is_active = 1
  ORDER BY p.id DESC
";

$result = $conn->query($query);

$products = [];

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        // Decode images JSON safely
        $images = [];
        if (!empty($row['images'])) {
            $decoded = json_decode($row['images'], true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $images = $decoded;
            }
        }

        // Decode tags JSON safely
        $tags = [];
        if (!empty($row['tags'])) {
            $decodedTags = json_decode($row['tags'], true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decodedTags)) {
                $tags = $decodedTags;
            }
        }

        $products[] = [
            "id" => (int)$row['id'],
            "name" => $row['name'],
            "slug" => $row['slug'],
            "description" => $row['description'],
            "short_description" => $row['short_description'],
            "price" => floatval($row['price']),
            "compare_price" => floatval($row['compare_price'] ?? 0),
            "cost_price" => floatval($row['cost_price'] ?? 0),
            "categoryId" => $row['category_id'] ?? '',
            "category" => $row['category_name'] ?? '',
            "image" => $images[0] ?? '',
            "images" => $images,
            "stock_quantity" => intval($row['stock_quantity'] ?? 0),
            "sku" => $row['sku'] ?? '',
            "barcode" => $row['barcode'] ?? '',
            "weight" => floatval($row['weight'] ?? 0),
            "length" => floatval($row['length'] ?? 0),
            "width" => floatval($row['width'] ?? 0),
            "height" => floatval($row['height'] ?? 0),
            "tags" => $tags,
            "rating" => 0,
            "ratingCount" => 0,
            "discountPercentage" => ($row['compare_price'] > 0) 
                ? round((($row['compare_price'] - $row['price']) / $row['compare_price']) * 100, 2)
                : 0,
            "isFeatured" => (bool)$row['is_featured'],
            "isActive" => (bool)$row['is_active']
        ];
    }
}

echo json_encode($products);
$conn->close();
