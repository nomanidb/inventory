<?php
require_once __DIR__.'/../auth.php';
require_once __DIR__.'/../utils.php';
$user = require_auth($pdo);

$b = read_json_body();
$id = intval($b['id'] ?? 0);
if (!$id) send_json(['error'=>'id required'], 422);

$pdo->prepare("DELETE FROM customers WHERE id=?")->execute([$id]);
send_json(['ok'=>true]);
