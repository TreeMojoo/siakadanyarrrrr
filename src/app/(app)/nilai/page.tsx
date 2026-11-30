import { requireRole } from "@/lib/auth";
import { AutoSubmitSelect, NilaiRow } from "@/components/client";
import { Empty, Flash, jam, one, PageHeader, type SP } from "@/components/ui";
import { simpanNilai } from "../../actions";

export const metadata = { title: "Input Nilai — SIAKAD Mini" };

type Row = { id: number; nim: string; mahasiswa: { nama: string }; nilai: { tugas: number; uts: number; uas: number; akhir: number; huruf: string } | null };

export default async function NilaiPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { sb, role, ref } = await requireRole("admin", "dosen");
  let kq = sb.from("kelas").select("id, hari, jam, ruang, mata_kuliah(nama)").order("id");
  if (role === "dosen") kq = kq.eq("nidn", ref);
  const kelas = (await kq).data ?? [];
  const cur = kelas.find((k) => k.id === one(sp.kelas)) ?? kelas[0];

  const { data } = cur
    ? await sb.from("krs").select("id, nim, mahasiswa(nama), nilai(tugas, uts, uas, akhir, huruf)").eq("kelas_id", cur.id).eq("status", "Disetujui").order("nim")
    : { data: [] };
  const rows = (data ?? []) as unknown as Row[];
  const dinilai = rows.filter((r) => r.nilai);
  const rata = dinilai.length ? dinilai.reduce((a, r) => a + Number(r.nilai!.akhir), 0) / dinilai.length : null;

  // Server action terikat ke kelas aktif agar redirect kembali ke kelas yang sama
  async function simpan(fd: FormData) {
    "use server";
    fd.set("kelas", cur?.id ?? "");
    await simpanNilai(fd);
  }

  return (
    <>
      <PageHeader title="Input Nilai" sub="Hanya KRS berstatus Disetujui yang dapat dinilai.">
        <form className="label">Kelas
          <AutoSubmitSelect name="kelas" defaultValue={cur?.id} className="input min-w-80 font-semibold">
            {kelas.map((k) => <option key={k.id} value={k.id}>{k.id} — {(k.mata_kuliah as unknown as { nama: string })?.nama}</option>)}
          </AutoSubmitSelect>
          <noscript><button className="btn mt-2">Tampilkan</button></noscript>
        </form>
      </PageHeader>
      <Flash sp={sp} />

      {!cur ? <p className="card p-6 text-muted">Anda belum mengampu kelas.</p> : (
        <>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
            <div className="card p-4"><div className="text-xs font-semibold text-muted">Jadwal</div><div className="mt-0.5 font-bold">{cur.hari} {jam(cur.jam)} · {cur.ruang}</div></div>
            <div className="card p-4"><div className="text-xs font-semibold text-muted">Peserta disetujui</div><div className="mt-0.5 font-bold">{rows.length} mahasiswa</div></div>
            <div className="card p-4"><div className="text-xs font-semibold text-muted">Rata-rata kelas</div><div className="mt-0.5 font-bold">{rata === null ? "–" : rata.toLocaleString("id-ID", { maximumFractionDigits: 1 })} · {dinilai.length} dari {rows.length} dinilai</div></div>
            <div className="card border-navy bg-navy p-4 text-white"><div className="text-xs font-semibold text-[#9fb0d6]">Rumus nilai akhir</div>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[13px] font-bold"><span className="rounded-md bg-white/10 px-2 py-0.5">Tugas 30%</span><span className="rounded-md bg-white/10 px-2 py-0.5">UTS 30%</span><span className="rounded-md bg-brand px-2 py-0.5">UAS 40%</span></div>
            </div>
          </div>

          <section className="card overflow-hidden">
            <div className="card-head"><div><h2>Daftar nilai peserta</h2><p>Nilai akhir dan huruf dihitung otomatis saat Anda mengetik.</p></div></div>
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead><tr><th>Mahasiswa</th><th>Tugas</th><th>UTS</th><th>UAS</th><th>Nilai akhir</th><th>Huruf</th><th className="text-right">Status</th></tr></thead>
                <tbody>
                  {rows.length === 0 && <Empty cols={7} text="Belum ada peserta disetujui" />}
                  {rows.map((r) => <NilaiRow key={`${r.id}-${r.nilai?.akhir}`} krsId={r.id} nim={r.nim} nama={r.mahasiswa.nama} nilai={r.nilai} action={simpan} />)}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-[#eef1f5] bg-[#fbfcfd] px-5 py-3.5 text-xs text-muted">
              <span className="mr-1 font-semibold">Skala:</span>
              {[["A ≥ 80", "bg-[#e7f8ee] text-green-800"], ["B 70–79", "bg-brand-soft text-brand-dark"], ["C 60–69", "bg-[#fef5e1] text-amber-800"], ["D 50–59", "bg-red-50 text-red-800"], ["E < 50", "bg-slate-100 text-slate-700"]].map(([t, c]) => (
                <span key={t} className={`rounded-md px-2 py-0.5 font-semibold ${c}`}>{t}</span>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
