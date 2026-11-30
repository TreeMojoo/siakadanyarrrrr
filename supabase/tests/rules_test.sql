\set ON_ERROR_STOP 1
create role anon nologin; create role authenticated nologin;
create schema auth; grant usage on schema auth to authenticated, anon;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema public to authenticated, anon;
\i supabase/migrations/20261130041942_init.sql
insert into prodi values ('SIF','Sistem Informasi'),('MNJ','Manajemen');
insert into dosen values ('D1','Budi','SIF'),('D2','Agus','MNJ');
insert into mahasiswa values ('M1','Andi','L',null,null,2023,'SIF','D1'),('M2','Hana','P',null,null,2024,'MNJ','D2');
insert into mata_kuliah values ('SIF101','PSI',3,'SIF'),('SIF102','BD',3,'SIF'),('X6','Besar',6,'SIF');
insert into kelas values ('K1','SIF101','D1','Senin','08:00','R1',1),('K2','SIF102','D1','Senin','08:00','R2',30),
 ('K3','X6','D1','Selasa','08:00','R',30),('K4','X6','D1','Rabu','08:00','R',30),('K5','X6','D1','Kamis','08:00','R',30),('K6','X6','D1','Jumat','08:00','R',30),('K7','SIF102','D2','Jumat','10:00','R',30);
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002'),('00000000-0000-0000-0000-000000000003'),('00000000-0000-0000-0000-000000000004'),('00000000-0000-0000-0000-000000000005');
insert into profiles values ('00000000-0000-0000-0000-000000000001','mhs','M1'),('00000000-0000-0000-0000-000000000002','mhs','M2'),
 ('00000000-0000-0000-0000-000000000003','dosen','D1'),('00000000-0000-0000-0000-000000000004','dosen','D2'),('00000000-0000-0000-0000-000000000005','admin',null);

create function pg_temp.expect_err(q text, pat text) returns void language plpgsql as $$
begin execute q; raise exception 'EXPECTED ERROR % for: %', pat, q;
exception when others then if sqlerrm not like '%'||pat||'%' then raise exception 'wrong error "%" for %', sqlerrm, q; end if; end $$;
grant execute on function pg_temp.expect_err(text,text) to authenticated;

set role authenticated;
-- M1 (mhs) ambil kelas
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
select ambil_krs('K1');
select pg_temp.expect_err($$select ambil_krs('K1')$$, 'sudah diambil');
select pg_temp.expect_err($$select ambil_krs('K2')$$, 'bentrok');
select ambil_krs('K3'); select ambil_krs('K4'); select ambil_krs('K5');  -- 3+18 = 21
select pg_temp.expect_err($$select ambil_krs('K6')$$, 'melebihi batas 24');
select pg_temp.expect_err($$select simpan_nilai(1,80,80,80)$$, 'tidak berhak');
select pg_temp.expect_err($$insert into krs(nim,kelas_id) values ('M1','K7')$$, 'permission denied');
do $$ begin if (select nama from mahasiswa where nim='M1') <> 'Andi' then raise exception 'mhs bisa ubah data'; end if;
  if (select count(*) from mahasiswa) <> 1 then raise exception 'mhs lihat mahasiswa lain'; end if; end $$;
-- M2 ambil K1 (kuota 1, belum ada yg disetujui -> boleh menunggu)
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
select ambil_krs('K1');
do $$ begin if (select count(*) from krs) <> 1 then raise exception 'M2 lihat KRS orang lain'; end if; end $$;
-- D2 (bukan wali M1) tidak boleh setujui KRS M1
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000004';
select pg_temp.expect_err($$select setujui_krs(1)$$, 'Hanya dosen wali');
-- D1 setujui KRS M1 di K1 -> kuota K1 penuh
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000003';
select setujui_krs(1);
select simpan_nilai(1, 85, 80, 88);
do $$ begin if (select (akhir, huruf, bobot)::text from nilai where krs_id=1) <> '(84.70,A,4.00)' then raise exception 'nilai salah: %', (select (akhir,huruf,bobot)::text from nilai); end if; end $$;
select simpan_nilai(1, 65, 60, 72);
do $$ begin if (select (akhir, huruf)::text from nilai where krs_id=1) <> '(66.30,C)' then raise exception 'update nilai salah'; end if; end $$;
select pg_temp.expect_err($$select simpan_nilai(2,80,80,80)$$, 'tidak berhak');  -- KRS 2 belum disetujui
select pg_temp.expect_err($$select simpan_nilai(1,101,80,80)$$, 'check');
-- D2 setujui KRS M2 di K1: kuota penuh
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000004';
select pg_temp.expect_err($$select setujui_krs(5)$$, 'Kuota kelas penuh');
-- M1 batal KRS bernilai -> ditolak; batal KRS lain -> ok
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
select pg_temp.expect_err($$select batal_krs(1)$$, 'sudah memiliki nilai');
select batal_krs(2);
do $$ begin if (select terisi from kelas_terisi() where kelas_id='K1') <> 1 then raise exception 'kelas_terisi salah'; end if; end $$;
-- admin CRUD mahasiswa; hapus yang punya KRS ditolak FK
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000005';
insert into mahasiswa values ('M9','Baru','L',null,null,2026,'SIF','D1');
update mahasiswa set nama='Baru 2' where nim='M9';
delete from mahasiswa where nim='M9';
select pg_temp.expect_err($$delete from mahasiswa where nim='M1'$$, 'foreign key');
-- anon tidak bisa apa-apa
reset request.jwt.claim.sub; set role anon;
select pg_temp.expect_err($$select * from mahasiswa$$, 'permission denied');
select pg_temp.expect_err($$select kelas_terisi()$$, 'permission denied');
reset role;
select 'SEMUA TES LULUS';
