<?php
declare(strict_types=1);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_set_cookie_params([
        'httponly' => true,
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'samesite' => 'Lax',
    ]);
    session_start();
}

require_once __DIR__ . '/koneksi.php';

final class ApiException extends RuntimeException
{
    public int $status;

    public function __construct(string $message, int $status = 400)
    {
        parent::__construct($message);
        $this->status = $status;
    }
}

function api_run(callable $handler): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    try {
        $handler();
    } catch (ApiException $exception) {
        http_response_code($exception->status);
        echo json_encode(['error' => $exception->getMessage()]);
    } catch (Throwable $exception) {
        error_log('SIAKAD API error: ' . $exception->getMessage());
        http_response_code(500);
        echo json_encode(['error' => 'Terjadi kesalahan pada server. Periksa log PHP.']);
    }
}

function api_json(): array
{
    $body = file_get_contents('php://input');
    $data = json_decode($body ?: '', true);
    if (!is_array($data)) {
        throw new ApiException('Format JSON tidak valid.');
    }
    return $data;
}

function api_method(string $method): void
{
    if (strtoupper($_SERVER['REQUEST_METHOD'] ?? '') !== strtoupper($method)) {
        header('Allow: ' . strtoupper($method));
        throw new ApiException('Metode request tidak diizinkan.', 405);
    }
}

function api_user(): array
{
    if (empty($_SESSION['user'])) {
        throw new ApiException('Silakan login terlebih dahulu.', 401);
    }
    return $_SESSION['user'];
}

function api_role(array $roles): array
{
    $user = api_user();
    if (!in_array($user['role'], $roles, true)) {
        throw new ApiException('Anda tidak memiliki hak akses untuk tindakan ini.', 403);
    }
    return $user;
}

function api_csrf(array $data = []): void
{
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($data['csrf'] ?? '');
    if (empty($_SESSION['csrf']) || !is_string($token) || !hash_equals($_SESSION['csrf'], $token)) {
        throw new ApiException('Token keamanan tidak valid. Muat ulang halaman dan coba lagi.', 403);
    }
}

function api_ok(array $data = [], int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
}

function api_text(array $data, string $key, int $maxLength, bool $required = true): string
{
    $raw = $data[$key] ?? '';
    if ($raw !== '' && !is_scalar($raw)) {
        throw new ApiException("Kolom {$key} harus berupa teks.");
    }
    $value = trim((string) $raw);
    if ($required && $value === '') {
        throw new ApiException("Kolom {$key} wajib diisi.");
    }
    preg_match_all('/./us', $value, $characters);
    if (count($characters[0]) > $maxLength) {
        throw new ApiException("Kolom {$key} melebihi batas karakter.");
    }
    return $value;
}

function api_short_id(string $prefix): string
{
    $size = 6 - strlen($prefix);
    if ($size < 1) {
        throw new LogicException('Prefix ID tidak valid.');
    }
    $limit = 36 ** $size;
    $number = unpack('N', random_bytes(4))[1] % $limit;
    return $prefix . str_pad(base_convert((string) $number, 10, 36), $size, '0', STR_PAD_LEFT);
}

function api_current_term(mysqli $conn): ?array
{
    $term = $conn->query(
        "SELECT tahun_ajaran,semester FROM kelas
         ORDER BY tahun_ajaran DESC,
         CASE WHEN semester='Genap' THEN 2 WHEN semester='Ganjil' THEN 1 ELSE 0 END DESC LIMIT 1"
    )->fetch_assoc();
    return $term ?: null;
}

function api_student_access(mysqli $conn, array $user, string $nim): void
{
    if ($user['role'] === 'admin' || ($user['role'] === 'mhs' && $user['user_id'] === $nim)) {
        return;
    }
    if ($user['role'] === 'dosen') {
        $stmt = $conn->prepare('SELECT 1 FROM mahasiswa WHERE nim = ? AND nidn_wali = ?');
        $stmt->bind_param('ss', $nim, $user['user_id']);
        $stmt->execute();
        if ($stmt->get_result()->num_rows === 1) {
            return;
        }
    }
    throw new ApiException('Data mahasiswa tidak dapat diakses oleh akun ini.', 403);
}
