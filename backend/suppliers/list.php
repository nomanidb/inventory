<?php
require_once __DIR__.'/../auth.php';
$user = require_auth($pdo);

$q = $pdo->query("SELECT id, name, email, phone, address FROM suppliers ORDER BY id DESC");
send_json(['data'=>$q->fetchAll(PDO::FETCH_ASSOC)]);
