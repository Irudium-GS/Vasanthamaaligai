<?php
session_start();

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Cache-Control: no-store, no-cache, must-revalidate");
header("Pragma: no-cache");
header("Expires: 0");
header("Content-Type: application/json");

if (isset($_SESSION['user'])) {
    echo json_encode([
        "status" => "authenticated",
        "user" => $_SESSION['user']
    ]);
} else {
    echo json_encode([
        "status" => "unauthenticated"
    ]);
}
