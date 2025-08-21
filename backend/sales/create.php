<?php
require_once __DIR__.'/../auth.php';
require_once __DIR__.'/../utils.php';
$user = require_auth($pdo);

$b = read_json_body();
$customer_id = intval($b['customer_id'] ?? 0);
$sale_date = $b['sale_date'] ?? date('Y-m-d');
$items = $b['items'] ?? [];

if (!$customer_id || empty($items)) send_json(['error'=>'customer_id & items required'], 422);

try {
    $pdo->beginTransaction();

    // validate stock
    $getStock = $pdo->prepare("SELECT stock FROM products WHERE id=?");
    foreach ($items as $it) {
        $getStock->execute([intval($it['product_id'])]);
        $stock = (float)$getStock->fetchColumn();
        if ($stock < floatval($it['quantity'])) {
            throw new Exception('Insufficient stock for product_id '.$it['product_id']);
        }
    }

    $subtotal = 0; // without VAT
    $total_vat = 0;
    $grand_total = 0;

    // compute totals
    foreach ($items as $it) {
        $qty   = floatval($it['quantity'] ?? 0);
        $price = floatval($it['unit_price'] ?? 0);
        $vatp  = isset($it['vat_percent']) ? floatval($it['vat_percent']) : 0;

        $line_sub = $qty * $price;
        $line_vat = $line_sub * ($vatp / 100.0);
        $line_tot = $line_sub + $line_vat;

        $subtotal   += $line_sub;
        $total_vat  += $line_vat;
        $grand_total+= $line_tot;
    }

    // insert sale (store both total and total_vat)
    $pdo->prepare("INSERT INTO sales (customer_id, sale_date, total_amount, total_vat) VALUES (?,?,?,?)")
        ->execute([$customer_id, $sale_date, $grand_total, $total_vat]);
    $sid = $pdo->lastInsertId();

    // insert items + update stock
    $si = $pdo->prepare("INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, vat_percent, vat_amount, line_total)
                         VALUES (?,?,?,?,?,?,?)");
    $upd = $pdo->prepare("UPDATE products SET stock = stock - ? WHERE id=?");

    foreach ($items as $it) {
        $product_id = intval($it['product_id']);
        $qty   = floatval($it['quantity']);
        $price = floatval($it['unit_price']);
        $vatp  = isset($it['vat_percent']) ? floatval($it['vat_percent']) : 0;

        $line_sub = $qty * $price;
        $line_vat = $line_sub * ($vatp / 100.0);
        $line_tot = $line_sub + $line_vat;

        $si->execute([$sid, $product_id, $qty, $price, $vatp, $line_vat, $line_tot]);
        $upd->execute([$qty, $product_id]);
    }

    $pdo->commit();
    send_json(['ok'=>true, 'sale_id'=>$sid, 'total_vat'=>$total_vat, 'total'=>$grand_total]);
} catch (Exception $e) {
    $pdo->rollBack();
    send_json(['error'=>'sale failed', 'details'=>$e->getMessage()], 400);
}
