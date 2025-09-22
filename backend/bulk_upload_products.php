<?php
require './config/db.php';
session_start();

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

use PhpOffice\PhpSpreadsheet\IOFactory;
require 'vendor/autoload.php';

// ✅ Only admin
if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
    echo json_encode(["status" => "error", "message" => "Unauthorized"]);
    exit;
}

// ✅ Check file upload
if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    echo json_encode(["status" => "error", "message" => "No file uploaded"]);
    exit;
}

$filePath = $_FILES['file']['tmp_name'];

try {
    $spreadsheet = IOFactory::load($filePath);
    $sheet = $spreadsheet->getActiveSheet();
    $rows = $sheet->toArray();

    // First row is headers
    $headers = array_map('strtolower', $rows[0]);
    $expected = ["product name", "category", "short description", "description", "image url", "sku", "price", "compare price", "cost price", "stock quantity", "weight (kg)", "length (cm)", "width (cm)", "height (cm)", "barcode", "featured product", "is active"];

    foreach ($expected as $col) {
        if (!in_array(strtolower($col), $headers)) {
            echo json_encode(["status" => "error", "message" => "Missing column: $col"]);
            exit;
        }
    }

    $inserted = 0;
    $stmt = $conn->prepare("
        INSERT INTO products 
        (name, category, short_description, description, image, sku, price, compare_price, cost_price, stock, weight, length, width, height, barcode, is_featured, is_active, created_at, updated_at) 
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,NOW(),NOW())
    ");

    for ($i = 1; $i < count($rows); $i++) {
        $row = $rows[$i];
        if (empty($row[0])) continue; // skip empty rows

        $stmt->bind_param(
            "ssssssdddiidddi",
            $row[0], // name
            $row[1], // category
            $row[2], // short description
            $row[3], // description
            $row[4], // image url
            $row[5], // sku
            $row[6], // price
            $row[7], // compare price
            $row[8], // cost price
            $row[9], // stock quantity
            $row[10], // weight
            $row[11], // length
            $row[12], // width
            $row[13], // height
            $row[14], // barcode
            $row[15] ? 1 : 0, // featured product
            $row[16] ? 1 : 0  // is active
        );
        $stmt->execute();
        $inserted++;
    }

    echo json_encode(["status" => "success", "inserted" => $inserted]);

} catch (Exception $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
