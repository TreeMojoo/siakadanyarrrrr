"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { back, requireRole } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// ---------- Auth ----------
export async function login(fd: FormData) {
  const username = String(fd.get("username") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const sb = await createClient();
  // Username (NIM / NIDN / admin) dipetakan ke email internal Supabase Auth
  const { error } = await sb.auth.signInWithPassword({ email: `${username}@siakad.local`, password });
  if (error) back("/login", "Username atau password salah", false);
  redirect("/");
}

export async function logout() {
  const sb = await createClient();
  await sb.auth.signOut();
  redirect("/login");
}

// ---------- Mahasiswa (admin) ----------
export async function simpanMahasiswa(fd: FormData) {
  const { sb } = await requireRole("admin");
  const g = (k: string) => String(fd.get(k) ?? "").trim();
  const edit = g("edit");
  const row = { nama: g("nama"), jk: g("jk"), angkatan: Number(g("angkatan")), prodi_id: g("prodi_id"), wali_nidn: g("wali_nidn") };
  const nim = edit || g("nim");
  const path = edit ? `/mahasiswa?edit=${edit}` : "/mahasiswa";
  if (!nim || !row.nama) back(path, "NIM dan nama wajib diisi", false);
  if (!/^\d{4}$/.test(String(row.angkatan))) back(path, "Angkatan harus 4 digit tahun", false);

  const { error } = edit
    ? await sb.from("mahasiswa").update(row).eq("nim", edit)
    : await sb.from("mahasiswa").insert({ nim, ...row });
  if (error) back(path, error.code === "23505" ? "NIM sudah terdaftar" : error.message, false);
  revalidatePath("/", "layout");
  back("/mahasiswa", "Data mahasiswa tersimpan");
}

export async function hapusMahasiswa(fd: FormData) {
  const { sb } = await requireRole("admin");
  const nim = String(fd.get("nim"));
  const { error, count } = await sb.from("mahasiswa").delete({ count: "exact" }).eq("nim", nim);
  if (error) back("/mahasiswa", error.code === "23503" ? "Tidak dapat dihapus: mahasiswa memiliki data KRS" : error.message, false);
  if (!count) back("/mahasiswa", "Mahasiswa tidak ditemukan", false);
  revalidatePath("/", "layout");
  back("/mahasiswa", "Mahasiswa dihapus");
}

// ---------- KRS & Nilai (lewat fungsi database yang memvalidasi aturan) ----------
async function rpc(path: string, ok: string, fn: string, args: Record<string, unknown>) {
  const { sb } = await requireRole("admin", "dosen", "mhs");
  const { error } = await sb.rpc(fn, args);
  if (error) back(path, error.message, false);
  revalidatePath("/", "layout");
  back(path, ok);
}

export async function ambilKrs(fd: FormData) {
  await rpc("/krs", "Kelas ditambahkan, menunggu persetujuan dosen wali", "ambil_krs", { p_kelas: fd.get("kelas") });
}
export async function batalKrs(fd: FormData) {
  await rpc("/krs", "KRS dibatalkan", "batal_krs", { p_id: Number(fd.get("id")) });
}
export async function setujuiKrs(fd: FormData) {
  await rpc("/persetujuan", "KRS disetujui", "setujui_krs", { p_id: Number(fd.get("id")) });
}
export async function simpanNilai(fd: FormData) {
  const kelas = String(fd.get("kelas") ?? "");
  const n = (k: string) => Number(fd.get(k));
  const [t, u, a] = [n("tugas"), n("uts"), n("uas")];
  const path = `/nilai?kelas=${encodeURIComponent(kelas)}`;
  if ([t, u, a].some((x) => !Number.isFinite(x) || x < 0 || x > 100)) back(path, "Nilai harus 0–100 dan terisi semua", false);
  await rpc(path, `Nilai tersimpan`, "simpan_nilai", { p_krs: n("krs"), p_tugas: t, p_uts: u, p_uas: a });
}
