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

// ✅ Only admin can create product
if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
    http_response_code(403);
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
    exit;
}

// ✅ Get JSON input
$data = json_decode(file_get_contents("php://input"), true);
if (!$data) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid input']);
    exit;
}

// ✅ Extract fields from UI
$name         = $data['name'] ?? '';
$description  = $data['description'] ?? '';
$shortDesc    = $data['short_description'] ?? '';
$slug         = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $name)));
$sku          = $data['sku'] ?? null;
$barcode      = $data['barcode'] ?? null;
$price        = $data['price'] ?? 0;
$comparePrice = $data['comparePrice'] ?? null;
$costPrice    = $data['costPrice'] ?? null;
$categoryId   = $data['categoryId'] ?: null;
$imageURL     = $data['image'] ?? '';
$images       = json_encode([$imageURL]);
$stockQty     = $data['stock'] ?? 0;
$weight       = $data['weight'] ?? null;
$length       = $data['length'] ?? null;
$width        = $data['width'] ?? null;
$height       = $data['height'] ?? null;
$isFeatured   = $data['isFeatured'] ? 1 : 0;
$isActive     = $data['isActive'] ? 1 : 0;
$metaTitle    = substr($name, 0, 60);
$metaDesc     = substr(strip_tags($description), 0, 160);
$createdAt    = date('Y-m-d H:i:s');

// ✅ Prepare query (only for the UI fields)
$stmt = $conn->prepare("INSERT INTO products (
  name, slug, description, short_description, sku, barcode,
  price, compare_price, cost_price, category_id,
  images, stock_quantity, weight, length, width, height,
  is_active, is_featured, meta_title, meta_description, created_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");

$stmt->bind_param(
  'ssssssdddisiiddiiisss',
  $name, $slug, $description, $shortDesc, $sku, $barcode,
  $price, $comparePrice, $costPrice, $categoryId,
  $images, $stockQty, $weight, $length, $width, $height,
  $isActive, $isFeatured, $metaTitle, $metaDesc, $createdAt
);

// ✅ Execute & Respond
try {
    $stmt->execute();
    echo json_encode(['status' => 'success', 'message' => 'Product added successfully']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Failed: ' . $e->getMessage()]);
}


// backend/add_payment.php
// session_start();
// require __DIR__ . '/config/db.php';

// header("Content-Type: application/json");
// header("Access-Control-Allow-Origin: http://localhost:5173");
// header("Access-Control-Allow-Credentials: true");
// header("Access-Control-Allow-Headers: Content-Type");
// header("Access-Control-Allow-Methods: POST, OPTIONS");

// if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
//     http_response_code(200);
//     exit;
// }

// $input = json_decode(file_get_contents('php://input'), true);
// if (!$input) {
//     echo json_encode(['status'=>'error','message'=>'Invalid input']);
//     exit;
// }

// if (!isset($_SESSION['user']) || !isset($_SESSION['user']['id'])) {
//     echo json_encode(['status'=>'error','message'=>'Not logged in']);
//     exit;
// }
// $user_id = intval($_SESSION['user']['id']);

// $order_db_id = intval($input['order_db_id'] ?? 0);
// $razorpay_order_id = $input['razorpay_order_id'] ?? '';
// $razorpay_payment_id = $input['razorpay_payment_id'] ?? '';
// $razorpay_signature = $input['razorpay_signature'] ?? '';
// $amount = floatval($input['amount'] ?? 0) / 100.0; // paise -> rupees
// $currency = $input['currency'] ?? 'INR';
// $status = $input['status'] ?? 'captured';

// $stmt = $conn->prepare("INSERT INTO payments (order_id, user_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, currency, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())");
// $stmt->bind_param("iisssdss", $order_db_id, $user_id, $razorpay_order_id, $razorpay_payment_id, $razorpay_signature, $amount, $currency, $status);
// if ($stmt->execute()) {
//     echo json_encode(['status'=>'success','message'=>'Payment stored']);
// } else {
//     echo json_encode(['status'=>'error','message'=>'Failed to store payment: '.$stmt->error]);
// }
// exit;
