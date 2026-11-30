# Skenario Pengujian SIAKAD Mini

Skenario dijalankan pada database terisolasi `siakad_agent_test` dengan struktur dan
data contoh dari `database/siakad.sql`. Tidak ada data pada database pengguna `siakad`
yang diubah. Status berikut hanya berlaku untuk eksekusi lokal ini.

| # | Skenario pengujian | Data yang digunakan | Hasil yang diharapkan | Hasil aktual | Status |
|---|---|---|---|---|---|
| 1 | Koneksi basis data | MySQL XAMPP, `siakad_agent_test` | Dashboard membaca tabel dan merespons JSON | Dashboard API dan seluruh endpoint uji terhubung | Lulus |
| 2 | Login admin benar | `admin` / `admin` setelah seed | Session admin terbentuk dan menu admin tampil | Login sukses; dashboard membaca statistik | Lulus |
| 3 | Login dosen/mahasiswa benar | NIDN/NIM dan password awal | Dashboard sesuai role tampil | Admin, dosen, dan mahasiswa berhasil login; menu role terpisah | Lulus |
| 4 | Login salah | `admin` dengan password salah | Pesan gagal; session tidak memperoleh hak akses | API menolak dengan pesan kredensial salah | Lulus |
| 5 | CRUD mahasiswa | NIM uji `999990001`, prodi SIF, wali valid | Tambah, ubah, cari, dan hapus; akun dibuat saat tambah | Tambah/cari/edit/hapus sukses | Lulus |
| 6 | NIM duplikat | NIM `999990001` yang telah dibuat | Penambahan ditolak dan data lama tidak berubah | API menolak duplikasi | Lulus |
| 7 | Hapus mahasiswa ber-KRS | Mahasiswa uji dengan beberapa KRS | Penghapusan ditolak untuk menjaga riwayat akademik | API menolak penghapusan karena riwayat KRS | Lulus |
| 8 | Pengajuan KRS normal | Mahasiswa uji, kelas K008 | KRS tersimpan dengan status `Menunggu` | KRS uji masuk dan tampil pada daftar dosen wali | Lulus |
| 9 | Kuota penuh | Kuota K008 sementara disamakan dengan jumlah terisi | Pengajuan baru ditolak | API menolak pengajuan dengan pesan kuota penuh | Lulus |
| 10 | Duplikasi kelas | Ajukan K008 dua kali oleh mahasiswa yang sama | Pengajuan kedua ditolak | API menolak duplikasi kelas | Lulus |
| 11 | Batas SKS dan bentrok jadwal | Total 25 SKS; K005 sementara disetel pada hari/jam K001 | Pengajuan ditolak | Lebih dari 24 SKS dan bentrok hari/jam sama sama-sama ditolak | Lulus |
| 12 | Persetujuan dan penolakan KRS | Dosen wali 0601018501 | Status berubah menjadi `Disetujui` atau `Ditolak` | K008 disetujui; K001 ditolak | Lulus |
| 13 | Isolasi dosen wali | Dosen 0615058802 mencoba proses KRS mahasiswa bimbingan lain | Endpoint menolak akses; pengajuan tidak berubah | API menolak dosen non-wali | Lulus |
| 14 | Input nilai | KRS disetujui; tugas 80, UTS 70, UAS 90 | Nilai akhir 81.00, A, bobot 4.00 | Nilai tersimpan 81/A/4.00; pengujian kedua 75.50/B/3.00 | Lulus |
| 15 | Validasi rentang nilai | Nilai 101 | Data ditolak; nilai tersimpan tidak berubah | API menolak nilai di atas 100 | Lulus |
| 16 | KHS dan IPK | Nilai KRS uji pada 2026/2027 Ganjil | Mutu dan IPK sesuai formula | KHS menampilkan 3 SKS dan IPK 4.00; uji kedua IPK 3.00 | Lulus |
| 17 | Otorisasi endpoint | Mahasiswa memanggil endpoint admin | Respons 403 tanpa mengubah data | Endpoint mahasiswa ditolak untuk role mahasiswa | Lulus |

Pemeriksaan tambahan: semua file PHP lulus `php -l`; SQL dapat diimpor ulang tanpa
menghapus data; halaman HTML/CSS/JS berhasil dirender di browser desktop dan viewport
390 px; akses HTTP langsung ke SQL dan konfigurasi menerima status 403.

## Urutan uji alur KRS hingga KHS

1. Login sebagai mahasiswa contoh, ajukan kelas yang jadwalnya tidak bentrok dan
   pastikan status `Menunggu`.
2. Logout, login sebagai dosen wali sesuai kolom `nidn_wali`, setujui pengajuan itu.
3. Login sebagai dosen pengajar kelas tersebut, masukkan nilai tugas 80, UTS 70,
   UAS 90. Hasil yang diharapkan adalah 81.00 (A).
4. Login kembali sebagai mahasiswa dan periksa KHS; pastikan bobot 4.00, mutu
   `SKS × 4`, dan IPK sesuai formula.
5. Uji satu kasus penolakan serta upaya akses antar-role yang tidak semestinya.

Alur di atas telah dijalankan pada fixture terisolasi. URL hosting publik dan sertifikat
SSL belum diuji karena memerlukan akun/domain hosting pemilik.
