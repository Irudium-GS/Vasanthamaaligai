<?php
include './config/db.php';
session_start();

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(200);
  exit;
}

// ✅ Only admin can update
if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
  http_response_code(403);
  echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
  exit;
}

// ✅ Get product ID
$id = $_GET['id'] ?? null;
if (!$id) {
  echo json_encode(['status' => 'error', 'message' => 'Missing product ID']);
  exit;
}

// ✅ Decode data
$data = json_decode(file_get_contents("php://input"), true);
if (!$data) {
  echo json_encode(['status' => 'error', 'message' => 'Invalid JSON']);
  exit;
}

// ✅ Extract updated fields
$name         = $data['name'] ?? '';
$description  = $data['description'] ?? '';
$shortDesc    = substr(strip_tags($description), 0, 160);
$slug         = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $name)));
$sku          = $data['sku'] ?? null;
$barcode      = $data['barcode'] ?? null;
$price        = $data['price'] ?? 0;
$comparePrice = $data['comparePrice'] ?? null;
$costPrice    = $data['costPrice'] ?? null;
$categoryId   = $data['categoryId'] ?? null;
$imageURL     = $data['image'] ?? '';
$images       = json_encode([$imageURL]);
$stockQty     = $data['stock'] ?? 0;
$weight       = $data['weight'] ?? null;
$length       = $data['dimensions']['length'] ?? null;
$width        = $data['dimensions']['width'] ?? null;
$height       = $data['dimensions']['height'] ?? null;
$isFeatured   = $data['isFeatured'] ? 1 : 0;
$isActive     = 1;
$metaTitle    = substr($name, 0, 60);
$metaDesc     = substr(strip_tags($description), 0, 160);
$updatedAt    = date('Y-m-d H:i:s');

// ✅ Update query
$stmt = $conn->prepare("UPDATE products SET 
  name = ?, slug = ?, description = ?, short_description = ?, sku = ?, barcode = ?, 
  price = ?, compare_price = ?, cost_price = ?, category_id = ?, 
  images = ?, stock_quantity = ?, weight = ?, length = ?, width = ?, height = ?, 
  is_active = ?, is_featured = ?, meta_title = ?, meta_description = ?, updated_at = ?
  WHERE id = ?");

$stmt->bind_param(
  'ssssssdddisiiddiiisssi',
  $name, $slug, $description, $shortDesc, $sku, $barcode,
  $price, $comparePrice, $costPrice, $categoryId,
  $images, $stockQty, $weight, $length, $width, $height,
  $isActive, $isFeatured, $metaTitle, $metaDesc, $updatedAt,
  $id
);

try {
  $stmt->execute();
  echo json_encode(['status' => 'success', 'message' => 'Product updated successfully']);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(['status' => 'error', 'message' => 'Update failed: ' . $e->getMessage()]);
}
