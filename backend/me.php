<?php
require './vendor/autoload.php';
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

$secretKey = '128dbd28a9532cdc304ffd9d562144f53cde4a656cee9be59b4851c528b12b54';

// CORS Headers
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json");

// Handle preflight request
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
  http_response_code(200);
  exit;
}

// Get token from cookie
$token = $_COOKIE['token'] ?? '';

if (!$token) {
  http_response_code(401);
  echo json_encode([
    'isAuthenticated' => false,
    'message' => 'Token not found'
  ]);
  exit;
}

try {
  $decoded = JWT::decode($token, new Key($secretKey, 'HS256'));

  echo json_encode([
    'isAuthenticated' => true,
    'user' => $decoded->user
  ]);
} catch (Exception $e) {
  http_response_code(401);
  echo json_encode([
    'isAuthenticated' => false,
    'message' => 'Invalid or expired token',
    'error' => $e->getMessage()
  ]);
}
