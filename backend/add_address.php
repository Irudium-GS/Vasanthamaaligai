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

// ✅ Check if user is logged in
if (!isset($_SESSION['user'])) {
   echo json_encode(["success" => false, "message" => "Not logged in"]);
   exit;
}

$user_id = $_SESSION['user']['id'];

// ✅ Get POST JSON
$data = json_decode(file_get_contents("php://input"), true);
if (!$data) {
   echo json_encode(["success" => false, "message" => "No input received"]);
   exit;
}

// ✅ Extract & validate fields
$door_no   = trim($data["door_no"] ?? "");
$street    = trim($data["street_name"] ?? "");
$landmark  = trim($data["landmark"] ?? null);
$city      = trim($data["city"] ?? "");
$district  = trim($data["district"] ?? "");
$state     = trim($data["state"] ?? "");
$pin_code  = trim($data["pin_code"] ?? "");

if ($door_no === "" || $street === "" || $city === "" || $district === "" || $state === "" || $pin_code === "") {
   echo json_encode(["success" => false, "message" => "All required fields must be filled"]);
   exit;
}

// ✅ Insert into database
$sql = "INSERT INTO addresses (user_id, door_no, street_name, landmark, city, district, state, pin_code) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
$stmt = $conn->prepare($sql);

if (!$stmt) {
   echo json_encode(["success" => false, "message" => "Prepare failed: " . $conn->error]);
   exit;
}

$stmt->bind_param("isssssss", $user_id, $door_no, $street, $landmark, $city, $district, $state, $pin_code);

if ($stmt->execute()) {
   echo json_encode(["success" => true, "id" => $stmt->insert_id]);
} else {
   echo json_encode(["success" => false, "message" => "Execute failed: " . $stmt->error]);
}

exit;
?>
<?php
// backend/add_address.php
// include './config/db.php';
// session_start();

// // CORS & preflight
// header("Access-Control-Allow-Origin: http://localhost:5173");
// header("Access-Control-Allow-Credentials: true");
// header("Access-Control-Allow-Headers: Content-Type");
// header("Access-Control-Allow-Methods: POST, OPTIONS");
// header("Content-Type: application/json");
// if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

// // Accept either $_SESSION['user'] (array) or $_SESSION['user_id']
// $user_id = null;
// if (isset($_SESSION['user']) && is_array($_SESSION['user']) && isset($_SESSION['user']['id'])) {
//     $user_id = intval($_SESSION['user']['id']);
// } elseif (isset($_SESSION['user_id'])) {
//     $user_id = intval($_SESSION['user_id']);
// }

// if (!$user_id) {
//     echo json_encode(["success" => false, "message" => "Not logged in"]);
//     exit;
// }

// $raw = file_get_contents("php://input");
// $data = json_decode($raw, true);
// if (!$data) {
//     echo json_encode(["success" => false, "message" => "No input received"]);
//     exit;
// }

// $door_no   = trim($data["door_no"] ?? "");
// $street    = trim($data["street_name"] ?? "");
// $landmark  = trim($data["landmark"] ?? null);
// $city      = trim($data["city"] ?? "");
// $district  = trim($data["district"] ?? "");
// $state     = trim($data["state"] ?? "");
// $pin_code  = trim($data["pin_code"] ?? "");

// if ($door_no === "" || $street === "" || $city === "" || $district === "" || $state === "" || $pin_code === "") {
//     echo json_encode(["success" => false, "message" => "All required fields must be filled"]);
//     exit;
// }

// $sql = "INSERT INTO addresses (user_id, door_no, street_name, landmark, city, district, state, pin_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
// $stmt = $conn->prepare($sql);
// if (!$stmt) {
//     echo json_encode(["success" => false, "message" => "Prepare failed: " . $conn->error]);
//     exit;
// }
// $stmt->bind_param("isssssss", $user_id, $door_no, $street, $landmark, $city, $district, $state, $pin_code);
// if ($stmt->execute()) {
//     echo json_encode(["success" => true, "id" => $stmt->insert_id]);
// } else {
//     echo json_encode(["success" => false, "message" => "Execute failed: " . $stmt->error]);
// }
// exit;
// ?>
