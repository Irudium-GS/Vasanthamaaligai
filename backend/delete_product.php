<?php
include './config/db.php';

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json");

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ✅ Accept both DELETE (with query) and POST (with JSON body)
$id = null;

// If DELETE with query param
if (isset($_GET['id'])) {
    $id = intval($_GET['id']);
}
// If POST body with JSON { "id": 3 }
else {
    $input = json_decode(file_get_contents("php://input"), true);
    if (isset($input['id'])) {
        $id = intval($input['id']);
    }
}

if (!$id) {
    echo json_encode(['status' => 'error', 'message' => 'Product ID missing']);
    exit();
}

// Debug: see what ID we got
// file_put_contents("debug_delete.log", "Deleting product ID: " . $id . "\n", FILE_APPEND);

$query = "DELETE FROM products WHERE id = ?";
$stmt = $conn->prepare($query);

if (!$stmt) {
    echo json_encode(['status' => 'error', 'message' => 'SQL prepare failed: ' . $conn->error]);
    exit();
}

$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        echo json_encode(['status' => 'success', 'message' => 'Product deleted successfully']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'No product found with ID ' . $id]);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'SQL execute failed: ' . $stmt->error]);
}

$stmt->close();
$conn->close();
