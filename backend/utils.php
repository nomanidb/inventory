<?php
// backend/utils.php
function send_json($data, int $status=200) {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

function read_json_body() {
    $raw = file_get_contents('php://input');
    return $raw ? json_decode($raw, true) : [];
}

// backend/utils.php
function bearer_token() {

    $hdr = $_SERVER['HTTP_AUTHORIZATION'] 
        ?? $_SERVER['Authorization'] 
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] 
        ?? null;

    
    if (!$hdr && function_exists('apache_request_headers')) {
        $all = apache_request_headers();
        foreach ($all as $k => $v) {
            if (strcasecmp($k, 'Authorization') === 0) {
                $hdr = $v;
                break;
            }
        }
    }

    if ($hdr && stripos($hdr, 'Bearer ') === 0) {
        return trim(substr($hdr, 7));
    }
    return null;
}


function make_token(int $len=32) {
    return bin2hex(random_bytes($len));
}

function is_bcrypt_hash(string $s) {
    return (bool)preg_match('/^\$2y\$\d{2}\$.{53}$/', $s);
}
