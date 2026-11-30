import { requireRole } from "@/lib/auth";
import { AutoSubmitSelect, PrintButton } from "@/components/client";
import { Empty, Grade, initials, one, PageHeader, type SP } from "@/components/ui";

export const metadata = { title: "KHS & IPK — SIAKAD Mini" };

type Row = { id: number; kelas: { kode_mk: string; mata_kuliah: { nama: string; sks: number } }; nilai: { akhir: number; huruf: string; bobot: number } | null };
const fmt = (n: number, d = 2) => n.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });

export default async function KhsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { sb, role, ref } = await requireRole("admin", "mhs");
  const list = role === "admin" ? (await sb.from("mahasiswa").select("nim, nama").order("nim")).data ?? [] : [];
  const nim = role === "mhs" ? ref : one(sp.nim) || list[0]?.nim;

  const [m, krs] = await Promise.all([
    sb.from("mahasiswa").select("nim, nama, angkatan, prodi(nama), dosen(nama)").eq("nim", nim).maybeSingle(),
    sb.from("krs").select("id, kelas(kode_mk, mata_kuliah(nama, sks)), nilai(akhir, huruf, bobot)").eq("nim", nim).order("id"),
  ]);
  const rows = ((krs.data ?? []) as unknown as Row[]).filter((r) => r.nilai);
  const sks = rows.reduce((a, r) => a + r.kelas.mata_kuliah.sks, 0);
  const mutu = rows.reduce((a, r) => a + r.kelas.mata_kuliah.sks * Number(r.nilai!.bobot), 0);
  const ipk = sks ? mutu / sks : 0;
  const predikat = ipk >= 3.5 ? "Sangat memuaskan" : ipk >= 3 ? "Memuaskan" : ipk >= 2 ? "Cukup" : "Perlu perbaikan";
  const mhs = m.data;
  const C = 2 * Math.PI * 56;

  return (
    <>
      <PageHeader title="Kartu Hasil Studi" sub="Rekap nilai dan indeks prestasi.">
        {role === "admin" && (
          <form className="label">Mahasiswa
            <AutoSubmitSelect name="nim" defaultValue={nim} className="input min-w-72 font-semibold">
              {list.map((x) => <option key={x.nim} value={x.nim}>{x.nim} — {x.nama}</option>)}
            </AutoSubmitSelect>
          </form>
        )}
        <PrintButton />
      </PageHeader>

      {!mhs ? <p className="card p-6 text-muted">Data mahasiswa tidak ditemukan.</p> : (
        <>
          <div className="flex flex-wrap items-stretch gap-6">
            <section className="card flex flex-[1_1_340px] items-center gap-6 border-navy bg-navy bg-[radial-gradient(rgba(255,255,255,.07)_1px,transparent_1px)] bg-[size:18px_18px] p-6 text-white">
              <div className="relative size-[136px] shrink-0">
                <svg width="136" height="136" viewBox="0 0 136 136" role="img" aria-label={`IPK ${fmt(ipk)} dari 4,00`}>
                  <circle cx="68" cy="68" r="56" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="12" />
                  <circle cx="68" cy="68" r="56" fill="none" stroke="#f59e0b" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(ipk / 4) * C} ${C}`} transform="rotate(-90 68 68)" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-[34px] font-extrabold tracking-tight">{fmt(ipk)}</span><span className="text-xs text-[#9fb0d6]">dari 4,00</span></div>
              </div>
              <div>
                <div className="text-[13px] font-semibold text-[#9fb0d6]">Indeks Prestasi Kumulatif</div>
                <div className="mb-3 mt-1 text-[22px] font-extrabold">{sks ? predikat : "Belum ada nilai"}</div>
              </div>
            </section>
            <section className="card flex flex-[2_1_440px] flex-col gap-5 p-6">
              <div className="flex items-center gap-3.5">
                <div className="flex size-[52px] items-center justify-center rounded-full bg-brand-soft text-[17px] font-extrabold text-brand-dark">{initials(mhs.nama)}</div>
                <div><div className="text-lg font-extrabold">{mhs.nama}</div><div className="text-xs text-muted">{mhs.nim} · Angkatan {mhs.angkatan}</div></div>
              </div>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-4 border-t border-[#eef1f5] pt-4">
                {[["Program studi", (mhs.prodi as unknown as { nama: string })?.nama], ["Dosen wali", (mhs.dosen as unknown as { nama: string })?.nama], ["Total SKS", `${sks} SKS`], ["Total mutu", fmt(mutu)]].map(([k, v]) => (
                  <div key={k}><div className="text-xs font-semibold text-muted">{k}</div><div className="mt-1 text-[15px] font-bold">{v}</div></div>
                ))}
              </div>
            </section>
          </div>

          <section className="card overflow-hidden">
            <div className="card-head"><h2>Rincian nilai</h2><span className="text-xs text-muted">{rows.length} mata kuliah</span></div>
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead><tr><th>Mata kuliah</th><th>SKS</th><th>Nilai akhir</th><th>Huruf</th><th>Bobot</th><th className="text-right">Mutu</th></tr></thead>
                <tbody>
                  {rows.length === 0 && <Empty cols={6} text="Belum ada nilai" />}
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td><div className="font-semibold">{r.kelas.mata_kuliah.nama}</div><div className="text-xs text-muted">{r.kelas.kode_mk}</div></td>
                      <td>{r.kelas.mata_kuliah.sks}</td>
                      <td>{fmt(Number(r.nilai!.akhir), 1)}</td>
                      <td><Grade h={r.nilai!.huruf} /></td>
                      <td>{fmt(Number(r.nilai!.bobot))}</td>
                      <td className="text-right font-bold">{fmt(r.kelas.mata_kuliah.sks * Number(r.nilai!.bobot))}</td>
                    </tr>
                  ))}
                  {rows.length > 0 && <tr className="[&_td]:bg-slate-50 [&_td]:font-extrabold"><td>Total</td><td>{sks}</td><td /><td /><td /><td className="text-right">{fmt(mutu)}</td></tr>}
                </tbody>
              </table>
            </div>
            {sks > 0 && <div className="border-t border-[#eef1f5] px-5 py-3.5 text-[13px] text-muted">IPK = total mutu ÷ total SKS = {fmt(mutu)} ÷ {sks} = <b className="text-ink">{fmt(ipk)}</b></div>}
          </section>
        </>
      )}
    </>
  );
}
