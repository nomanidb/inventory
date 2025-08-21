<?php
require_once __DIR__.'/../auth.php';
$user = require_auth($pdo);

$q = $pdo->query("SELECT s.id, s.sale_date, s.total_amount, c.name AS customer
                  FROM sales s JOIN customers c ON c.id=s.customer_id
                  ORDER BY s.id DESC");
send_json(['data'=>$q->fetchAll(PDO::FETCH_ASSOC)]);
