<?php
require_once __DIR__.'/../auth.php';
require_once __DIR__.'/../utils.php';
$user = require_auth($pdo);

$body = read_json_body();
$id = intval($body['id'] ?? 0);
$name = trim($body['name'] ?? '');
$sku  = trim($body['sku'] ?? '');
$price = floatval($body['price'] ?? 0);
$reorder = intval($body['reorder_level'] ?? 0);

if (!$id || !$name || !$sku) send_json(['error'=>'id, name, sku required'], 422);

$stmt = $pdo->prepare("UPDATE products SET name=?, sku=?, price=?, reorder_level=? WHERE id=?");
$stmt->execute([$name, $sku, $price, $reorder, $id]);
send_json(['ok'=>true]);
