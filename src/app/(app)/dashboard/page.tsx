import { requireRole } from "@/lib/auth";
import { Icon, type IconName } from "@/components/icon";
import { Bar, initials, jam, PageHeader } from "@/components/ui";

export const metadata = { title: "Dashboard — SIAKAD Mini" };

const PRODI_COLOR = ["bg-brand", "bg-violet-700", "bg-cyan-700", "bg-amber-700", "bg-pink-700"];

export default async function Dashboard() {
  const { sb, role, nama } = await requireRole("admin", "dosen");
  const [mhs, dosen, kelas, terisi, krs, prodi] = await Promise.all([
    sb.from("mahasiswa").select("prodi_id"),
    sb.from("dosen").select("nidn", { count: "exact", head: true }),
    sb.from("kelas").select("id, hari, jam, kuota, mata_kuliah(nama), dosen(nama)").order("id"),
    sb.rpc("kelas_terisi"),
    sb.from("krs").select("id, status, tanggal, kelas_id, mahasiswa(nama), kelas(mata_kuliah(nama, sks))").order("tanggal"),
    sb.from("prodi").select("id, nama").order("nama"),
  ]);
  const isi = new Map<string, number>((terisi.data ?? []).map((r: { kelas_id: string; terisi: number }) => [r.kelas_id, r.terisi]));
  const krsRows = krs.data ?? [];
  const disetujui = krsRows.filter((k) => k.status === "Disetujui").length;
  const menunggu = krsRows.filter((k) => k.status === "Menunggu");
  const mhsRows = mhs.data ?? [];
  const kelasRows = kelas.data ?? [];
  const totalKuota = kelasRows.reduce((a, k) => a + k.kuota, 0);
  const lingkup = role === "dosen" ? " (mahasiswa bimbingan & kelas Anda)" : "";

  const stats: [string, number | string, string, IconName, string][] = [
    ["Mahasiswa", mhsRows.length, `${prodi.data?.length ?? 0} program studi`, "users", "bg-brand-soft text-brand"],
    ["Dosen", dosen.count ?? 0, "Dosen pengampu & wali", "cap", "bg-violet-50 text-violet-700"],
    ["Kelas dibuka", kelasRows.length, `Total kuota ${totalKuota} kursi`, "monitor", "bg-cyan-50 text-cyan-700"],
    ["KRS disetujui", disetujui, krsRows.length ? `${Math.round((disetujui / krsRows.length) * 100)}% dari pengajuan${lingkup}` : "Belum ada pengajuan", "check", "bg-green-50 text-green-700"],
  ];

  return (
    <>
      <PageHeader title={`Selamat datang, ${nama}`} sub={menunggu.length ? <>Ada <b className="text-amber-800">{menunggu.length} KRS</b> yang menunggu persetujuan{lingkup}.</> : "Semua KRS sudah diproses."} />

      <section aria-label="Ringkasan" className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-4">
        {stats.map(([label, val, note, icon, tone]) => (
          <div key={label} className="card flex flex-col gap-3.5 p-5">
            <div className={`flex size-[42px] items-center justify-center rounded-xl ${tone}`}><Icon name={icon} /></div>
            <div><div className="text-[13px] font-semibold text-muted">{label}</div><div className="mt-1.5 text-[32px] font-extrabold leading-none tracking-tight">{val}</div></div>
            <div className="text-xs text-muted">{note}</div>
          </div>
        ))}
        <div className="card flex flex-col gap-3.5 border-[#fce3a8] bg-[#fffcf3] p-5">
          <div className="flex size-[42px] items-center justify-center rounded-xl bg-[#fef0cf] text-amber-700"><Icon name="clock" /></div>
          <div><div className="text-[13px] font-semibold text-amber-800">KRS menunggu</div><div className="mt-1.5 text-[32px] font-extrabold leading-none tracking-tight text-amber-800">{menunggu.length}</div></div>
          {role === "dosen" ? <a href="/persetujuan" className="text-xs font-bold text-amber-800">Tinjau sekarang →</a> : <div className="text-xs text-amber-800">Perlu persetujuan dosen wali</div>}
        </div>
      </section>

      <div className="flex flex-wrap items-start gap-6">
        <section className="card min-w-0 flex-[999_1_560px] overflow-hidden">
          <div className="card-head"><div><h2>Kuota kelas</h2><p>Keterisian berdasarkan KRS yang disetujui</p></div></div>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>Kelas</th><th>Mata kuliah</th><th>Dosen pengampu</th><th>Jadwal</th><th>Terisi</th><th><span className="sr-only">Keterisian</span></th></tr></thead>
              <tbody>
                {kelasRows.map((k) => {
                  const f = isi.get(k.id) ?? 0;
                  return (
                    <tr key={k.id}>
                      <td className="font-bold text-brand-dark">{k.id}</td>
                      <td className="font-semibold">{(k.mata_kuliah as unknown as { nama: string })?.nama}</td>
                      <td className="text-muted">{(k.dosen as unknown as { nama: string })?.nama}</td>
                      <td className="text-muted">{k.hari} · {jam(k.jam)}</td>
                      <td>{f}/{k.kuota}</td>
                      <td><Bar pct={(f / k.kuota) * 100} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-6">
          <section className="card">
            <div className="card-head"><div><h2>Mahasiswa per prodi</h2><p>Total {mhsRows.length} mahasiswa</p></div></div>
            <div className="flex flex-col gap-3.5 px-5 pb-5 pt-4">
              {(prodi.data ?? []).map((p, i) => {
                const n = mhsRows.filter((m) => m.prodi_id === p.id).length;
                const c = PRODI_COLOR[i % PRODI_COLOR.length];
                return (
                  <div key={p.id}>
                    <div className="mb-1.5 flex items-center gap-2 text-sm"><i className={`size-2 rounded-full ${c}`} /><span className="flex-1">{p.nama}</span><b>{n}</b></div>
                    <Bar pct={mhsRows.length ? (n / mhsRows.length) * 100 : 0} color={c} />
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="card-head"><h2>KRS menunggu</h2><span className="badge bg-[#fef5e1] text-amber-800">{menunggu.length} pengajuan</span></div>
            <div className="px-3 pb-3 pt-2">
              {menunggu.length === 0 && <p className="p-3 text-sm text-muted">Tidak ada KRS menunggu.</p>}
              {menunggu.map((k) => {
                const n = (k.mahasiswa as unknown as { nama: string })?.nama ?? "";
                const mk = (k.kelas as unknown as { mata_kuliah: { nama: string; sks: number } })?.mata_kuliah;
                return (
                  <div key={k.id} className="flex items-center gap-3 rounded-xl p-2.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[13px] font-bold text-brand-dark">{initials(n)}</span>
                    <div className="min-w-0 flex-1"><div className="text-sm font-semibold">{n}</div><div className="text-xs text-muted">{k.kelas_id} · {mk?.nama} · {mk?.sks} SKS</div></div>
                    <span className="text-xs text-muted">{new Date(k.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
