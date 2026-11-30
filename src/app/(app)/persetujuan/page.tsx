import { requireRole } from "@/lib/auth";
import { Icon } from "@/components/icon";
import { Empty, Flash, initials, jam, PageHeader, type SP } from "@/components/ui";
import { setujuiKrs } from "../../actions";

export const metadata = { title: "Persetujuan KRS — SIAKAD Mini" };

type Row = { id: number; tanggal: string; nim: string; mahasiswa: { nama: string; wali_nidn: string }; kelas: { id: string; hari: string; jam: string; mata_kuliah: { nama: string; sks: number } } };

export default async function PersetujuanPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { sb, ref } = await requireRole("dosen");
  const { data } = await sb
    .from("krs")
    .select("id, tanggal, nim, mahasiswa!inner(nama, wali_nidn), kelas(id, hari, jam, mata_kuliah(nama, sks))")
    .eq("status", "Menunggu")
    .eq("mahasiswa.wali_nidn", ref)
    .order("tanggal");
  const rows = (data ?? []) as unknown as Row[];

  return (
    <>
      <PageHeader title="Persetujuan KRS" sub="KRS mahasiswa bimbingan Anda yang menunggu persetujuan." />
      <Flash sp={sp} />
      <section className="card overflow-hidden">
        <div className="card-head"><h2>Menunggu persetujuan</h2><span className="badge bg-[#fef5e1] text-amber-800">{rows.length} pengajuan</span></div>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr><th>Mahasiswa</th><th>Kelas</th><th>SKS</th><th>Jadwal</th><th>Diajukan</th><th><span className="sr-only">Aksi</span></th></tr></thead>
            <tbody>
              {rows.length === 0 && <Empty cols={6} text="Tidak ada KRS menunggu" />}
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><span className="inline-flex items-center gap-2.5"><span className="flex size-8 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand-dark">{initials(r.mahasiswa.nama)}</span><span><span className="block font-semibold">{r.mahasiswa.nama}</span><span className="text-xs text-muted">{r.nim}</span></span></span></td>
                  <td><div className="font-semibold">{r.kelas.mata_kuliah.nama}</div><div className="text-xs text-muted">{r.kelas.id}</div></td>
                  <td>{r.kelas.mata_kuliah.sks}</td>
                  <td>{r.kelas.hari}, {jam(r.kelas.jam)}</td>
                  <td className="text-muted">{new Date(r.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</td>
                  <td className="text-right"><form action={setujuiKrs}><input type="hidden" name="id" value={r.id} /><button className="btn"><Icon name="check" />Setujui</button></form></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
