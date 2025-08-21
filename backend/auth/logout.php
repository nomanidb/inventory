<?php
require_once __DIR__.'/../db.php';
require_once __DIR__.'/../utils.php';
$token = bearer_token();
if ($token) {
    $pdo->prepare("DELETE FROM login_tokens WHERE token=?")->execute([$token]);
}
send_json(['ok'=>true]);
