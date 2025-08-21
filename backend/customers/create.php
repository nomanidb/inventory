<?php
require_once __DIR__.'/../auth.php';
require_once __DIR__.'/../utils.php';
$user = require_auth($pdo);

$b = read_json_body();
$name = trim($b['name'] ?? '');
$email = trim($b['email'] ?? '');
$phone = trim($b['phone'] ?? '');
$address = trim($b['address'] ?? '');

if (!$name) send_json(['error'=>'name required'], 422);

$pdo->prepare("INSERT INTO customers (name,email,phone,address) VALUES (?,?,?,?)")
    ->execute([$name,$email,$phone,$address]);
send_json(['ok'=>true, 'id'=>$pdo->lastInsertId()]);
