CREATE TABLE IF NOT EXISTS prodi (
  id_prodi CHAR(3) NOT NULL,
  nama_prodi VARCHAR(60) NOT NULL,
  jenjang VARCHAR(5) NOT NULL,
  fakultas VARCHAR(60) NOT NULL,
  PRIMARY KEY (id_prodi)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS dosen (
  nidn VARCHAR(10) NOT NULL,
  nama_dosen VARCHAR(80) NOT NULL,
  email VARCHAR(80) NOT NULL,
  id_prodi CHAR(3) NOT NULL,
  PRIMARY KEY (nidn),
  UNIQUE KEY email (email),
  KEY id_prodi (id_prodi),
  CONSTRAINT fk_dosen_prodi FOREIGN KEY (id_prodi) REFERENCES prodi(id_prodi)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS mahasiswa (
  nim VARCHAR(10) NOT NULL,
  nama_mhs VARCHAR(80) NOT NULL,
  jenis_kelamin CHAR(1) NOT NULL,
  tgl_lahir DATE NOT NULL,
  alamat VARCHAR(100) DEFAULT NULL,
  angkatan INT NOT NULL,
  id_prodi CHAR(3) NOT NULL,
  nidn_wali VARCHAR(10) NOT NULL,
  PRIMARY KEY (nim),
  KEY id_prodi (id_prodi),
  KEY nidn_wali (nidn_wali),
  CONSTRAINT fk_mahasiswa_prodi FOREIGN KEY (id_prodi) REFERENCES prodi(id_prodi),
  CONSTRAINT fk_mahasiswa_wali FOREIGN KEY (nidn_wali) REFERENCES dosen(nidn)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS mata_kuliah (
  kode_mk VARCHAR(8) NOT NULL,
  nama_mk VARCHAR(80) NOT NULL,
  sks INT NOT NULL,
  semester_ke INT NOT NULL,
  id_prodi CHAR(3) NOT NULL,
  PRIMARY KEY (kode_mk),
  KEY id_prodi (id_prodi),
  CONSTRAINT fk_mk_prodi FOREIGN KEY (id_prodi) REFERENCES prodi(id_prodi)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS kelas (
  id_kelas CHAR(4) NOT NULL,
  kode_mk VARCHAR(8) NOT NULL,
  nidn VARCHAR(10) NOT NULL,
  tahun_ajaran VARCHAR(9) NOT NULL,
  semester VARCHAR(6) NOT NULL,
  hari VARCHAR(6) NOT NULL,
  jam_mulai TIME NOT NULL,
  ruang VARCHAR(10) NOT NULL,
  kuota INT NOT NULL,
  PRIMARY KEY (id_kelas),
  KEY kode_mk (kode_mk),
  KEY nidn (nidn),
  CONSTRAINT fk_kelas_mk FOREIGN KEY (kode_mk) REFERENCES mata_kuliah(kode_mk),
  CONSTRAINT fk_kelas_dosen FOREIGN KEY (nidn) REFERENCES dosen(nidn)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS krs (
  id_krs CHAR(6) NOT NULL,
  nim VARCHAR(10) NOT NULL,
  id_kelas CHAR(4) NOT NULL,
  tgl_krs DATE NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'Menunggu',
  PRIMARY KEY (id_krs),
  UNIQUE KEY uq_krs_mahasiswa_kelas (nim,id_kelas),
  KEY id_kelas (id_kelas),
  CONSTRAINT fk_krs_mahasiswa FOREIGN KEY (nim) REFERENCES mahasiswa(nim),
  CONSTRAINT fk_krs_kelas FOREIGN KEY (id_kelas) REFERENCES kelas(id_kelas)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS nilai (
  id_nilai CHAR(6) NOT NULL,
  id_krs CHAR(6) NOT NULL,
  nilai_tugas DECIMAL(5,2) DEFAULT NULL,
  nilai_uts DECIMAL(5,2) DEFAULT NULL,
  nilai_uas DECIMAL(5,2) DEFAULT NULL,
  nilai_akhir DECIMAL(5,2) DEFAULT NULL,
  nilai_huruf CHAR(2) DEFAULT NULL,
  bobot DECIMAL(3,2) DEFAULT NULL,
  PRIMARY KEY (id_nilai),
  UNIQUE KEY id_krs (id_krs),
  CONSTRAINT fk_nilai_krs FOREIGN KEY (id_krs) REFERENCES krs(id_krs)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','dosen','mhs') NOT NULL,
  user_id VARCHAR(20) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT IGNORE INTO prodi (id_prodi,nama_prodi,jenjang,fakultas) VALUES
('AKT','Akuntansi','S1','Fakultas Ekonomi dan Bisnis'),
('DKV','Desain Komunikasi Visual','S1','Fakultas Desain'),
('MNJ','Manajemen','S1','Fakultas Ekonomi dan Bisnis'),
('SIF','Sistem Informasi','S1','Fakultas Teknologi Informasi'),
('TIF','Teknik Informatika','S1','Fakultas Teknologi Informasi');

INSERT IGNORE INTO dosen (nidn,nama_dosen,email,id_prodi) VALUES
('0601018501','Dr. Budi Santoso, M.Kom.','budi.santoso@kampus.ac.id','SIF'),
('0605068705','Dimas Anggara, M.Ds.','dimas.anggara@kampus.ac.id','DKV'),
('0610099004','Sari Dewi Lestari, M.Ak.','sari.lestari@kampus.ac.id','AKT'),
('0612118006','Nur Hidayati, M.Kom.','nur.hidayati@kampus.ac.id','SIF'),
('0615058802','Rina Wulandari, M.T.','rina.wulandari@kampus.ac.id','TIF'),
('0620078203','Agus Prasetyo, M.M.','agus.prasetyo@kampus.ac.id','MNJ');

INSERT IGNORE INTO mahasiswa
(nim,nama_mhs,jenis_kelamin,tgl_lahir,alamat,angkatan,id_prodi,nidn_wali) VALUES
('2023001','Andi Pratama','L','2005-03-14','Jl. Pandanaran No. 12, Semarang',2023,'SIF','0601018501'),
('2023002','Siti Aisyah','P','2005-07-21','Jl. Setiabudi No. 5, Semarang',2023,'SIF','0601018501'),
('2023003','Bagus Setiawan','L','2004-11-02','Jl. Tembalang Selatan No. 15, Semarang',2023,'TIF','0615058802'),
('2023004','Citra Maharani','P','2005-01-30','Jl. Kaligawe No. 21, Semarang',2023,'MNJ','0620078203'),
('2023005','Dewi Anggraini','P','2005-05-09','Jl. Pemuda No. 3, Semarang',2023,'AKT','0610099004'),
('2024001','Eko Nugroho','L','2006-02-17','Jl. Gajah Mada No. 40, Semarang',2024,'SIF','0612118006'),
('2024002','Fitri Handayani','P','2006-08-25','Jl. Veteran No. 9, Semarang',2024,'TIF','0615058802'),
('2024003','Galih Permana','L','2006-04-11','Jl. Sultan Agung No. 17, Semarang',2024,'DKV','0605068705'),
('2024004','Hana Salsabila','P','2006-10-06','Jl. Majapahit No. 66, Semarang',2024,'MNJ','0620078203'),
('2024005','Irfan Maulana','L','2006-12-19','Jl. Siliwangi No. 31, Semarang',2024,'AKT','0610099004');

INSERT IGNORE INTO mata_kuliah (kode_mk,nama_mk,sks,semester_ke,id_prodi) VALUES
('AKT101','Akuntansi Dasar',3,1,'AKT'),
('DKV101','Dasar Desain Grafis',3,1,'DKV'),
('MNJ101','Pengantar Manajemen',3,1,'MNJ'),
('SIF101','Pengantar Sistem Informasi',3,1,'SIF'),
('SIF102','Basis Data',3,2,'SIF'),
('SIF103','Pemrograman Web',3,3,'SIF'),
('TIF101','Algoritma dan Pemrograman',4,1,'TIF'),
('TIF102','Struktur Data',3,2,'TIF');

INSERT IGNORE INTO kelas
(id_kelas,kode_mk,nidn,tahun_ajaran,semester,hari,jam_mulai,ruang,kuota) VALUES
('K001','SIF101','0601018501','2026/2027','Ganjil','Senin','08:00','R101',40),
('K002','SIF102','0612118006','2026/2027','Ganjil','Selasa','10:00','Lab1',30),
('K003','TIF101','0615058802','2026/2027','Ganjil','Rabu','08:00','Lab2',30),
('K004','TIF102','0615058802','2026/2027','Ganjil','Kamis','13:00','R102',35),
('K005','MNJ101','0620078203','2026/2027','Ganjil','Senin','10:00','R201',40),
('K006','AKT101','0610099004','2026/2027','Ganjil','Jumat','08:00','R202',40),
('K007','DKV101','0605068705','2026/2027','Ganjil','Selasa','13:00','StudioA',25),
('K008','SIF103','0601018501','2026/2027','Ganjil','Rabu','13:00','Lab1',30);

INSERT IGNORE INTO krs (id_krs,nim,id_kelas,tgl_krs,status) VALUES
('KRS001','2023001','K001','2026-08-18','Disetujui'),
('KRS002','2023001','K002','2026-08-19','Disetujui'),
('KRS003','2023001','K008','2026-08-20','Disetujui'),
('KRS004','2023002','K001','2026-08-21','Disetujui'),
('KRS005','2023002','K002','2026-08-22','Disetujui'),
('KRS006','2023002','K008','2026-08-23','Disetujui'),
('KRS007','2023003','K003','2026-08-18','Disetujui'),
('KRS008','2023003','K004','2026-08-19','Disetujui'),
('KRS009','2023004','K005','2026-08-20','Disetujui'),
('KRS010','2023004','K001','2026-08-21','Disetujui'),
('KRS011','2023005','K006','2026-08-22','Disetujui'),
('KRS012','2023005','K005','2026-08-23','Disetujui'),
('KRS013','2024001','K001','2026-08-18','Disetujui'),
('KRS014','2024001','K002','2026-08-19','Disetujui'),
('KRS015','2024002','K003','2026-08-20','Disetujui'),
('KRS016','2024002','K004','2026-08-21','Disetujui'),
('KRS017','2024003','K007','2026-08-22','Disetujui'),
('KRS018','2024004','K005','2026-08-23','Menunggu'),
('KRS019','2024005','K006','2026-08-18','Disetujui');

INSERT IGNORE INTO nilai
(id_nilai,id_krs,nilai_tugas,nilai_uts,nilai_uas,nilai_akhir,nilai_huruf,bobot) VALUES
('NIL001','KRS001',85,80,88,84.70,'A',4.00),
('NIL002','KRS002',90,85,92,89.30,'A',4.00),
('NIL003','KRS003',78,75,90,81.90,'A',4.00),
('NIL004','KRS004',88,84,90,87.60,'A',4.00),
('NIL005','KRS005',80,78,82,80.20,'A',4.00),
('NIL006','KRS006',70,72,68,69.80,'C',2.00),
('NIL007','KRS007',92,88,95,92.00,'A',4.00),
('NIL008','KRS008',75,70,72,72.30,'B',3.00),
('NIL009','KRS009',82,78,80,80.00,'A',4.00),
('NIL010','KRS010',65,60,70,65.50,'C',2.00),
('NIL011','KRS011',85,82,86,84.50,'A',4.00),
('NIL012','KRS012',72,68,75,72.00,'B',3.00),
('NIL013','KRS013',60,58,62,60.20,'C',2.00),
('NIL014','KRS014',55,50,58,54.70,'D',1.00),
('NIL015','KRS015',80,85,78,80.70,'A',4.00),
('NIL016','KRS016',68,65,60,63.90,'C',2.00),
('NIL017','KRS017',90,88,92,90.20,'A',4.00);
