<?php
require_once __DIR__.'/../auth.php';
$user = require_auth($pdo);
send_json(['user'=>$user]);
