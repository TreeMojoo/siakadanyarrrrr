<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/../config/koneksi.php';

// Selaras dengan akun demo dari siakad-mini (Next.js/Supabase):
// admin/admin123, sedangkan dosen dan mahasiswa memakai ID masing-masing.
$accounts = [['admin', 'admin123', 'admin']];
foreach ($conn->query('SELECT nidn FROM dosen') as $row) {
    $accounts[] = [$row['nidn'], $row['nidn'], 'dosen'];
}
foreach ($conn->query('SELECT nim FROM mahasiswa') as $row) {
    $accounts[] = [$row['nim'], $row['nim'], 'mhs'];
}

$stmt = $conn->prepare('INSERT IGNORE INTO users (username,password,role,user_id) VALUES (?,?,?,?)');
$created = 0;
foreach ($accounts as [$username, $initialPassword, $role]) {
    $hash = password_hash($initialPassword, PASSWORD_DEFAULT);
    $stmt->bind_param('ssss', $username, $hash, $role, $username);
    $stmt->execute();
    $created += $stmt->affected_rows;
}

echo "Akun demo baru dibuat: {$created}\n";
echo "Akun awal: admin/admin123; mahasiswa menggunakan NIM; dosen menggunakan NIDN (password sama dengan username).\n";
echo "Ganti password akun demo sebelum aplikasi dipublikasikan.\n";
