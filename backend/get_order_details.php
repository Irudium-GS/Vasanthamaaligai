<?php
session_start();
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");

require_once 'db.php'; // PDO connection

$order_id = isset($_GET['order_id']) ? intval($_GET['order_id']) : 0;

try {
    if ($order_id > 0) {
        // Detailed order info
        $stmt = $pdo->prepare("SELECT * FROM orders WHERE id = ?");
        $stmt->execute([$order_id]);
        $order = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$order) {
            echo json_encode(['status' => 'error', 'message' => 'Order not found']);
            exit;
        }

        $stmt = $pdo->prepare("SELECT razorpay_payment_id, status FROM payments WHERE order_id = ? LIMIT 1");
        $stmt->execute([$order_id]);
        $payment = $stmt->fetch(PDO::FETCH_ASSOC);

        $address = [
            'shipping' => $order['shipping_address'] ? json_decode($order['shipping_address'], true) : [],
            'billing'  => $order['billing_address'] ? json_decode($order['billing_address'], true) : []
        ];

        $stmt = $pdo->prepare("SELECT oi.*, p.name AS product_name, p.images 
                               FROM order_items oi 
                               JOIN products p ON oi.product_id = p.id 
                               WHERE oi.order_id = ?");
        $stmt->execute([$order_id]);
        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($items as &$item) {
            $images = json_decode($item['images'], true);
            $item['image'] = (is_array($images) && count($images) > 0) ? $images[0] : null;
            unset($item['images']);
        }
        unset($item);

        echo json_encode([
            'status' => 'success',
            'id' => $order['id'],
            'order_number' => $order['order_number'],
            'user_id' => $order['user_id'],
            'subtotal' => $order['subtotal'],
            'tax_amount' => $order['tax_amount'],
            'shipping_amount' => $order['shipping_amount'],
            'discount_amount' => $order['discount_amount'],
            'total_amount' => $order['total_amount'],
            'currency' => $order['currency'],
            'payment_status' => $payment ? $payment['status'] : $order['payment_status'],
            'razorpay_payment_id' => $payment ? $payment['razorpay_payment_id'] : null,
            'order_status' => $order['status'],
            'created_at' => $order['created_at'],
            'updated_at' => $order['updated_at'],
            'item_count' => count($items),
            'items' => $items,
            'address' => $address
        ]);

    } else {
        // Latest 10 orders for admin overview
        $stmt = $pdo->query("SELECT id, order_number, total_amount,status, payment_status, created_at 
                             FROM orders 
                             ORDER BY created_at DESC 
                             LIMIT 10");
        $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode($orders);
    }

} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
