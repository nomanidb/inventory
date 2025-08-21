<?php
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../utils.php';
$user = require_auth($pdo);

$body = read_json_body();
$current = $body['current_password'] ?? '';
$new     = $body['new_password'] ?? '';
$confirm = $body['confirm_password'] ?? '';

if (!$current || !$new || !$confirm) send_json(['error'=>'All fields required'], 422);
if ($new !== $confirm) send_json(['error'=>'Password confirmation mismatch'], 422);
if (strlen($new) < 8) send_json(['error'=>'New password must be at least 8 chars'], 422);


$st = $pdo->prepare("SELECT password_hash FROM users WHERE id=?");
$st->execute([$user['user_id']]);
$stored = $st->fetchColumn();
if ($stored === false) send_json(['error'=>'User not found'], 404);


$ok = false;
if (is_bcrypt_hash($stored)) {
    $ok = password_verify($current, $stored);
} else {
    // legacy: plaintext stored (e.g., 'Admin@123')
    $ok = hash_equals($stored, $current);
}
if (!$ok) send_json(['error'=>'Current password incorrect'], 401);


if (is_bcrypt_hash($stored)) {
    if (password_verify($new, $stored)) {
        send_json(['error'=>'New password must be different from current'], 422);
    }
} else {
    if (hash_equals($stored, $new)) {
        send_json(['error'=>'New password must be different from current'], 422);
    }
}


$newHash = password_hash($new, PASSWORD_DEFAULT);

$pdo->beginTransaction();
try {
    $pdo->prepare("UPDATE users SET password_hash=? WHERE id=?")->execute([$newHash, $user['user_id']]);

    $pdo->prepare("DELETE FROM login_tokens WHERE user_id=?")->execute([$user['user_id']]);
    $pdo->commit();
    send_json(['ok'=>true, 'relogin'=>true]);
} catch (Exception $e) {
    $pdo->rollBack();
    send_json(['error'=>'Password update failed'], 500);
}
