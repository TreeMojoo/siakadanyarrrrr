import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Icon } from "@/components/icon";
import { ConfirmButton } from "@/components/client";
import { Empty, Flash, initials, one, PageHeader, type SP } from "@/components/ui";
import { hapusMahasiswa, simpanMahasiswa } from "../../actions";

export const metadata = { title: "Mahasiswa — SIAKAD Mini" };

const SORTS = { nim: "NIM", nama: "Nama", jk: "L/P", angkatan: "Angkatan", prodi_id: "Prodi", wali_nidn: "Dosen wali" } as const;

export default async function MahasiswaPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { sb } = await requireRole("admin");
  const q = one(sp.q), prodiF = one(sp.prodi), edit = one(sp.edit);
  const sort = (one(sp.sort) in SORTS ? one(sp.sort) : "nim") as keyof typeof SORTS;
  const asc = one(sp.dir) !== "desc";

  const [mhs, prodi, dosen] = await Promise.all([
    sb.from("mahasiswa").select("nim, nama, jk, angkatan, prodi_id, wali_nidn, prodi(nama), dosen(nama)").order(sort, { ascending: asc }),
    sb.from("prodi").select("id, nama").order("nama"),
    sb.from("dosen").select("nidn, nama").order("nama"),
  ]);
  const all = mhs.data ?? [];
  const rows = all.filter((m) =>
    (!prodiF || m.prodi_id === prodiF) &&
    `${m.nim} ${m.nama} ${(m.prodi as unknown as { nama: string })?.nama}`.toLowerCase().includes(q.toLowerCase()),
  );
  const e = all.find((m) => m.nim === edit);
  const qs = (o: Record<string, string>) => "?" + new URLSearchParams({ ...(q && { q }), ...(prodiF && { prodi: prodiF }), sort, dir: asc ? "asc" : "desc", ...o }).toString();

  return (
    <>
      <PageHeader title="Data Mahasiswa" sub="Kelola biodata, program studi, dan dosen wali mahasiswa.">
        {e && <Link href="/mahasiswa" className="btn"><Icon name="plus" />Tambah mahasiswa</Link>}
      </PageHeader>
      <Flash sp={sp} />

      <div className="flex flex-wrap items-start gap-6">
        <section className="card min-w-0 flex-[999_1_600px] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef1f5] p-4">
            <div role="group" aria-label="Filter prodi" className="flex flex-wrap gap-0.5 rounded-xl bg-slate-100 p-1">
              {[{ id: "", nama: "Semua" }, ...(prodi.data ?? [])].map((p) => (
                <Link key={p.id} href={qs({ prodi: p.id })} aria-current={prodiF === p.id ? "true" : undefined}
                  className={`flex h-9 items-center rounded-[9px] px-3 text-[13px] font-semibold ${prodiF === p.id ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}>
                  {p.id || p.nama}<span className="ml-1 text-muted">{p.id ? all.filter((m) => m.prodi_id === p.id).length : all.length}</span>
                </Link>
              ))}
            </div>
            <form className="flex h-11 w-full max-w-72 items-center gap-2 rounded-xl border border-line bg-page px-3.5 text-muted">
              <Icon name="search" />
              {prodiF && <input type="hidden" name="prodi" value={prodiF} />}
              <input name="q" defaultValue={q} aria-label="Cari mahasiswa" placeholder="Cari NIM, nama, atau prodi…" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" />
            </form>
          </div>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead><tr>
                {Object.entries(SORTS).map(([k, t]) => (
                  <th key={k} aria-sort={sort === k ? (asc ? "ascending" : "descending") : undefined}>
                    <Link href={qs({ sort: k, dir: sort === k && asc ? "desc" : "asc" })} className="hover:text-brand">{t}{sort === k ? (asc ? " ↑" : " ↓") : ""}</Link>
                  </th>
                ))}
                <th className="text-right">Aksi</th>
              </tr></thead>
              <tbody>
                {rows.length === 0 && <Empty cols={7} text="Tidak ada hasil" />}
                {rows.map((m) => (
                  <tr key={m.nim} className={m.nim === edit ? "[&_td]:bg-[#f3f6ff]" : ""}>
                    <td className="text-muted">{m.nim}</td>
                    <td><span className="inline-flex items-center gap-2.5 font-semibold"><span className="flex size-8 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand-dark">{initials(m.nama)}</span>{m.nama}</span></td>
                    <td>{m.jk}</td>
                    <td>{m.angkatan}</td>
                    <td><span className="rounded-lg bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-dark">{(m.prodi as unknown as { nama: string })?.nama}</span></td>
                    <td className="text-muted">{(m.dosen as unknown as { nama: string })?.nama}</td>
                    <td className="text-right">
                      {m.nim === edit ? <span className="text-xs font-bold text-brand-dark">Sedang diubah</span> : (
                        <form action={hapusMahasiswa} className="inline-flex gap-1.5">
                          <input type="hidden" name="nim" value={m.nim} />
                          <Link href={qs({ edit: m.nim })} aria-label={`Ubah ${m.nama}`} className="btn-icon"><Icon name="pencil" /></Link>
                          <ConfirmButton message={`Hapus mahasiswa ${m.nim}?`} aria-label={`Hapus ${m.nama}`} className="btn-icon text-red-700"><Icon name="trash" /></ConfirmButton>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-[#eef1f5] bg-[#fbfcfd] px-4 py-3 text-[13px] text-muted">Menampilkan <b className="text-ink">{rows.length}</b> dari {all.length} mahasiswa</div>
        </section>

        <section className="card min-w-0 flex-[1_1_320px] overflow-hidden">
          <div className="card-head"><div><h2>{e ? "Ubah mahasiswa" : "Tambah mahasiswa"}</h2>{e && <p>{e.nama} · {e.nim}</p>}</div></div>
          <form action={simpanMahasiswa} key={edit} className="flex flex-col gap-4 p-5">
            {e && <input type="hidden" name="edit" value={e.nim} />}
            <label className="label">NIM<input name="nim" required={!e} disabled={!!e} defaultValue={e?.nim} className="input" /></label>
            <label className="label">Nama lengkap<input name="nama" required defaultValue={e?.nama} className="input" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="label">Jenis kelamin<select name="jk" defaultValue={e?.jk ?? "L"} className="input"><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></label>
              <label className="label">Angkatan<input name="angkatan" type="number" required defaultValue={e?.angkatan ?? 2026} className="input" /></label>
            </div>
            <label className="label">Program studi<select name="prodi_id" defaultValue={e?.prodi_id} className="input">{prodi.data?.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}</select></label>
            <label className="label">Dosen wali<select name="wali_nidn" defaultValue={e?.wali_nidn} className="input">{dosen.data?.map((d) => <option key={d.nidn} value={d.nidn}>{d.nama}</option>)}</select></label>
            <p className="rounded-xl bg-[#fef5e1] p-3 text-xs leading-relaxed text-amber-800">Mahasiswa yang sudah memiliki data KRS tidak dapat dihapus. Akun login mahasiswa baru dibuat terpisah (lihat README).</p>
            <div className="flex gap-2.5">
              {e && <Link href="/mahasiswa" className="btn-outline flex-1">Batal</Link>}
              <button className="btn flex-[2]">{e ? "Simpan perubahan" : "Simpan"}</button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
}
