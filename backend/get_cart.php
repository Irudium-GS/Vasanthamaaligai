<?php
include './config/db.php';
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, GET");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] === "POST" || $_SERVER["REQUEST_METHOD"] === "GET") {
    $user_id = $_POST['user_id'] ?? $_GET['user_id'] ?? null;

    if (!$user_id) {
        echo json_encode(["status" => "error", "message" => "Missing user_id"]);
        exit;
    }

    $query = "
        SELECT 
            p.id AS product_id,
            p.name,
            p.description,
            p.price,
            p.compare_price,
            p.stock_quantity AS stock,
            p.images,
            ci.quantity
        FROM cart_items ci
        JOIN products p ON ci.product_id = p.id
        WHERE ci.user_id = ?
    ";

    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $user_id);
    $stmt->execute();

    $result = $stmt->get_result();
    $cartItems = [];

    while ($row = $result->fetch_assoc()) {
        $images = json_decode($row['images'], true);
        $cartItems[] = [
            "product_id" => $row["product_id"],
            "name" => $row["name"],
            "description" => $row["description"],
            "price" => floatval($row["price"]),
            "compare_price" => floatval($row["compare_price"]),
            "discountPercentage" => $row["compare_price"] > 0 
                ? round((($row["compare_price"] - $row["price"]) / $row["compare_price"]) * 100, 2) 
                : 0,
            "stock" => intval($row["stock"]),
            "image" => $images[0] ?? "",
            "quantity" => intval($row["quantity"]),
        ];
    }

    echo json_encode([
        "status" => "success",
        "cart" => $cartItems
    ]);

    $stmt->close();
    $conn->close();
}
?>
