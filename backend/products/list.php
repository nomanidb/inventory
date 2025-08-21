<?php
require_once __DIR__.'/../auth.php';
$user = require_auth($pdo);

$q = $pdo->query("SELECT id, name, sku, price, reorder_level, stock FROM products ORDER BY id DESC");
$rows = $q->fetchAll(PDO::FETCH_ASSOC);
send_json(['data'=>$rows]);
