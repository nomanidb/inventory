<?php
// backend/auth.php
require_once __DIR__.'/db.php';
require_once __DIR__.'/utils.php';

function require_auth(PDO $pdo) {
    $token = bearer_token();
    if (!$token) send_json(['error' => 'Missing token'], 401);

    $stmt = $pdo->prepare("SELECT lt.id, lt.user_id, lt.expires_at, u.name, u.email 
                           FROM login_tokens lt 
                           JOIN users u ON u.id = lt.user_id
                           WHERE lt.token = ? LIMIT 1");
    $stmt->execute([$token]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$row) send_json(['error' => 'Invalid token'], 401);

    if (strtotime($row['expires_at']) < time()) {
        // expire it
        $pdo->prepare("DELETE FROM login_tokens WHERE id=?")->execute([$row['id']]);
        send_json(['error' => 'Token expired'], 401);
    }
    return ['user_id'=>$row['user_id'], 'name'=>$row['name'], 'email'=>$row['email']];
}
