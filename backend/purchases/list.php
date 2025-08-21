<?php
require_once __DIR__.'/../auth.php';
$user = require_auth($pdo);

$q = $pdo->query("SELECT p.id, p.purchase_date, p.total_amount, s.name AS supplier
                  FROM purchases p JOIN suppliers s ON s.id=p.supplier_id
                  ORDER BY p.id DESC");
send_json(['data'=>$q->fetchAll(PDO::FETCH_ASSOC)]);
