<?php
require_once __DIR__.'/../auth.php';
require_once __DIR__.'/../utils.php';
$user = require_auth($pdo);

$body = read_json_body();
$id = intval($body['id'] ?? 0);
if (!$id) send_json(['error'=>'id required'], 422);

// Optionally check references (sale_items/purchase_items)
$stmt = $pdo->prepare("DELETE FROM products WHERE id=?");
$stmt->execute([$id]);
send_json(['ok'=>true]);
