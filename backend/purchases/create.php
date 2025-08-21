<?php
require_once __DIR__.'/../auth.php';
require_once __DIR__.'/../utils.php';
$user = require_auth($pdo);

$b = read_json_body();
$supplier_id = intval($b['supplier_id'] ?? 0);
$purchase_date = $b['purchase_date'] ?? date('Y-m-d');
$items = $b['items'] ?? []; // [{product_id, quantity, unit_price}]

if (!$supplier_id || empty($items)) send_json(['error'=>'supplier_id & items required'], 422);

try {
    $pdo->beginTransaction();

    $total = 0;
    foreach ($items as $it) {
        $qty = floatval($it['quantity'] ?? 0);
        $price = floatval($it['unit_price'] ?? 0);
        $total += ($qty * $price);
    }

    $stmt = $pdo->prepare("INSERT INTO purchases (supplier_id, purchase_date, total_amount) VALUES (?,?,?)");
    $stmt->execute([$supplier_id, $purchase_date, $total]);
    $pid = $pdo->lastInsertId();

    $pi = $pdo->prepare("INSERT INTO purchase_items (purchase_id, product_id, quantity, unit_price, line_total)
                         VALUES (?,?,?,?,?)");
    $upd = $pdo->prepare("UPDATE products SET stock = stock + ? WHERE id=?");

    foreach ($items as $it) {
        $product_id = intval($it['product_id']);
        $qty = floatval($it['quantity']);
        $price = floatval($it['unit_price']);
        $line = $qty * $price;
        $pi->execute([$pid, $product_id, $qty, $price, $line]);
        $upd->execute([$qty, $product_id]);
    }

    $pdo->commit();
    send_json(['ok'=>true, 'purchase_id'=>$pid, 'total'=>$total]);
} catch (Exception $e) {
    $pdo->rollBack();
    send_json(['error'=>'purchase failed', 'details'=>$e->getMessage()], 500);
}
