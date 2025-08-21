<?php
require_once __DIR__ . '/../auth.php';
$user = require_auth($pdo);

$stmt = $pdo->prepare("SELECT id, name, email FROM users WHERE id=? LIMIT 1");
$stmt->execute([$user['user_id']]);
$row = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$row) { http_response_code(404); echo json_encode(['error'=>'User not found']); exit; }

header('Content-Type: application/json');
echo json_encode(['user'=>$row]);
