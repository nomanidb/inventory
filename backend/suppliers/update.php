<?php
require_once __DIR__.'/../auth.php';
require_once __DIR__.'/../utils.php';
$user = require_auth($pdo);

$b = read_json_body();
$id = intval($b['id'] ?? 0);
$name = trim($b['name'] ?? '');
$email = trim($b['email'] ?? '');
$phone = trim($b['phone'] ?? '');
$address = trim($b['address'] ?? '');

if (!$id || !$name) send_json(['error'=>'id & name required'], 422);

$pdo->prepare("UPDATE suppliers SET name=?,email=?,phone=?,address=? WHERE id=?")
    ->execute([$name,$email,$phone,$address,$id]);
send_json(['ok'=>true]);
