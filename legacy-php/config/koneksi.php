<?php
declare(strict_types=1);

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

$privateConfig = [];
$privateConfigPath = getenv('SIAKAD_CONFIG_FILE');
if (!$privateConfigPath && is_file(__DIR__ . '/local.php')) {
    $privateConfigPath = __DIR__ . '/local.php';
}
if ($privateConfigPath && is_file($privateConfigPath)) {
    $loadedConfig = require $privateConfigPath;
    if (!is_array($loadedConfig)) {
        throw new RuntimeException('SIAKAD_CONFIG_FILE harus mengembalikan array konfigurasi.');
    }
    $privateConfig = $loadedConfig;
}

$host = $privateConfig['host'] ?? (getenv('SIAKAD_DB_HOST') ?: '127.0.0.1');
$user = $privateConfig['user'] ?? (getenv('SIAKAD_DB_USER') ?: 'root');
$pass = $privateConfig['password'] ?? (getenv('SIAKAD_DB_PASS') ?: '');
$db   = $privateConfig['database'] ?? (getenv('SIAKAD_DB_NAME') ?: 'siakadddd');
$port = (int) ($privateConfig['port'] ?? (getenv('SIAKAD_DB_PORT') ?: 3306));

try {
    $conn = new mysqli($host, $user, $pass, $db, $port);
    $conn->set_charset('utf8mb4');
} catch (mysqli_sql_exception $exception) {
    error_log('SIAKAD database connection failed: ' . $exception->getMessage());
    if ($exception->getCode() === 1049) {
        $message = 'Database yang dikonfigurasi tidak ditemukan. Periksa nama database pada SIAKAD_DB_NAME.';
    } elseif ($exception->getCode() === 1045) {
        $message = 'Akses MySQL ditolak. Periksa username dan password database.';
    } else {
        $message = 'Koneksi ke MySQL gagal. Pastikan MySQL aktif dan host/port database benar.';
    }
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => $message]);
    exit;
}
