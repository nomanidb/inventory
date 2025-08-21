<?php
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../utils.php';
$user = require_auth($pdo);

$body = read_json_body();
$name  = trim($body['name']  ?? '');
$email = trim($body['email'] ?? '');

if (!$name || !$email) send_json(['error'=>'name & email required'], 422);

// email unique check
$chk = $pdo->prepare("SELECT id FROM users WHERE email=? AND id<>? LIMIT 1");
$chk->execute([$email, $user['user_id']]);
if ($chk->fetch()) send_json(['error'=>'Email already in use'], 409);

$upd = $pdo->prepare("UPDATE users SET name=?, email=? WHERE id=?");
$upd->execute([$name, $email, $user['user_id']]);

send_json(['ok'=>true]);
