<?php
require_once __DIR__.'/../db.php';
require_once __DIR__.'/../utils.php';
require_once __DIR__.'/../config.php';

$body = read_json_body();
$email = trim($body['email'] ?? '');
$password = $body['password'] ?? '';

if (!$email || !$password) send_json(['error'=>'Email & password required'], 422);

$stmt = $pdo->prepare("SELECT id, name, email, password_hash FROM users WHERE email=? LIMIT 1");
$stmt->execute([$email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user) send_json(['error'=>'Invalid credentials'], 401);

// Support both hashed and plain (for demo SQL seeds)
$ok = false;
if ($user['password_hash']) {
    if (is_bcrypt_hash($user['password_hash'])) {
        $ok = password_verify($password, $user['password_hash']);
    } else {
        // plaintext fallback (demo only)
        $ok = hash_equals($user['password_hash'], $password);
    }
}

if (!$ok) send_json(['error'=>'Invalid credentials'], 401);

$token = make_token(32);
$expires = date('Y-m-d H:i:s', time() + TOKEN_EXP_HOURS*3600);
$pdo->prepare("INSERT INTO login_tokens (user_id, token, expires_at) VALUES (?,?,?)")
    ->execute([$user['id'], $token, $expires]);

send_json([
    'token' => $token,
    'user'  => ['id'=>$user['id'], 'name'=>$user['name'], 'email'=>$user['email']],
    'expires_at' => $expires
]);
