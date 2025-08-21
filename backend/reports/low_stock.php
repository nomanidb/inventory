<?php
require_once __DIR__.'/../auth.php';
$user = require_auth($pdo);

$q = $pdo->query("SELECT id, name, sku, stock, reorder_level
                  FROM products WHERE stock <= reorder_level ORDER BY stock ASC");
send_json(['data'=>$q->fetchAll(PDO::FETCH_ASSOC)]);
