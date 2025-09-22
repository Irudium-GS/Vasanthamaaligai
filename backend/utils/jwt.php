<?php
require_once __DIR__ . '/../../vendor/autoload.php'; // adjust if needed

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

$jwt_secret = '128dbd28a9532cdc304ffd9d562144f53cde4a656cee9be59b4851c528b12b54'; // change this

function create_jwt($payload) {
  global $jwt_secret;
  return JWT::encode($payload, $jwt_secret, 'HS256');
}

function verify_jwt($token) {
  global $jwt_secret;
  return JWT::decode($token, new Key($jwt_secret, 'HS256'));
}
