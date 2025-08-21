<?php
require_once __DIR__.'/../auth.php';
require_once __DIR__.'/../utils.php';
$user = require_auth($pdo);

$b = read_json_body();
$start = $b['start'] ?? date('Y-m-01');
$end   = $b['end']   ?? date('Y-m-d');

$stmt = $pdo->prepare("SELECT COUNT(*) AS total_orders, COALESCE(SUM(total_amount),0) AS total_amount
                       FROM sales WHERE sale_date BETWEEN ? AND ?");
$stmt->execute([$start, $end]);
sumAndReturn($stmt);

function sumAndReturn($stmt){
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    send_json($row);
}
