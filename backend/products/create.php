<?php
require_once __DIR__.'/../auth.php';
require_once __DIR__.'/../utils.php';
$user = require_auth($pdo);

$body = read_json_body();
$name = trim($body['name'] ?? '');
$sku  = trim($body['sku'] ?? '');
$price = floatval($body['price'] ?? 0);
$reorder = intval($body['reorder_level'] ?? 0);

if (!$name || !$sku) send_json(['error'=>'name & sku required'], 422);

$stmt = $pdo->prepare("INSERT INTO products (name, sku, price, reorder_level, stock) VALUES (?,?,?,?,0)");
$stmt->execute([$name, $sku, $price, $reorder]);
send_json(['ok'=>true, 'id'=>$pdo->lastInsertId()]);
