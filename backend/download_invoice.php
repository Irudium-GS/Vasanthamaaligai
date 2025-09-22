<?php
// Allow requests from your frontend
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
session_start();

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] == "OPTIONS") {
    http_response_code(200);
    exit();
}

require_once "db.php";
require_once "fpdf/fpdf.php"; // Make sure this path is correct

$order_id = $_GET['order_id'] ?? 0;

// Fetch order
$stmt = $pdo->prepare("SELECT * FROM orders WHERE id = ?");
$stmt->execute([$order_id]);
$order = $stmt->fetch(PDO::FETCH_ASSOC);
if (!$order) { die("Order not found"); }

// Fetch user info
$stmt = $pdo->prepare("SELECT name, email, phone FROM users WHERE id = ?");
$stmt->execute([$order['user_id']]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

// Fetch order items
$stmt = $pdo->prepare("SELECT oi.*, p.name AS product_name 
                       FROM order_items oi 
                       JOIN products p ON oi.product_id = p.id 
                       WHERE oi.order_id = ?");
$stmt->execute([$order_id]);
$items = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Decode address JSON
$shipping = json_decode($order['shipping_address'], true);
$billing = json_decode($order['billing_address'], true);

// Calculate subtotal and shipping
$subtotal = 0;
foreach ($items as $it) {
    $subtotal += $it['unit_price'] * $it['quantity'];
}
$shipping_amount = ($subtotal < 5000) ? 49 : 0;
$total = $subtotal + $shipping_amount;

// Start PDF
$pdf = new FPDF();
$pdf->AddPage();
$pdf->SetFont("Arial","B",16);
$pdf->Cell(0,10,"Invoice",0,1,"C");

// Order info
$pdf->SetFont("Arial","",12);
$pdf->Cell(100,8,"Order ID: ".$order['id'],0,0);
$pdf->Cell(0,8,"Date: ".date("d-m-Y, h:i A", strtotime($order['created_at'])),0,1);

// User info
if($user){
    $pdf->Cell(0,8,"Name: ".$user['name'],0,1);
    $pdf->Cell(0,8,"Email: ".$user['email'],0,1);
    $pdf->Cell(0,8,"Phone: ".$user['phone'],0,1);
}

// Shipping Address
$pdf->Ln(5);
$pdf->Cell(0,8,"Shipping Address:",0,1);
$pdf->MultiCell(0,8,
    ($shipping['door_no'] ?? "")." ".($shipping['street_name'] ?? "")." ".($shipping['landmark'] ?? "")."\n".
    ($shipping['city'] ?? "").", ".($shipping['state'] ?? "")." ".($shipping['pin_code'] ?? "")
);

// Items table header
$pdf->Ln(5);
$pdf->SetFont("Arial","B",12);
$pdf->Cell(80,10,"Product",1);
$pdf->Cell(30,10,"Qty",1);
$pdf->Cell(40,10,"Price",1);
$pdf->Cell(40,10,"Total",1,1);

// Items
$pdf->SetFont("Arial","",12);
foreach ($items as $it) {
    $lineTotal = $it['unit_price'] * $it['quantity'];
    $pdf->Cell(80,10,$it['product_name'],1);
    $pdf->Cell(30,10,$it['quantity'],1);
   $pdf->Cell(40,10,"Rs ".number_format($it['unit_price'],2),1);
$pdf->Cell(40,10,"Rs ".number_format($lineTotal,2),1,1);

}

// Subtotal, Shipping, Total
$pdf->Cell(150,10,"Subtotal",1);
$pdf->Cell(40,10,"Rs ".number_format($subtotal,2),1,1);

$pdf->Cell(150,10,"Shipping",1);
$pdf->Cell(40,10,"Rs ".number_format($shipping_amount,2),1,1);

$pdf->SetFont("Arial","B",12);
$pdf->Cell(150,10,"Total",1);
$pdf->Cell(40,10,"Rs ".number_format($total,2),1,1);

// Output PDF
$pdf->Output("I","invoice_".$order_id.".pdf");
exit();
?>
