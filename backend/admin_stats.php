<?php
// admin_stats.php
header('Content-Type: application/json');
include './config/db.php';
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");

try {
    $stats = [];

    // Total products
    $stmt = $conn->prepare("SELECT COUNT(*) AS total FROM products");
    $stmt->execute();
    $result = $stmt->get_result();
    $stats['total_products'] = (int)$result->fetch_assoc()['total'];

    // Low stock products (stock <= 5)
    $stmt = $conn->prepare("SELECT COUNT(*) AS low_stock FROM products WHERE stock_quantity <= 5");
    $stmt->execute();
    $result = $stmt->get_result();
    $stats['low_stock_products'] = (int)$result->fetch_assoc()['low_stock'];

    // Total orders
    $stmt = $conn->prepare("SELECT COUNT(*) AS total_orders FROM orders");
    $stmt->execute();
    $result = $stmt->get_result();
    $stats['total_orders'] = (int)$result->fetch_assoc()['total_orders'];

    // Total revenue (sum of paid amounts from payments table)
    $stmt = $conn->prepare("SELECT IFNULL(SUM(amount),0) AS total_revenue FROM payments");
    $stmt->execute();
    $result = $stmt->get_result();
    $stats['total_revenue'] = (float)$result->fetch_assoc()['total_revenue'];

    echo json_encode($stats, JSON_PRETTY_PRINT);

} catch (Exception $e) {
    echo json_encode([
        'error' => true,
        'message' => $e->getMessage()
    ]);
}
