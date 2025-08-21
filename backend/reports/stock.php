<?php
require_once __DIR__.'/../auth.php';
$user = require_auth($pdo);

$q = $pdo->query("SELECT id, name, sku, stock, reorder_level FROM products ORDER BY name ASC");
send_json(['data'=>$q->fetchAll(PDO::FETCH_ASSOC)]);
