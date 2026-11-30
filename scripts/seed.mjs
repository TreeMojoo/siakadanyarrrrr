// Mengisi database Supabase dengan data contoh + membuat akun login.
// Jalankan: node --env-file=.env.local scripts/seed.mjs
// Butuh SUPABASE_SECRET_KEY (service role) — jangan pernah dipakai di browser.
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SECRET_KEY di .env.local");

const sb = createClient(url, key, { auth: { persistSession: false } });
const D = JSON.parse(readFileSync(new URL("./seed-data.json", import.meta.url)));
const ADMIN_PASSWORD = "admin123"; // Supabase Auth mewajibkan minimal 6 karakter

async function upsert(table, rows, onConflict) {
  const { data, error } = await sb.from(table).upsert(rows, { onConflict }).select();
  if (error) throw new Error(`${table}: ${error.message}`);
  console.log(`✓ ${table}: ${rows.length}`);
  return data;
}

await upsert("prodi", D.prodi.map((p) => ({ id: p.id, nama: p.n })), "id");
await upsert("dosen", D.dosen.map((d) => ({ nidn: d.id, nama: d.n, prodi_id: d.p })), "nidn");
await upsert("mahasiswa", D.mhs.map((m) => ({ nim: m.nim, nama: m.nama, jk: m.jk, tgl_lahir: m.tgl || null, alamat: m.al, angkatan: m.ang, prodi_id: m.p, wali_nidn: m.w })), "nim");
await upsert("mata_kuliah", D.mk.map((k) => ({ kode: k.k, nama: k.n, sks: k.sks, prodi_id: k.p })), "kode");
await upsert("kelas", D.kelas.map((c) => ({ id: c.id, kode_mk: c.mk, nidn: c.d, hari: c.hari, jam: c.jam, ruang: c.ruang, kuota: c.kuota })), "id");

// Akun login: email internal <username>@siakad.local
const { data: list, error: le } = await sb.auth.admin.listUsers({ perPage: 1000 });
if (le) throw le;
const existing = new Map(list.users.map((u) => [u.email, u.id]));
const accounts = [
  { username: "admin", password: ADMIN_PASSWORD, role: "admin", ref: null },
  ...D.dosen.map((d) => ({ username: d.id, password: d.id, role: "dosen", ref: d.id })),
  ...D.mhs.map((m) => ({ username: m.nim, password: m.nim, role: "mhs", ref: m.nim })),
];
const profiles = [];
for (const a of accounts) {
  const email = `${a.username}@siakad.local`;
  let id = existing.get(email);
  if (!id) {
    const { data, error } = await sb.auth.admin.createUser({ email, password: a.password, email_confirm: true });
    if (error) throw new Error(`akun ${a.username}: ${error.message}`);
    id = data.user.id;
  }
  profiles.push({ user_id: id, role: a.role, ref_id: a.ref });
}
await upsert("profiles", profiles, "user_id");

const krs = await upsert("krs", D.krs.map((k) => ({ nim: k.nim, kelas_id: k.kl, tanggal: k.tgl, status: k.s })), "nim,kelas_id");
const idOf = new Map(D.krs.map((k) => [k.id, krs.find((r) => r.nim === k.nim && r.kelas_id === k.kl).id]));
await upsert("nilai", D.nilai.map((n) => ({ krs_id: idOf.get(n.krs), tugas: n.t, uts: n.u, uas: n.a })), "krs_id");

console.log("\nSelesai. Login: admin/admin123, dosen = NIDN/NIDN, mahasiswa = NIM/NIM.");
