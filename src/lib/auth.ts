import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase";

export type Role = "admin" | "dosen" | "mhs";
export const HOME: Record<Role, string> = { admin: "/dashboard", dosen: "/dashboard", mhs: "/krs" };

// Pengguna yang sedang login + perannya (sekali per request)
export const getMe = cache(async () => {
  const sb = await createClient();
  const { data } = await sb.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: p } = await sb.from("profiles").select("role, ref_id").eq("user_id", data.claims.sub).single();
  if (!p) redirect("/login?err=" + encodeURIComponent("Akun belum memiliki profil. Hubungi admin."));

  const role = p.role as Role;
  const ref: string = p.ref_id ?? "admin";
  let nama = "Administrator";
  let info = "admin";
  if (role === "mhs") {
    const { data: m } = await sb.from("mahasiswa").select("nama, prodi(nama)").eq("nim", ref).single();
    nama = m?.nama ?? ref;
    info = `${ref} · ${(m?.prodi as { nama?: string } | null)?.nama ?? ""}`;
  } else if (role === "dosen") {
    const { data: d } = await sb.from("dosen").select("nama").eq("nidn", ref).single();
    nama = d?.nama ?? ref;
    info = `NIDN ${ref}`;
  }
  return { sb, role, ref, nama, info };
});

export async function requireRole(...roles: Role[]) {
  const me = await getMe();
  if (!roles.includes(me.role)) redirect(HOME[me.role]);
  return me;
}

// Pesan hasil aksi lewat query string (?ok= / ?err=)
export function back(path: string, msg: string, ok = true): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}${ok ? "ok" : "err"}=${encodeURIComponent(msg)}`);
}
