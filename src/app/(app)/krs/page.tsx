import { requireRole } from "@/lib/auth";
import { Icon } from "@/components/icon";
import { Bar, Empty, Flash, jam, PageHeader, Status, type SP } from "@/components/ui";
import { ambilKrs, batalKrs } from "../../actions";

export const metadata = { title: "KRS Saya — SIAKAD Mini" };

const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];
type Kelas = { id: string; hari: string; jam: string; ruang: string; kuota: number; kode_mk: string; mata_kuliah: { nama: string; sks: number }; dosen: { nama: string } };

export default async function KrsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { sb, ref } = await requireRole("mhs");
  const [mine, kelas, terisi, nilai, me] = await Promise.all([
    sb.from("krs").select("id, status, kelas_id").eq("nim", ref).order("id"),
    sb.from("kelas").select("id, hari, jam, ruang, kuota, kode_mk, mata_kuliah(nama, sks), dosen(nama)").order("id"),
    sb.rpc("kelas_terisi"),
    sb.from("nilai").select("krs_id"),
    sb.from("mahasiswa").select("dosen(nama)").eq("nim", ref).single(),
  ]);
  const kelasById = new Map((kelas.data as unknown as Kelas[] ?? []).map((k) => [k.id, k]));
  const isi = new Map<string, number>((terisi.data ?? []).map((r: { kelas_id: string; terisi: number }) => [r.kelas_id, r.terisi]));
  const dinilai = new Set((nilai.data ?? []).map((n) => n.krs_id));
  const my = (mine.data ?? []).map((r) => ({ ...r, k: kelasById.get(r.kelas_id)! }));
  const total = my.reduce((a, r) => a + r.k.mata_kuliah.sks, 0);
  const taken = new Set(my.map((r) => r.kelas_id));
  const tersedia = [...kelasById.values()].filter((k) => !taken.has(k.id));
  const disetujui = my.filter((r) => r.status === "Disetujui").length;

  return (
    <>
      <PageHeader title="Kartu Rencana Studi" sub="Pilih kelas untuk semester ini. Setiap pengambilan perlu disetujui dosen wali." />
      <Flash sp={sp} />

      <section className="card flex flex-wrap overflow-hidden">
        <div className="flex-[2_1_320px] p-5">
          <div className="flex items-baseline justify-between gap-3 text-[13px] font-semibold"><span className="text-muted">Beban studi semester ini</span><span className="text-brand-dark">Sisa {24 - total} SKS</span></div>
          <div className="mb-3.5 mt-1.5 flex items-baseline gap-2"><span className="text-4xl font-extrabold tracking-tight">{total}</span><span className="text-muted">/ 24 SKS</span></div>
          <Bar pct={(total / 24) * 100} />
        </div>
        {[["Kelas diambil", my.length, ""], ["Disetujui", disetujui, "text-green-800"], ["Menunggu", my.length - disetujui, "text-amber-800"]].map(([l, v, c]) => (
          <div key={l} className="flex-[1_1_130px] border-l border-[#eef1f5] p-5"><div className="text-xs font-semibold text-muted">{l}</div><div className={`mt-1.5 text-[26px] font-extrabold ${c}`}>{v}</div></div>
        ))}
        <div className="flex-[1_1_200px] border-l border-[#eef1f5] p-5"><div className="text-xs font-semibold text-muted">Dosen wali</div><div className="mt-1.5 text-sm font-bold">{(me.data?.dosen as unknown as { nama: string })?.nama}</div></div>
      </section>

      <div className="flex flex-wrap items-start gap-6">
        <section className="card min-w-0 flex-[1_1_460px] overflow-hidden">
          <div className="card-head"><div><h2>KRS saya</h2><p>{my.length} kelas · {total} SKS</p></div></div>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>Mata kuliah</th><th>SKS</th><th>Jadwal</th><th>Status</th><th><span className="sr-only">Aksi</span></th></tr></thead>
              <tbody>
                {my.length === 0 && <Empty cols={5} text="Belum ada KRS" />}
                {my.map((r) => (
                  <tr key={r.id}>
                    <td><div className="font-semibold">{r.k.mata_kuliah.nama}</div><div className="text-xs text-muted">{r.k.id} · {r.k.kode_mk}</div></td>
                    <td>{r.k.mata_kuliah.sks}</td>
                    <td>{r.k.hari}, {jam(r.k.jam)}<div className="text-xs text-muted">{r.k.ruang}</div></td>
                    <td><Status s={r.status} /></td>
                    <td className="text-right">
                      {dinilai.has(r.id) ? <span className="text-xs text-muted">Sudah dinilai</span> : (
                        <form action={batalKrs}><input type="hidden" name="id" value={r.id} /><button className="btn-outline h-9 border-red-200 text-red-700">Batal</button></form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card min-w-0 flex-[1_1_520px]">
          <div className="card-head"><div><h2>Jadwal mingguan</h2><p>{my.length} pertemuan per minggu</p></div></div>
          <div className="overflow-x-auto p-5">
            <div className="grid min-w-[620px] grid-cols-5 gap-2.5">
              {HARI.map((h) => {
                const ev = my.filter((r) => r.k.hari === h).sort((a, b) => a.k.jam.localeCompare(b.k.jam));
                return (
                  <div key={h} className="flex min-h-40 flex-col gap-2 rounded-2xl border border-[#eef1f5] bg-slate-50 p-3">
                    <b className="text-[13px] text-slate-700">{h}</b>
                    {ev.length === 0 && <span className="my-auto text-center text-xs text-slate-500">Kosong</span>}
                    {ev.map((r) => (
                      <div key={r.id} className="rounded-xl border border-[#dce6ff] bg-white p-2.5 text-[13px] shadow-sm">
                        <span className="mb-1.5 inline-block rounded-md bg-brand-soft px-1.5 py-0.5 text-[11px] font-bold text-brand-dark">{jam(r.k.jam)}</span>
                        <div className="font-semibold">{r.k.mata_kuliah.nama}</div>
                        <div className="text-xs text-muted">{r.k.ruang}</div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      <section className="card overflow-hidden">
        <div className="card-head"><div><h2>Kelas tersedia</h2><p>Kuota, bentrok jadwal, dan batas 24 SKS dicek otomatis saat Anda mengambil kelas.</p></div></div>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr><th>Mata kuliah</th><th>SKS</th><th>Jadwal</th><th>Dosen</th><th>Sisa kuota</th><th><span className="sr-only">Aksi</span></th></tr></thead>
            <tbody>
              {tersedia.length === 0 && <Empty cols={6} text="Semua kelas sudah diambil" />}
              {tersedia.map((k) => (
                <tr key={k.id}>
                  <td><div className="font-semibold">{k.mata_kuliah.nama}</div><div className="text-xs text-muted">{k.id} · {k.kode_mk}</div></td>
                  <td>{k.mata_kuliah.sks}</td>
                  <td>{k.hari}, {jam(k.jam)}</td>
                  <td className="text-muted">{k.dosen.nama}</td>
                  <td>{k.kuota - (isi.get(k.id) ?? 0)} <span className="text-xs text-muted">/ {k.kuota}</span></td>
                  <td className="text-right"><form action={ambilKrs}><input type="hidden" name="kelas" value={k.id} /><button className="btn"><Icon name="plus" />Ambil</button></form></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
